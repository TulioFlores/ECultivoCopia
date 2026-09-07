from pydantic import BaseModel
from typing import Optional
import uuid

class PerfilMedicionInput(BaseModel):
    dispositivo_id: uuid.UUID
    hum_tierra: Optional[float] = None
    temp_tierra: Optional[float] = None
    luz: Optional[float] = None
    lluvia: Optional[float] = None
    temp_aire: Optional[float] = None
    hum_aire: Optional[float] = None
    gas: Optional[float] = None
    ph: Optional[float] = None
    nitrogeno: Optional[float] = None
    fosforo: Optional[float] = None
    potasio: Optional[float] = None
    conductividad: Optional[float] = None
    salinidad: Optional[float] = None


class PrediccionOutput(BaseModel):
    dispositivo_id: uuid.UUID
    # Modelo 1: Clasificador
    prediccion: str
    confianza: float
    accion_sugerida: Optional[str] = None
    # Modelo 2: Forecaster
    horas_para_estres: Optional[float] = None
    # Modelo 3: Clusterer
    cluster_id: Optional[int] = None
    cluster_message: Optional[str] = None
    # Modelo 4: Anomaly Detector
    es_anomalia: bool = False
    score_anomalia: Optional[float] = None
    # Valores óptimos de la especie del dispositivo
    desviaciones_optimo: Optional[dict] = None
    # Control nutricional basado en NPK y los valores óptimos de la especie
    accion_fertilizacion: Optional[str] = None
    nutriente_fertilizacion: Optional[str] = None
    canal_fertilizacion: Optional[int] = None
    dosis_fertilizacion_ml: Optional[float] = None
    confianza_fertilizacion: Optional[float] = None
    motivo_fertilizacion: Optional[str] = None
