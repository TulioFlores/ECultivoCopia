import mqtt from 'mqtt';
import dotenv from 'dotenv';
import { procesarMediciones } from '../services/iot.service.js';
import { verifyMeasurementIntegrity } from '../utils/measurementIntegrity.js';

dotenv.config();

const MQTT_HOST = process.env.MQTT_HOST || 'localhost';
const mqttClient = mqtt.connect(`mqtt://${MQTT_HOST}:1883`);

mqttClient.on('connect', () => {
    console.log('📡 Backend conectado a MQTT');
    
    // Suscribirse a tópicos de sensores
    mqttClient.subscribe('cultivo/sensores', (err) => {
        if (!err) {
            console.log('✅ Suscrito al tópico: cultivo/sensores');
        } else {
            console.error('❌ Error al suscribirse a sensores:', err);
        }
    });
});

mqttClient.on('message', async (topic, message) => {
    if (topic === 'cultivo/sensores') {
        try {
            const rawPayload = message.toString();
            const payload = JSON.parse(rawPayload);
            const integrity = verifyMeasurementIntegrity(rawPayload, payload);
            if (!integrity.valid) {
                throw new Error(integrity.reason || 'Integridad de medicion invalida');
            }
            console.log('📥 Mensaje MQTT recibido:', payload);
            await procesarMediciones(payload);
        } catch (error: any) {
            console.error('❌ Error procesando mensaje MQTT:', error.message);
        }
    }
});

mqttClient.on('error', (err) => {
    console.error('⚠️ Error de conexión MQTT en el Backend:', err.message);
});

export default mqttClient;
