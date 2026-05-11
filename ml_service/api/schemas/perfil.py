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
    prediccion: str
    confianza: float
    accion_sugerida: Optional[str] = None