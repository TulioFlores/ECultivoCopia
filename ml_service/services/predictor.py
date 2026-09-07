import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from datetime import datetime
from core.config import settings
from api.schemas.perfil import PerfilMedicionInput, PrediccionOutput
from services.trainer import FEATURES, SENSORES_BASE
from services.dataset_builder import CODIGO_A_COLUMNA
from services.fertilization import FertilizationController

# Valores por defecto por si el dispositivo no reporta un sensor
_DEFAULTS = {
    "temp_aire": 25.0,
    "hum_aire": 50.0,
    "hum_tierra": 50.0,
    "temp_tierra": 25.0,
    "ph": 7.0,
    "conductividad": 1500.0,
    "luz": 1000.0,
    "gas": 400.0,
    "lluvia": 0.0,
    "nitrogeno": 20.0,
    "fosforo": 15.0,
    "potasio": 25.0,
    "salinidad": 0.8,
}


def _valor(perfil: PerfilMedicionInput, col: str) -> float:
    v = getattr(perfil, col, None)
    if v is None:
        v = _DEFAULTS.get(col, 0.0)
    return float(v)


def construir_vector_features(perfil: PerfilMedicionInput) -> np.ndarray:
    """
    Construye el vector de 70 features (13 base + 52 de tendencia + 5 temporales)
    en el MISMO orden que el entrenamiento (FEATURES del trainer).
    Para una lectura puntual, las features de tendencia se ponen en 0 (sin historial)
    y las temporales se calculan del momento actual.
    """
    ahora = datetime.now()
    base = {col: _valor(perfil, col) for col in SENSORES_BASE}

    vector = []
    for col in FEATURES:
        if col in base:
            vector.append(base[col])
        elif col == "hora_dia":
            vector.append(float(ahora.hour))
        elif col == "dia_semana":
            vector.append(float(ahora.weekday()))
        elif col == "mes":
            vector.append(float(ahora.month))
        elif col == "es_noche":
            vector.append(1.0 if base["luz"] < 1000 else 0.0)
        elif col == "es_hora_pico_sol":
            vector.append(1.0 if 10 <= ahora.hour <= 16 else 0.0)
        else:
            # features de tendencia (delta/media/desviación): 0 sin historial
            vector.append(0.0)

    return pd.DataFrame([vector], columns=FEATURES)


