from sqlalchemy.orm import Session
from sqlalchemy import text
import json
import paho.mqtt.client as mqtt

class ActuatorService:
    @staticmethod
    def ejecutar_accion(db: Session, client: mqtt.Client, dispositivo_id: str, mac_address: str, accion: str):
        """
        Actualiza el estado en la DB y envía el comando por MQTT.
        """
        mapeo = {
            "ACTIVAR_RIEGO": {"nombre": "Bomba de Agua", "tipo": "bomba", "estado": "ON", "topic": f"cultivo/bomba/{mac_address}"},
            "DETENER_RIEGO": {"nombre": "Bomba de Agua", "tipo": "bomba", "estado": "OFF", "topic": f"cultivo/bomba/{mac_address}"}
        }

        config = mapeo.get(accion)
        if not config:
            return

        # 1. Actualizar o Insertar en la DB
        query = text("""
            INSERT INTO actuadores (nombre, tipo, estado, dispositivo_id, ultima_actualizacion)
            VALUES (:nombre, :tipo, :estado, :dispositivo_id, NOW())
            ON CONFLICT (nombre, dispositivo_id) 
            DO UPDATE SET estado = EXCLUDED.estado, ultima_actualizacion = NOW()
        """)
        
        db.execute(query, {
            "nombre": config["nombre"],
            "tipo": config["tipo"],
            "estado": config["estado"],
            "dispositivo_id": dispositivo_id
        })
        db.commit()

        # 2. Enviar por MQTT
        payload = config["estado"] # El backend usa "ON"/"OFF" para LED y {"bomba": "estado"} para bomba
        if config["tipo"] == "bomba":
            payload = json.dumps({"bomba": config["estado"]})
        
        client.publish(config["topic"], payload)
        print(f"[ACTUADOR] {config['nombre']} → {config['estado']} para {mac_address}")