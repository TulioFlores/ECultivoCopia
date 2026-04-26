import joblib
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from sqlalchemy.orm import Session
from core.config import settings
from services.dataset_builder import DatasetBuilder

FEATURES = ["hum_tierra","temp_tierra","luz","lluvia","temp_aire","hum_aire","gas"]

class TrainerService:

    @staticmethod
    def entrenar(db: Session, dispositivo_id: str):
        df = DatasetBuilder.build(db, dispositivo_id, dias=90)

        # Solo filas etiquetadas
        df = df.dropna(subset=["label"])

        if len(df) < 50:
            print(f"[TRAINER] Dataset insuficiente: {len(df)} filas etiquetadas")
            return

        X = df[FEATURES].fillna(0)
        y = df["label"]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        modelo = RandomForestClassifier(n_estimators=100, random_state=42)
        modelo.fit(X_train, y_train)

        reporte = classification_report(y_test, modelo.predict(X_test))
        print(f"[TRAINER] Reporte:\n{reporte}")

        path = Path(settings.MODELS_PATH) / "estres_hidrico.pkl"
        path.parent.mkdir(exist_ok=True)
        joblib.dump(modelo, path)
        print(f"[TRAINER] Modelo guardado en {path}")