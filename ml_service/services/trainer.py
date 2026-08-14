import joblib
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from sqlalchemy.orm import Session
from core.config import settings
from services.dataset_builder import DatasetBuilder, SENSORES_BASE

from sklearn.cluster import KMeans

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
    def entrenar(db: Session, dispositivo_id: str):
        # En lugar de usar la base de datos (que tiene datos falsos o incompletos),
        # buscamos el archivo dataset.csv original que mencionaste en tus scripts.
        import pandas as pd
        ruta_csv = Path("ml/dataset.csv")
        
        if not ruta_csv.exists():
            print(f"[TRAINER] Archivo {ruta_csv} no encontrado. Omitiendo reentrenamiento.")
            return

        print(f"[TRAINER] Cargando datos reales desde {ruta_csv}...")
        df = pd.read_csv(ruta_csv)

        # Extraer features de tendencia por sensor (deltas, media móvil, desviación)
        df = DatasetBuilder.agregar_features_tendencia(df)

        # Extraer features temporales desde el campo tiempo (si existe en el dataset)
        df = DatasetBuilder.agregar_features_temporales(df)
        features_disponibles = [f for f in FEATURES if f in df.columns]
        print(f"[TRAINER] Features usadas ({len(features_disponibles)}): {features_disponibles}")

        if len(df) < 20:
            print(f"[TRAINER] Dataset insuficiente en CSV: {len(df)} filas")
            return

        # 1. Entrenar Clasificador (Supervisado)
        if "estado" in df.columns or "label" in df.columns:
            columna_etiqueta = "estado" if "estado" in df.columns else "label"
            df_label = df.dropna(subset=[columna_etiqueta])
        if len(df_label) >= 10:
            X = df_label[features_disponibles].fillna(0)
            y = df_label["label"]
            
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )

            modelo = RandomForestClassifier(n_estimators=100, random_state=42)
            modelo.fit(X_train, y_train)

            path = Path(settings.MODELS_PATH) / "modelo.pkl"
            path.parent.mkdir(exist_ok=True)
            joblib.dump(modelo, path)
            print(f"[TRAINER] Modelo Clasificación guardado en {path}")

        # 2. Entrenar Clustering (No Supervisado)
        X_cluster = df[features_disponibles].fillna(0)
        kmeans = KMeans(n_clusters=3, random_state=42)
        kmeans.fit(X_cluster)
        
        path_km = Path(settings.MODELS_PATH) / "kmeans.pkl"
        joblib.dump(kmeans, path_km)
        print(f"[TRAINER] Modelo Clustering guardado en {path_km}")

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