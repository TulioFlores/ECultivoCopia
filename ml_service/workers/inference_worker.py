import asyncio
import json
import paho.mqtt.client as mqtt
from core.config import settings
from core.database import SessionLocal
from services.predictor import PredictorService
from services.actuadores import ActuatorService
from services.dataset_builder import DatasetBuilder
from api.schemas.perfil import PerfilMedicionInput
from sqlalchemy import text

def on_message(client, userdata, message):
    try:
        payload = json.loads(message.payload.decode())

        perfil = PerfilMedicionInput(**payload)

        db = SessionLocal()

        # Obtener MAC address y especie del dispositivo
        fila = db.execute(text("SELECT mac_address FROM dispositivos WHERE id = :id"), {"id": str(perfil.dispositivo_id)}).fetchone()

        if not fila:
            print(f"[MQTT WORKER] Dispositivo {perfil.dispositivo_id} no encontrado")
            db.close()
            return

        mac_address = fila[0]

        # Parámetros óptimos de la especie del dispositivo (para la inferencia)
        valor_optimo = DatasetBuilder.obtener_optimos(db, str(perfil.dispositivo_id)) or None

        # Últimas lecturas del dispositivo (para el forecaster LSTM)
        df_historial = None
        try:
            import pandas as pd
            from services.dataset_builder import SENSORES_BASE
            columnas = ", ".join(SENSORES_BASE)
            lecturas = db.execute(text(
                f"SELECT tiempo, {columnas} FROM perfiles_medicion "
                "WHERE dispositivo_id = :id ORDER BY tiempo DESC LIMIT 24"
            ), {"id": str(perfil.dispositivo_id)}).fetchall()
            if lecturas:
                df_historial = pd.DataFrame(lecturas, columns=["tiempo"] + SENSORES_BASE)
        except Exception as e:
            print(f"[MQTT WORKER] No se pudo leer historial para LSTM: {e}")
            df_historial = None

        resultado = PredictorService.predecir(perfil, valor_optimo=valor_optimo, df_historial=df_historial)

        # Guardar la predicción en el historial (para re-entrenar con datos reales etiquetados)
        db.execute(text("""
            INSERT INTO predicciones_historial 
                (tiempo, dispositivo_id, prediccion, confianza, accion_sugerida, horas_para_estres, cluster_id)
            VALUES 
                (NOW(), :dispositivo_id, :prediccion, :confianza, :accion_sugerida, :horas_para_estres, :cluster_id)
        """), {
            "dispositivo_id": str(resultado.dispositivo_id),
            "prediccion": resultado.prediccion,
            "confianza": resultado.confianza,
            "accion_sugerida": resultado.accion_sugerida,
            "horas_para_estres": resultado.horas_para_estres,
            "cluster_id": resultado.cluster_id
        })
        db.commit()

        # Si hay riesgo alto o una acción sugerida clara, ejecutar actuador
        if resultado.confianza > 0.70 and resultado.accion_sugerida:
            ActuatorService.ejecutar_accion(
                db, 
                client, 
                str(resultado.dispositivo_id), 
                mac_address, 
                resultado.accion_sugerida
            )

        # La fertilizacion usa un canal independiente y tiene cooldown propio.
        if resultado.confianza_fertilizacion and resultado.confianza_fertilizacion >= 0.70:
            caudal_fertilizante = max(float(settings.FERTILIZANTE_ML_POR_SEGUNDO), 0.01)
            ActuatorService.ejecutar_accion(
                db,
                client,
                str(resultado.dispositivo_id),
                mac_address,
                resultado.accion_fertilizacion,
                parametros={
                    "dosis_ml": resultado.dosis_fertilizacion_ml,
                    "duracion_ms": int(
                        resultado.dosis_fertilizacion_ml
                        / caudal_fertilizante
                        * 1000
                    ),
                },
            )

        # Si hay riesgo alto, insertar alerta automáticamente
        if resultado.confianza > 0.85 and resultado.prediccion != "normal":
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
        print(f"[MQTT WORKER] {resultado.dispositivo_id} ({mac_address}) → {resultado.prediccion} → {resultado.accion_sugerida}")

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
