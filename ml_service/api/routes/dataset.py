from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database import get_db
from services.dataset_builder import DatasetBuilder

router = APIRouter()

@router.get("/{dispositivo_id}")
def get_dataset(dispositivo_id: str, dias: int = 30, db: Session = Depends(get_db)):
    df = DatasetBuilder.build(db, dispositivo_id, dias)
    return df.to_dict(orient="records")