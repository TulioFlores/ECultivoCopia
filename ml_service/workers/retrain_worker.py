import asyncio
import json
import os
from pathlib import Path
from datetime import datetime
from core.config import settings
from core.database import SessionLocal
from sqlalchemy import text

RETRAIN_INTERVAL_HOURS = int(os.getenv("RETRAIN_INTERVAL_HOURS", "24"))
MIN_NEW_ROWS = int(os.getenv("RETRAIN_MIN_NEW_ROWS", "200"))


def _last_training_timestamp(models_dir: Path) -> str | None:
    """Lee el timestamp del último metrics_v*.json guardado."""
    metric_files = sorted(models_dir.glob("metrics_v*.json"), key=lambda f: f.name)
    if not metric_files:
        return None
    try:
        with open(metric_files[-1], "r", encoding="utf-8") as f:
            data = json.load(f)
        return data.get("timestamp")
    except Exception:
        return None


def _count_new_rows(since: str | None) -> int:
    """Cuenta filas totales en perfiles_medicion desde 'since' (o de los últimos 7 días)."""
    db = SessionLocal()
    try:
        if since:
            result = db.execute(
                text("SELECT COUNT(*) FROM perfiles_medicion WHERE tiempo >= :since"),
                {"since": since},
            ).fetchone()
        else:
            result = db.execute(
                text("SELECT COUNT(*) FROM perfiles_medicion WHERE tiempo >= NOW() - INTERVAL '7 days'")
            ).fetchone()
        return result[0] if result else 0
    finally:
        db.close()


def _get_active_devices() -> list[str]:
    """Devuelve los IDs de todos los dispositivos activos."""
    db = SessionLocal()
    try:
        rows = db.execute(
            text("SELECT id FROM dispositivos WHERE estado_activo = TRUE")
        ).fetchall()
        return [str(row[0]) for row in rows]
    finally:
        db.close()


async def retrain_loop():
    """Loop principal: verifica periódicamente si hay suficientes datos nuevos para reentrenar."""
    models_dir = Path(settings.MODELS_PATH)
    print(f"[RETRAIN WORKER] Iniciado. Intervalo: {RETRAIN_INTERVAL_HOURS}h, mínimo {MIN_NEW_ROWS} filas nuevas.")

    while True:
        try:
            last_ts = _last_training_timestamp(models_dir)
            new_rows = _count_new_rows(last_ts)

            print(f"[RETRAIN WORKER] Último entrenamiento: {last_ts or 'nunca'} | Filas nuevas: {new_rows}")

            if new_rows >= MIN_NEW_ROWS:
                devices = _get_active_devices()
                print(f"[RETRAIN WORKER] {len(devices)} dispositivos activos. Iniciando reentrenamiento...")

                from services.trainer import TrainerService

                db = SessionLocal()
                try:
                    for device_id in devices:
                        print(f"[RETRAIN WORKER] Reentrenando dispositivo {device_id}...")
                        try:
                            TrainerService.entrenar(db, device_id, usar_db=True)
                            print(f"[RETRAIN WORKER] Dispositivo {device_id} reentrenado OK.")
                        except Exception as e:
                            print(f"[RETRAIN WORKER] Error reentrenando {device_id}: {e}")
                finally:
                    db.close()

                print(f"[RETRAIN WORKER] Ciclo de reentrenamiento completado.")
            else:
                print(f"[RETRAIN WORKER] Datos insuficientes ({new_rows}/{MIN_NEW_ROWS}). Reintentando en {RETRAIN_INTERVAL_HOURS}h.")

        except Exception as e:
            print(f"[RETRAIN WORKER] Error en el ciclo: {e}")

        await asyncio.sleep(RETRAIN_INTERVAL_HOURS * 3600)


async def start_retrain_worker():
    """Punto de entrada para el lifespan de FastAPI."""
    await retrain_loop()
