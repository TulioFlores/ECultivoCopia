from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from core.database import get_db
from services.trainer import TrainerService

router = APIRouter()

@router.post("/{dispositivo_id}")
def entrenar_modelo(
    dispositivo_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    # Entrenamiento en background para no bloquear el endpoint
    background_tasks.add_task(TrainerService.entrenar, db, dispositivo_id)
    return {"status": "entrenamiento iniciado", "dispositivo_id": dispositivo_id}