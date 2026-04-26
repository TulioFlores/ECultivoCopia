import asyncio
import json
import paho.mqtt.client as mqtt
from core.config import settings
from core.database import SessionLocal
from services.predictor import PredictorService
from api.schemas.perfil import PerfilMedicionInput
from sqlalchemy import text

def on_message(client, userdata, message):
    try:
        payload = json.loads(message.payload.decode())

        perfil = PerfilMedicionInput(**payload)
        resultado = PredictorService.predecir(perfil)

        # Si hay riesgo alto, insertar alerta automáticamente
        if resultado.confianza > 0.85 and resultado.prediccion != "normal":
            db = SessionLocal()
            db.execute(text("""
                INSERT INTO alertas 
                    (tiempo_lectura_ref, mensaje, severidad, dispositivo_id, valor_lectura)
                VALUES 
                    (NOW(), :mensaje, 'alta', :dispositivo_id, :confianza)
            """), {
                "mensaje": resultado.accion_sugerida or resultado.prediccion,
                "dispositivo_id": str(resultado.dispositivo_id),
                "confianza": resultado.confianza
            })
            db.commit()
            db.close()

        print(f"[MQTT WORKER] {resultado.dispositivo_id} → {resultado.prediccion} ({resultado.confianza:.2f})")

    except Exception as e:
        print(f"[MQTT WORKER] Error: {e}")

async def start_mqtt_worker():
    client = mqtt.Client()
    client.on_message = on_message
    client.connect(settings.MQTT_HOST, settings.MQTT_PORT)
    client.subscribe(settings.MQTT_TOPIC_LECTURAS)
    client.loop_start()

    print("[MQTT WORKER] Escuchando tópico:", settings.MQTT_TOPIC_LECTURAS)

    # Mantener vivo el worker
    while True:
        await asyncio.sleep(60)