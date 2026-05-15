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
        modelo = cls._cargar_modelo("modelo") # Cambiado de "estres_hidrico" a "modelo" para coincidir con entrenaminto.py
        modelo_kmeans = cls._cargar_modelo("kmeans")

        # Features para el modelo de clasificación (RandomForest)
        features = np.array([[
            perfil.temp_aire if perfil.temp_aire is not None else 25,
            perfil.hum_aire if perfil.hum_aire is not None else 50,
            perfil.hum_tierra if perfil.hum_tierra is not None else 50,
            perfil.ph if perfil.ph is not None else 7.0,
            perfil.conductividad if perfil.conductividad is not None else 1500, # EC
            perfil.luz if perfil.luz is not None else 1000,
            perfil.gas if perfil.gas is not None else 400 # CO2
        ]])

        if modelo:
            prediccion_raw = modelo.predict(features)[0]
            # Si el modelo devuelve un número (label encoding), podrías necesitar un mapeo
            prediccion = str(prediccion_raw)
            try:
                confianza = float(modelo.predict_proba(features).max())
            except:
                confianza = 1.0
        else:
            # Lógica basada en reglas (Heurística)
            hum = perfil.hum_tierra if perfil.hum_tierra is not None else 50
            luz = perfil.luz if perfil.luz is not None else 10000
            ph = perfil.ph if perfil.ph is not None else 6.5
            gas = perfil.gas if perfil.gas is not None else 400

            if hum < 30:
                prediccion = "estres_hidrico"
            elif hum > 85:
                prediccion = "exceso_humedad"
            elif luz < 2000:
                prediccion = "poca_luz"
            elif ph < 5.5 or ph > 7.5:
                prediccion = "alerta_ph"
            elif gas > 2000:
                prediccion = "alerta_gas"
            else:
                prediccion = "normal"
            confianza = 0.5

        # Clustering (opcional, para enriquecer la respuesta)
        grupo = -1
        mensaje_cluster = "Estado de salud general estable"
        if modelo_kmeans:
            grupo = int(modelo_kmeans.predict(features)[0])
            if grupo == 0:
                mensaje_cluster = "Análisis de patrones: Se detectó una posible desviación en nutrientes."
            elif grupo == 1:
                mensaje_cluster = "Análisis de patrones: Crecimiento óptimo detectado."
            else:
                mensaje_cluster = "Análisis de patrones: Entorno estable."

        # Opción B: Forecasting (Predecir tiempo hasta estrés)
        modelo_forecaster = cls._cargar_modelo("forecaster")
        horas_estimadas = None
        if modelo_forecaster:
            horas_estimadas = float(modelo_forecaster.predict(features)[0])

        # Mapeo de acciones sugeridas
        acciones = {
            "estres_hidrico": "ACTIVAR_RIEGO",
            "exceso_humedad": "DETENER_RIEGO",
            "normal":         "DETENER_RIEGO"
        }

        accion = acciones.get(prediccion, "MANTENER")

        return PrediccionOutput(
            dispositivo_id=perfil.dispositivo_id,
            prediccion=prediccion,
            confianza=confianza,
            accion_sugerida=accion,
            horas_para_estres=horas_estimadas,
            cluster_id=grupo,
            cluster_message=mensaje_cluster
        )