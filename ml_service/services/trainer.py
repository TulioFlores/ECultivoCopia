import json
import re
import numpy as np
import joblib
from pathlib import Path
from datetime import datetime
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold, RandomizedSearchCV
from sklearn.metrics import (
    classification_report,
    accuracy_score,
    f1_score,
    precision_score,
    recall_score,
    confusion_matrix
)
from sqlalchemy.orm import Session
from core.config import settings
from services.dataset_builder import DatasetBuilder, SENSORES_BASE

from sklearn.mixture import GaussianMixture

# Features base (13 sensores) + 4 de tendencia por sensor (52) + 5 temporales (total ~70)
FEATURES_TENDENCIA = [
    f"{sensor}_{sufijo}"
    for sensor in SENSORES_BASE
    for sufijo in ["delta_1h", "delta_6h", "media_movil_3h", "desviacion_estandar_6h"]
]

FEATURES = SENSORES_BASE + FEATURES_TENDENCIA + [
    "hora_dia", "dia_semana", "mes", "es_noche", "es_hora_pico_sol"
]

class TrainerService:

    @staticmethod
    def _siguiente_version(models_dir: Path) -> int:
        """Calcula la siguiente versión de métricas según los archivos metrics_v*.json existentes."""
        version = 1
        if models_dir.exists():
            for archivo in models_dir.glob("metrics_v*.json"):
                m = re.match(r"metrics_v(\d+)\.json", archivo.name)
                if m:
                    version = max(version, int(m.group(1)) + 1)
        return version

    @staticmethod
    def _preparar_dataframe(df) -> "pd.DataFrame":
        """Aplica las features de tendencia y temporales a un dataframe crudo (CSV)."""
        df = DatasetBuilder.agregar_features_tendencia(df)
        df = DatasetBuilder.agregar_features_temporales(df)
        return df

    @staticmethod
    def entrenar(db: Session, dispositivo_id: str, usar_db: bool = True):
        import pandas as pd

        df = None
        origen = None

        # 1. Fuente primaria: datos reales del dispositivo desde la DB
        if usar_db and db is not None:
            try:
                df = DatasetBuilder.build(db, dispositivo_id)
                origen = f"DB del dispositivo {dispositivo_id}"
                print(f"[TRAINER] Datos desde la DB ({origen}): {len(df)} filas")
            except Exception as e:
                print(f"[TRAINER] Error leyendo datos de la DB: {e}")
                df = None

        # 2. Fallback/complemento con CSV si la DB tiene pocos datos (< 100 filas)
        if df is None or len(df) < 100:
            ruta_csv = Path("ml/dataset.csv")
            if ruta_csv.exists():
                df_csv = pd.read_csv(ruta_csv)
                df_csv = TrainerService._preparar_dataframe(df_csv)
                print(f"[TRAINER] Complemento con CSV ({ruta_csv}): {len(df_csv)} filas")
                if df is not None and len(df) > 0:
                    df = pd.concat([df, df_csv], ignore_index=True)
                    origen = "DB + CSV (complemento)"
                else:
                    df = df_csv
                    origen = f"CSV ({ruta_csv})"
            elif df is None:
                print(f"[TRAINER] Archivo {ruta_csv} no encontrado y sin datos de DB. Omitiendo reentrenamiento.")
                return

        if df is None or df.empty:
            print("[TRAINER] Sin datos para entrenar.")
            return

        print(f"[TRAINER] Datos de entrenamiento ({origen}): {len(df)} filas")

        features_disponibles = [f for f in FEATURES if f in df.columns]
        print(f"[TRAINER] Features usadas ({len(features_disponibles)}): {features_disponibles}")

        if len(df) < 20:
            print(f"[TRAINER] Dataset insuficiente: {len(df)} filas")
            return

        # 1. Entrenar Clasificador (Supervisado) con RandomizedSearchCV
        columna_etiqueta = "estado" if "estado" in df.columns else ("label" if "label" in df.columns else None)
        if columna_etiqueta:
            df_label = df.dropna(subset=[columna_etiqueta])
            if len(df_label) >= 10:
                X = df_label[features_disponibles].fillna(0)
                y = df_label[columna_etiqueta]

                param_distributions = {
                    "n_estimators": [50, 100, 200, 300],
                    "max_depth": [None, 10, 20, 30],
                    "min_samples_split": [2, 5, 10],
                    "min_samples_leaf": [1, 2, 4],
                }

                base_model = RandomForestClassifier(random_state=42)
                skf = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)

                search = RandomizedSearchCV(
                    estimator=base_model,
                    param_distributions=param_distributions,
                    n_iter=20,
                    cv=skf,
                    scoring="f1_macro",
                    random_state=42,
                    n_jobs=-1,
                    verbose=1,
                )
                search.fit(X, y)

                modelo = search.best_estimator_
                mejores_params = search.best_params_
                best_score = float(search.best_score_)

                print(f"[TRAINER] Mejores hiperparámetros: {mejores_params}")
                print(f"[TRAINER] Mejor F1 (macro) en CV: {best_score:.4f}")

                # Evaluar el mejor modelo con 5-Fold estratificada completa
                skf_eval = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
                y_total, y_pred_total = [], []
                accs, f1s, precs, recs = [], [], [], []

                for fold, (idx_train, idx_val) in enumerate(skf_eval.split(X, y), start=1):
                    y_val = y.iloc[idx_val]
                    modelo.fit(X.iloc[idx_train], y.iloc[idx_train])
                    y_pred = modelo.predict(X.iloc[idx_val])

                    y_total.extend(y_val)
                    y_pred_total.extend(y_pred)

                    accs.append(accuracy_score(y_val, y_pred))
                    f1s.append(f1_score(y_val, y_pred, average="macro", zero_division=0))
                    precs.append(precision_score(y_val, y_pred, average="macro", zero_division=0))
                    recs.append(recall_score(y_val, y_pred, average="macro", zero_division=0))

                accuracy = float(np.mean(accs))
                f1_macro = float(np.mean(f1s))
                precision_macro = float(np.mean(precs))
                recall_macro = float(np.mean(recs))
                clases = sorted(set(y_total))
                matriz_confusion = confusion_matrix(y_total, y_pred_total, labels=clases).tolist()

                # Reentrenar el modelo final con TODOS los datos
                modelo.fit(X, y)
                path = Path(settings.MODELS_PATH) / "modelo.pkl"
                path.parent.mkdir(exist_ok=True)
                joblib.dump(modelo, path)
                print(f"[TRAINER] Modelo Clasificación guardado en {path}")

                print("\n========== MÉTRICAS CLASIFICADOR (5-Fold CV) ==========")
                print(f"Accuracy: {accuracy:.4f}")
                print(f"F1 (macro): {f1_macro:.4f}")
                print(f"Precision (macro): {precision_macro:.4f}")
                print(f"Recall (macro): {recall_macro:.4f}")
                print("Matriz de confusión (agregada en los 5 folds):")
                print(matriz_confusion)
                print("\nClassification Report completo:")
                print(classification_report(y_total, y_pred_total, labels=clases, digits=4, zero_division=0))

                version = TrainerService._siguiente_version(path.parent)
                metricas = {
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    "version": version,
                    "modelo": "RandomForestClassifier",
                    "hiperparametros": mejores_params,
                    "best_cv_f1_macro": best_score,
                    "n_iter_evaluadas": 20,
                    "n_muestras": int(len(y)),
                    "n_features": int(X.shape[1]),
                    "accuracy": accuracy,
                    "f1_macro": f1_macro,
                    "precision_macro": precision_macro,
                    "recall_macro": recall_macro,
                    "matriz_confusion": matriz_confusion,
                    "clases": clases,
                }
                ruta_metrics = path.parent / f"metrics_v{version}.json"
                with open(ruta_metrics, "w", encoding="utf-8") as f:
                    json.dump(metricas, f, indent=2, ensure_ascii=False)
                print(f"[TRAINER] Métricas guardadas en {ruta_metrics}")

        # 2. Entrenar Clustering (GaussianMixture, selección de k por BIC)
        X_cluster = df[features_disponibles].fillna(0)
        best_bic = np.inf
        best_k = 2
        best_gmm = None
        bic_scores = {}

        for k in range(2, 9):
            try:
                gmm = GaussianMixture(n_components=k, covariance_type="full", random_state=42, n_init=3)
                gmm.fit(X_cluster)
                bic = float(gmm.bic(X_cluster))
                bic_scores[k] = bic
                print(f"[TRAINER] GMM k={k}: BIC={bic:.2f}")
                if bic < best_bic:
                    best_bic = bic
                    best_k = k
                    best_gmm = gmm
            except Exception as e:
                print(f"[TRAINER] GMM k={k} falló: {e}")

        print(f"[TRAINER] Mejor k por BIC: {best_k} (BIC={best_bic:.2f})")

        path_gmm = Path(settings.MODELS_PATH) / "gmm.pkl"
        path_gmm.parent.mkdir(exist_ok=True)
        joblib.dump(best_gmm, path_gmm)
        print(f"[TRAINER] Modelo GMM guardado en {path_gmm}")

        # 2b. Entrenar IsolationForest (Detección de anomalías en las 13 features base)
        from sklearn.ensemble import IsolationForest
        X_anomaly = df[SENSORES_BASE].fillna(0)
        contamination = min(0.05, max(0.01, 1.0 / len(X_anomaly)))
        iso_forest = IsolationForest(
            n_estimators=200,
            contamination=contamination,
            random_state=42,
            n_jobs=-1,
        )
        iso_forest.fit(X_anomaly)

        path_anomaly = Path(settings.MODELS_PATH) / "anomaly_detector.pkl"
        joblib.dump(iso_forest, path_anomaly)
        print(f"[TRAINER] IsolationForest guardado en {path_anomaly} (contamination={contamination:.3f})")

        # 3. Entrenar Forecaster (Regresión - Opción B)
        from sklearn.ensemble import RandomForestRegressor
        if "horas_para_estres" in df.columns:
            df_forecaster = df.dropna(subset=["horas_para_estres"])
            if len(df_forecaster) >= 10:
                X_reg = df_forecaster[features_disponibles].fillna(0)
                y_reg = df_forecaster["horas_para_estres"]
                
                forecaster = RandomForestRegressor(n_estimators=100, random_state=42)
                forecaster.fit(X_reg, y_reg)
                
                path_forecaster = Path(settings.MODELS_PATH) / "forecaster.pkl"
                joblib.dump(forecaster, path_forecaster)
                print(f"[TRAINER] Modelo Forecaster guardado en {path_forecaster}")

        # 4. Entrenar Forecaster LSTM (secuencia de las últimas 24 lecturas -> horas_para_estres)
        from services.forecaster_lstm import entrenar_forecaster
        if 'label' in df.columns or 'horas_para_estres' in df.columns:
            resultado_lstm = entrenar_forecaster(df)
            if resultado_lstm:
                print(
                    f"[TRAINER] Forecaster LSTM OK: MAE {resultado_lstm['mae_lstm']:.4f} "
                    f"(mejor que RF: {resultado_lstm['mae_lstm'] < resultado_lstm['mae_rf']})"
                )