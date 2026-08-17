"""
Forecaster LSTM: predice `horas_para_estres` a partir de la SECUENCIA de las
últimas 24 lecturas (~6 horas a 15 min) del dispositivo.

- Entrenamiento: Keras (tensorflow-cpu), exportado a ONNX.
- Inferencia: onnxruntime (ligero, sin cargar tensorflow).
- Baseline para comparar MAE: RandomForestRegressor sobre la misma ventana
  aplanada (mismos datos, sin dependencia temporal explícita).

El tensorflow se importa de forma perezosa para no penalizar el arranque del
servicio (la inferencia solo necesita onnxruntime).
"""

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from core.config import settings
from services.dataset_builder import SENSORES_BASE

# Ventana: últimas 24 lecturas (cada 15 min ≈ 6 horas de contexto)
WINDOW = 24
HORIZONTE_HORAS = 72.0
EPOCAS = 30
UNIDADES_LSTM = 32
BATCH_SIZE = 64
RATIO_VALIDACION = 0.20

NOMBRE_ONNX = "forecaster_lstm.onnx"
NOMBRE_SCALER = "scaler_lstm.pkl"
NOMBRE_KERAS = "forecaster_lstm.keras"
NOMBRE_METRICS = "metrics_forecaster_lstm.json"


def _ordenar(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df['tiempo'] = pd.to_datetime(df['tiempo'])
    return df.sort_values('tiempo').reset_index(drop=True)


def calcular_horas_para_estres(
    df: pd.DataFrame,
    label_col: str = 'label',
    estres: str = 'estres_hidrico',
    horizonte: float = HORIZONTE_HORAS,
) -> pd.DataFrame:
    """
    Por cada fila, horas hasta la PRÓXIMA lectura etiquetada como estrés
    (mira hacia adelante en el tiempo). La fila en estrés actual vale 0.
    Si no hay estrés dentro del horizonte, queda NaN (se descarta al entrenar).
    """
    df = df.copy()
    t = pd.to_datetime(df['tiempo']).to_numpy(dtype='datetime64[ns]')
    es_estres = (df[label_col].astype(str) == estres).to_numpy()

    horas = np.full(len(df), np.nan)
    if es_estres.any():
        idx_estres = np.flatnonzero(es_estres)
        pos = np.searchsorted(idx_estres, np.arange(len(df)), side='left')
        valido = pos < len(idx_estres)
        prox = idx_estres[np.minimum(pos, len(idx_estres) - 1)]
        horas = ((t[prox] - t) / np.timedelta64(1, 'h')).astype(float)
        horas[~valido] = np.nan
        horas[es_estres] = 0.0

    horas[horas > horizonte] = np.nan
    df['horas_para_estres'] = horas
    return df


def construir_secuencias(df: pd.DataFrame, window: int = WINDOW):
    """
    Construye ventanas deslizantes: X (n, window, n_sensores) y y (n,) con la
    `horas_para_estres` de la última lectura de cada ventana.
    Devuelve (X, y, columnas_usadas). Requiere df ordenado ascendentemente.
    """
    df = _ordenar(df)
    cols = [c for c in SENSORES_BASE if c in df.columns]
    if not cols:
        return None, None, []

    if 'horas_para_estres' not in df.columns:
        df = calcular_horas_para_estres(df)

    vals = np.nan_to_num(df[cols].to_numpy(dtype=np.float32))
    y = df['horas_para_estres'].to_numpy(dtype=np.float32)

    X, yy = [], []
    for i in range(window, len(df)):
        X.append(vals[i - window:i])
        yy.append(y[i])

    if not X:
        return None, None, cols
    return np.stack(X), np.array(yy, dtype=np.float32), cols


def _exportar_onnx(model, cols):
    import tf2onnx
    import tensorflow as tf

    sig = [tf.TensorSpec([None, WINDOW, len(cols)], tf.float32, name='input')]

    @tf.function(input_signature=sig)
    def predict_fn(x):
        return model(x, training=False)

    onnx_model, _ = tf2onnx.convert.from_function(predict_fn, input_signature=sig, opset=13)
    return onnx_model.SerializeToString()


def entrenar_forecaster(df: pd.DataFrame, guardar: bool = True) -> dict:
    """Entrena el LSTM y compara su MAE contra un RandomForest (misma ventana)."""
    import tensorflow as tf
    from sklearn.ensemble import RandomForestRegressor
    from sklearn.metrics import mean_absolute_error
    from sklearn.preprocessing import StandardScaler

    X, y, cols = construir_secuencias(df)
    if X is None:
        print("[FORECASTER LSTM] Sin datos (columnas de sensores ausentes).")
        return None

    valido = ~np.isnan(y)
    X, y = X[valido], y[valido]
    if len(X) < 60:
        print(f"[FORECASTER LSTM] Ventanas insuficientes con objetivo válido: {len(X)} (< 60).")
        return None

    n = len(X)
    n_tr = int(n * (1 - RATIO_VALIDACION))
    X_tr, y_tr = X[:n_tr], y[:n_tr]
    X_val, y_val = X[n_tr:], y[n_tr:]

    # Escalar por feature usando SOLO el entrenamiento (evita fuga de validación)
    scaler = StandardScaler()
    X_tr_2 = scaler.fit_transform(X_tr.reshape(-1, X_tr.shape[2])).reshape(X_tr.shape)
    X_val_2 = scaler.transform(X_val.reshape(-1, X_val.shape[2])).reshape(X_val.shape)

    model = tf.keras.Sequential([
        tf.keras.Input(shape=(WINDOW, len(cols))),
        tf.keras.layers.LSTM(UNIDADES_LSTM),
        tf.keras.layers.Dense(16, activation='relu'),
        tf.keras.layers.Dense(1),
    ])
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-3), loss='mse', metrics=['mae'])
    early = tf.keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True)
    model.fit(
        X_tr_2, y_tr,
        validation_data=(X_val_2, y_val),
        epochs=EPOCAS, batch_size=BATCH_SIZE,
        callbacks=[early], verbose=0,
    )

    y_pred = model.predict(X_val_2, verbose=0).ravel()
    mae_lstm = float(mean_absolute_error(y_val, y_pred))

    # Baseline: RandomForest con la misma ventana aplanada (sin temporalidad explícita)
    n_val = len(y_val)
    rf = RandomForestRegressor(n_estimators=60, random_state=42)
    rf.fit(X_tr.reshape(n_tr, -1), y_tr)
    y_pred_rf = rf.predict(X_val.reshape(n_val, -1))
    mae_rf = float(mean_absolute_error(y_val, y_pred_rf))

    resultado = {
        "mae_lstm": mae_lstm,
        "mae_rf": mae_rf,
        "mejor": "LSTM" if mae_lstm <= mae_rf else "RandomForest",
        "n_muestras": int(n),
        "window": WINDOW,
        "n_features": len(cols),
        "columnas": cols,
    }
    print(
        f"[FORECASTER LSTM] MAE LSTM={mae_lstm:.4f} vs RandomForest={mae_rf:.4f} "
        f"-> mejor: {resultado['mejor']} ({n} ventanas)"
    )

    if guardar:
        dir_modelos = Path(settings.MODELS_PATH)
        dir_modelos.mkdir(exist_ok=True)
        model.save(dir_modelos / NOMBRE_KERAS)
        joblib.dump(scaler, dir_modelos / NOMBRE_SCALER)
        (dir_modelos / NOMBRE_ONNX).write_bytes(_exportar_onnx(model, cols))

        from datetime import datetime
        resultado.update({
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "modelo": "LSTM(ONNX)",
            "archivo": NOMBRE_ONNX,
        })
        (dir_modelos / NOMBRE_METRICS).write_text(
            json.dumps(resultado, indent=2, ensure_ascii=False), encoding="utf-8"
        )
        print(f"[FORECASTER LSTM] Guardado: {dir_modelos / NOMBRE_ONNX}")

    return resultado


