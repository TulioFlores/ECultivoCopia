"""La IA propone; solo el backend publica comandos fisicos."""
import os
import json
import time
import uuid
import hmac
import hashlib

class ActuatorService:
    @staticmethod
    def ejecutar_accion(db, client, dispositivo_id, mac_address, accion, parametros=None):
        secret = os.environ.get("ACTUATOR_REQUEST_SECRET")
        if not secret:
            print("[ACTUADOR] Solicitud omitida: falta ACTUATOR_REQUEST_SECRET")
            return
        body = json.dumps({"id": str(uuid.uuid4()), "timestamp": int(time.time()),
                           "dispositivo_id": dispositivo_id, "mac": mac_address,
                           "accion": accion, "parametros": parametros or {}}, separators=(",", ":"))
        firma = hmac.new(secret.encode(), body.encode(), hashlib.sha256).hexdigest()
        client.publish("cultivo/solicitudes/ia", json.dumps({"body": body, "firma": firma}), qos=1, retain=False)
