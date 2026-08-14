from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from core.database import get_db

router = APIRouter()

@router.get("/{dispositivo_id}")
def get_historial_predicciones(
    dispositivo_id: str,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    filas = db.execute(text("""
        SELECT tiempo, prediccion, confianza, accion_sugerida, horas_para_estres, cluster_id
        FROM predicciones_historial
        WHERE dispositivo_id = :dispositivo_id
        ORDER BY tiempo DESC
        LIMIT :limit
    """), {
        "dispositivo_id": dispositivo_id,
        "limit": limit
    }).fetchall()

    return [dict(fila._mapping) for fila in filas]
