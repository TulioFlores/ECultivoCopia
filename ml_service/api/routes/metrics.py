from fastapi import APIRouter, HTTPException
from pathlib import Path
from core.config import settings
import json
import re

router = APIRouter()


@router.get("")
def listar_metricas():
    models_dir = Path(settings.MODELS_PATH)
    if not models_dir.exists():
        return {"activo": None, "historial": []}

    metric_files = sorted(models_dir.glob("metrics_v*.json"), key=lambda f: f.name)

    historial = []
    for mf in metric_files:
        try:
            with open(mf, "r", encoding="utf-8") as f:
                historial.append(json.load(f))
        except Exception:
            continue

    activo = historial[-1] if historial else None
    return {"activo": activo, "historial": historial}


@router.get("/{version}")
def obtener_metrica(version: int):
    models_dir = Path(settings.MODELS_PATH)
    path = models_dir / f"metrics_v{version}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Versión {version} no encontrada")
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