def _cargar_sesion_onnx():
    import onnxruntime as ort
    path = Path(settings.MODELS_PATH) / NOMBRE_ONNX
    if not path.exists():
        return None
    return ort.InferenceSession(str(path))


def _cargar_scaler():
    path = Path(settings.MODELS_PATH) / NOMBRE_SCALER
    if not path.exists():
        return None
    return joblib.load(path)


def predecir(df_historial: pd.DataFrame) -> float:
    """
    Predice horas_para_estres con las últimas lecturas del dispositivo.
    Requiere al menos 1 lectura; usa hasta las últimas WINDOW (rellena con la
    más antigua si hay menos). Devuelve None si el modelo no está disponible
    o la ventana es insuficiente.
    """
    if df_historial is None or df_historial.empty:
        return None

    session = _cargar_sesion_onnx()
    scaler = _cargar_scaler()
    if session is None or scaler is None:
        return None

    cols = [c for c in SENSORES_BASE if c in df_historial.columns]
    if not cols:
        return None

    df = _ordenar(df_historial)
    if len(df) < WINDOW:
        faltan = WINDOW - len(df)
        df = pd.concat([pd.concat([df.iloc[[0]]] * faltan, ignore_index=True), df], ignore_index=True)
    else:
        df = df.tail(WINDOW).reset_index(drop=True)

    X = np.nan_to_num(df[cols].to_numpy(dtype=np.float32))
    X = scaler.transform(X.reshape(-1, len(cols))).reshape(1, WINDOW, len(cols))

    salida = session.run(None, {'input': X.astype('float32')})[0]
    horas = float(salida.ravel()[0])
    return max(0.0, horas)
