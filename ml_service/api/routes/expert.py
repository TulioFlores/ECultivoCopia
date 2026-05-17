from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from services.expert_system import diagnosticar, adivinar_planta

router = APIRouter()

class DiagnosticoRequest(BaseModel):
    sintomas_si: List[str]
    sintomas_no: List[str]
    sintomas_desconocidos: List[str] = []

class AdivinanzaRequest(BaseModel):
    caracteristicas_si: List[str]
    caracteristicas_no: List[str]
    caracteristicas_desconocidas: List[str] = []

@router.post("/diagnosticar")
def get_expert_diagnosis(request: DiagnosticoRequest):
    try:
        resultado = diagnosticar(
            request.sintomas_si,
            request.sintomas_no,
            request.sintomas_desconocidos,
        )
        # Si pyswip devolvió un error interno, lo reportamos como 500
        if resultado.get("tipo") == "error":
            raise HTTPException(status_code=500, detail=resultado["valor"])
        return resultado
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/adivinar")
def get_expert_adivinanza(request: AdivinanzaRequest):
    try:
        resultado = adivinar_planta(
            request.caracteristicas_si,
            request.caracteristicas_no,
            request.caracteristicas_desconocidas,
        )
        if resultado.get("tipo") == "error":
            raise HTTPException(status_code=500, detail=resultado["valor"])
        return resultado
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
