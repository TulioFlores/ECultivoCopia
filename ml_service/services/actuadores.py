from sqlalchemy.orm import Session
from sqlalchemy import text
import json
import paho.mqtt.client as mqtt
from datetime import datetime, timezone


FERTILIZACION_COOLDOWN_SECONDS = 1800

class ActuatorService:
    @staticmethod
    def ejecutar_accion(db: Session, client: mqtt.Client, dispositivo_id: str, mac_address: str,
                        accion: str, parametros: dict | None = None):
        """
        Actualiza el estado en la DB y envía el comando por MQTT.
        """
        parametros = parametros or {}
        mapeo = {
            "ACTIVAR_RIEGO": {"nombre": "Bomba de Agua", "tipo": "bomba", "estado": "ON", "topic": f"cultivo/bomba/{mac_address}"},
            "DETENER_RIEGO": {"nombre": "Bomba de Agua", "tipo": "bomba", "estado": "OFF", "topic": f"cultivo/bomba/{mac_address}"},
            "FERTILIZAR_N": {"nombre": "Fertilizante N", "tipo": "fertilizante", "canal": 1, "estado": "ON", "topic": f"cultivo/actuadores/{mac_address}"},
            "FERTILIZAR_P": {"nombre": "Fertilizante P", "tipo": "fertilizante", "canal": 2, "estado": "ON", "topic": f"cultivo/actuadores/{mac_address}"},
            "FERTILIZAR_K": {"nombre": "Fertilizante K", "tipo": "fertilizante", "canal": 3, "estado": "ON", "topic": f"cultivo/actuadores/{mac_address}"},
        }

        config = mapeo.get(accion)
        if not config:
            return

        if config["tipo"] == "fertilizante":
            ultima = db.execute(text("""
                SELECT ultima_actualizacion FROM actuadores
                WHERE dispositivo_id = :dispositivo_id AND nombre = :nombre
            """), {"dispositivo_id": dispositivo_id, "nombre": config["nombre"]}).scalar()
            if ultima is not None:
                ahora = datetime.now(timezone.utc)
                ultima_utc = ultima.replace(tzinfo=timezone.utc) if ultima.tzinfo is None else ultima
                if (ahora - ultima_utc).total_seconds() < FERTILIZACION_COOLDOWN_SECONDS:
                    print(f"[ACTUADOR] Fertilizacion omitida por cooldown: {config['nombre']}")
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
        payload = config["estado"]
        if config["tipo"] == "bomba":
            payload = json.dumps({"bomba": config["estado"]})
        elif config["tipo"] == "fertilizante":
            duracion_ms = int(parametros.get("duracion_ms", 0))
            payload = json.dumps({
                "accion": "DOSIFICAR_FERTILIZANTE",
                "canal": config["canal"],
                "dosis_ml": float(parametros.get("dosis_ml", 0)),
                "duracion_ms": max(0, min(duracion_ms, 120000)),
            })
        
        client.publish(config["topic"], payload)
        print(f"[ACTUADOR] {config['nombre']} → {config['estado']} para {mac_address}")
