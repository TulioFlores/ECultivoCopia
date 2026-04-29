import mqtt from 'mqtt';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

// --- CONFIGURACIÓN DINÁMICA ---
// Si corre en Docker, usará 'mosquitto'. Si corre en tu PC, usará 'localhost'.
const MQTT_HOST = process.env.MQTT_HOST || 'localhost';
const MQTT_URL = `mqtt://${MQTT_HOST}:1883`;

// Si corre en Docker, la API es 'http://api:3000'. Si no, 'http://localhost:3000'.
// Nota: Usamos 'api' porque es el nombre del servicio en tu docker-compose.
const API_URL = process.env.API_URL || 'http://localhost:3000/api/mediciones';

console.log(`🔄 Iniciando Bridge...`);
console.log(`📍 Buscando Broker en: ${MQTT_URL}`);
console.log(`📍 Enviando datos a: ${API_URL}`);

const client = mqtt.connect(MQTT_URL);

client.on('connect', () => {
    console.log('📡 Conectado al Broker MQTT Mosquitto');
    client.subscribe('cultivo/sensores', (err) => {
        if (!err) {
            console.log('✅ Suscrito al tópico: cultivo/sensores');
        } else {
            console.error('❌ Error al suscribirse:', err);
        }
    });
});

client.on('message', async (topic, message) => {
    try {
        const payload = JSON.parse(message.toString());
        console.log('📥 Mensaje recibido del sensor:', payload);

        // Enviamos los datos a la API
        const response = await axios.post(API_URL, payload);
        
        console.log('🚀 API respondió:', response.data.message || response.data);

    } catch (error: any) {
        console.error('❌ Error en el flujo de datos:');
        if (error.response) {
            // La API recibió el post pero devolvió un error (ej. 400 o 500)
            console.error(`Status: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
        } else {
            // Error de red (La API está caída o la URL es incorrecta)
            console.error('Causa:', error.message);
            console.log(`💡 Tip: Verifica que el servicio de la API en Docker se llame "api" y esté en el puerto 3000`);
        }
    }
});

// Manejo de errores de conexión MQTT
client.on('error', (err) => {
    console.error('⚠️ Error de conexión MQTT:', err.message);
});