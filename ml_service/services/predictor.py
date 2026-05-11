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
            features = np.array([[
                perfil.hum_tierra if perfil.hum_tierra is not None else 50,
                perfil.temp_tierra if perfil.temp_tierra is not None else 25,
                perfil.luz if perfil.luz is not None else 1000,
                perfil.lluvia if perfil.lluvia is not None else 0,
                perfil.temp_aire if perfil.temp_aire is not None else 25,
                perfil.hum_aire if perfil.hum_aire is not None else 50,
                perfil.gas if perfil.gas is not None else 0,
                perfil.ph if perfil.ph is not None else 7.0,
                perfil.nitrogeno if perfil.nitrogeno is not None else 20,
                perfil.fosforo if perfil.fosforo is not None else 20,
                perfil.potasio if perfil.potasio is not None else 20,
                perfil.conductividad if perfil.conductividad is not None else 1500,
                perfil.salinidad if perfil.salinidad is not None else 500
            ]])
            prediccion = modelo.predict(features)[0]
            confianza  = float(modelo.predict_proba(features).max())
        else:
            # Lógica basada en reglas (Heurística) mientras no hay modelo
            hum = perfil.hum_tierra if perfil.hum_tierra is not None else 50
            luz = perfil.luz if perfil.luz is not None else 1000
            
            if hum < 30:
                prediccion = "estres_hidrico"
            elif hum > 85:
                prediccion = "exceso_humedad"
            elif luz < 100:
                prediccion = "poca_luz"
            else:
                prediccion = "normal"
            
            confianza = 1.0

        # Mapeo de acciones sugeridas
        acciones = {
            "estres_hidrico": "Activar riego inmediatamente",
            "exceso_humedad": "Suspender riego 24h",
            "poca_luz":       "ENCENDER_LED",
            "normal":         "APAGAR_LED"
        }

        return PrediccionOutput(
            dispositivo_id=perfil.dispositivo_id,
            prediccion=prediccion,
            confianza=confianza,
            accion_sugerida=acciones.get(prediccion)
        )