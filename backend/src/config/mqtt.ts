import mqtt from 'mqtt';
import dotenv from 'dotenv';

dotenv.config();

const MQTT_HOST = process.env.MQTT_HOST || 'localhost';
const mqttClient = mqtt.connect(`mqtt://${MQTT_HOST}:1883`);

mqttClient.on('connect', () => {
    console.log('📡 Backend conectado a MQTT para enviar comandos');
});

mqttClient.on('error', (err) => {
    console.error('⚠️ Error de conexión MQTT en el Backend:', err.message);
});

export default mqttClient;
