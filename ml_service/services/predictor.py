import joblib
import numpy as np
from pathlib import Path
from core.config import settings
from api.schemas.perfil import PerfilMedicionInput, PrediccionOutput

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
    def predecir(cls, perfil: PerfilMedicionInput) -> PrediccionOutput:
        modelo = cls._cargar_modelo("estres_hidrico")

        features = np.array([[
            perfil.hum_tierra   or 0,
            perfil.temp_tierra  or 0,
            perfil.luz          or 0,
            perfil.lluvia       or 0,
            perfil.temp_aire    or 0,
            perfil.hum_aire     or 0,
            perfil.gas          or 0,
        ]])

        if modelo:
            prediccion = modelo.predict(features)[0]
            confianza  = float(modelo.predict_proba(features).max())
        else:
            # Placeholder hasta tener modelo entrenado
            prediccion = "sin_modelo"
            confianza  = 0.0

        acciones = {
            "estres_hidrico": "Activar riego inmediatamente",
            "exceso_humedad": "Suspender riego 24h",
            "normal":         None
        }

        return PrediccionOutput(
            dispositivo_id=perfil.dispositivo_id,
            prediccion=prediccion,
            confianza=confianza,
            accion_sugerida=acciones.get(prediccion)
        )