class PredictorService:
    _model_cache = {}

    @classmethod
    def _cargar_modelo(cls, nombre: str):
        if nombre not in cls._model_cache:
            path = Path(settings.MODELS_PATH) / f"{nombre}.pkl"
            if path.exists():
                cls._model_cache[nombre] = joblib.load(path)
        return cls._model_cache.get(nombre)

    @classmethod
    def predecir(cls, perfil: PerfilMedicionInput, valor_optimo: dict = None,
                 df_historial: "pd.DataFrame" = None) -> PrediccionOutput:
        modelo = cls._cargar_modelo("modelo")
        modelo_gmm = cls._cargar_modelo("gmm")
        modelo_anomaly = cls._cargar_modelo("anomaly_detector")

        # Vector de features consistente con el entrenamiento (70 features)
        features = construir_vector_features(perfil)

        # 1. Obtener predicción desde el Modelo IA
        if modelo:
            prediccion_raw = modelo.predict(features)[0]
            prediccion = str(prediccion_raw)
            try:
                confianza = float(modelo.predict_proba(features).max())
            except Exception:
                confianza = 1.0
        else:
            prediccion = "sin_modelo"
            confianza = 0.0

        # 2. Fallback sin modelo: usar los valores óptimos de la especie
        if prediccion == "sin_modelo" and valor_optimo:
            oh = valor_optimo.get("HUM_TIERRA")
            if oh:
                ht = _valor(perfil, "hum_tierra")
                if ht < 0.75 * oh:
                    prediccion, confianza = "estres_hidrico", 0.8
                elif ht > 1.20 * oh:
                    prediccion, confianza = "exceso_humedad", 0.8
                else:
                    prediccion, confianza = "normal", 0.6

        # Clustering (GaussianMixture con detección de anomalías)
        ANOMALY_THRESHOLD = 0.3
        grupo = -1
        mensaje_cluster = "Estado de salud general estable"
        if modelo_gmm:
            probs = modelo_gmm.predict_proba(features)[0]
            max_prob = float(np.max(probs))
            grupo = int(np.argmax(probs))

            if max_prob < ANOMALY_THRESHOLD:
                grupo = -1
                mensaje_cluster = "Lectura anómala: patrón fuera de los clusters conocidos."
            elif grupo == 0:
                mensaje_cluster = "Análisis de patrones: Se detectó una posible desviación en nutrientes."
            elif grupo == 1:
                mensaje_cluster = "Análisis de patrones: Crecimiento óptimo detectado."
            else:
                mensaje_cluster = "Análisis de patrones: Entorno estable."

        # Anomaly Detection (IsolationForest con las 13 features base)
        es_anomalia = False
        score_anomalia = None
        if modelo_anomaly:
            X_13 = pd.DataFrame(
                [{col: _valor(perfil, col) for col in SENSORES_BASE}],
                columns=SENSORES_BASE,
            )
            prediction = int(modelo_anomaly.predict(X_13)[0])
            score_raw = float(modelo_anomaly.decision_function(X_13)[0])
            es_anomalia = prediction == -1
            score_anomalia = round(score_raw, 6)

        # Opción B: Forecasting (Predecir tiempo hasta estrés)
        horas_estimadas = None

        # 1) Forecaster LSTM: usa la secuencia de las últimas lecturas del dispositivo
        if df_historial is not None:
            try:
                from services.forecaster_lstm import predecir as predecir_lstm
                horas_estimadas = predecir_lstm(df_historial)
            except Exception:
                horas_estimadas = None

        # 2) Fallback: RandomForest clásico (vector de features de una sola lectura)
        if horas_estimadas is None:
            modelo_forecaster = cls._cargar_modelo("forecaster")
            if modelo_forecaster:
                try:
                    horas_estimadas = float(modelo_forecaster.predict(features)[0])
                except Exception:
                    horas_estimadas = None

        # Mapeo de acciones sugeridas
        acciones = {
            "estres_hidrico": "ACTIVAR_RIEGO",
            "exceso_humedad": "DETENER_RIEGO",
            "normal":         "DETENER_RIEGO"
        }

        accion = acciones.get(prediccion, "MANTENER")

        recomendacion_fertilizacion = FertilizationController.recomendar(
            perfil,
            valor_optimo=valor_optimo,
            historial=df_historial,
        )

        # Desviación de la lectura respecto al óptimo de la especie
        desviaciones = None
        if valor_optimo:
            optimos_por_col = {
                CODIGO_A_COLUMNA.get(codigo): valor
                for codigo, valor in valor_optimo.items()
                if codigo in CODIGO_A_COLUMNA
            }
            desviaciones = {
                col: round(_valor(perfil, col) - optimo, 4)
                for col, optimo in optimos_por_col.items()
                if getattr(perfil, col, None) is not None
            }
            if not desviaciones:
                desviaciones = None

        return PrediccionOutput(
            dispositivo_id=perfil.dispositivo_id,
            prediccion=prediccion,
            confianza=confianza,
            accion_sugerida=accion,
            horas_para_estres=horas_estimadas,
            cluster_id=grupo,
            cluster_message=mensaje_cluster,
            es_anomalia=es_anomalia,
            score_anomalia=score_anomalia,
            desviaciones_optimo=desviaciones,
            accion_fertilizacion=recomendacion_fertilizacion["accion"],
            nutriente_fertilizacion=recomendacion_fertilizacion["nutriente"],
            canal_fertilizacion=recomendacion_fertilizacion["canal"],
            dosis_fertilizacion_ml=recomendacion_fertilizacion["dosis_ml"],
            confianza_fertilizacion=recomendacion_fertilizacion["confianza"],
            motivo_fertilizacion=recomendacion_fertilizacion["motivo"],
        )
