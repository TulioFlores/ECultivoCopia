from fastapi import APIRouter, Depends
from api.schemas.perfil import PerfilMedicionInput, PrediccionOutput
from services.predictor import PredictorService

router = APIRouter()

@router.post("/estres", response_model=PrediccionOutput)
def predecir_estres(perfil: PerfilMedicionInput):
    return PredictorService.predecir(perfil)