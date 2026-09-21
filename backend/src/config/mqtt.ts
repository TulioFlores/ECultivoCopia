import { recibirSolicitudIA } from '../services/solicitudesBombas.js';
import mqtt from 'mqtt';
import './env.js';
import { procesarMediciones } from '../services/iot.service.js';
import { verifyMeasurementIntegrity } from '../utils/measurementIntegrity.js';

const MQTT_HOST = process.env.MQTT_HOST || 'localhost';
const mqttClient = mqtt.connect(`mqtt://${MQTT_HOST}:1883`);

mqttClient.on('connect', () => {
    console.log('📡 Backend conectado a MQTT');
    mqttClient.subscribe('cultivo/solicitudes/ia', { qos: 1 });
    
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
    if (topic === 'cultivo/solicitudes/ia') {
        try { await recibirSolicitudIA(message.toString()); }
        catch (error) { console.error('Solicitud IA no aplicada:', error instanceof Error ? error.message : error); }
        return;
    }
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
