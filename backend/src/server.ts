import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mqtt from 'mqtt';
import db from '../src/config/db.js'; // Tu conexión original
import type { SensorData } from './types.js';

// Importación de rutas originales
import sensorRoutes from './routes/sensor.routes.js';
import userRoutes from './routes/user.routes.js';
import dispositivosRoutes from './routes/dispositivo.routes.js';
import authRoutes from './routes/auth.routes.js';
import especieRoutes from './routes/especie.routes.js';
import aiRoutes from './routes/ai.routes.js';
import cookieParser from 'cookie-parser';

const port = process.env.PORT || 3000;
const app = express();
// Configuración de CORS para permitir cookies del frontend
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3001', // Ajustar al puerto de tu frontend
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

dotenv.config();

// --- Configuración de MQTT (Escritura/Comandos) ---
const MQTT_HOST = process.env.MQTT_HOST || 'localhost';
const mqttClient = mqtt.connect(`mqtt://${MQTT_HOST}:1883`);

mqttClient.on('connect', () => {
    console.log('📡 Backend conectado a MQTT para enviar comandos');
});


// Usamos el puerto 3000 por defecto
const PORT = 3000;

// --- Middlewares ---
app.use(cors());

// --- Rutas Originales del Proyecto ---
app.use('/api/usuarios', userRoutes);
app.use('/api/sensores', sensorRoutes);
app.use('/api/dispositivos', dispositivosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/especies', especieRoutes);
app.use('/api/ai', aiRoutes);

// --- Rutas de Prueba y Diagnóstico ---
app.get('/', (req: Request, res: Response) => {
    res.json({ mensaje: "API de Smart ECultivo funcionando 🚀" });
});

//  2. Ruta de prueba para verificar la base de datos
app.get('/test-db', async (req: Request, res: Response) => {
    try {
        // Le pedimos a la BD que nos devuelva la hora actual del servidor
        const result = await db.query('SELECT NOW() AS hora_actual');
        res.json({
            mensaje: "¡Conexión a la BD exitosa!",
            datos: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error conectando a la base de datos" });
    }
});

app.listen(port, () => {
    console.log(`Servidor corriendo en el puerto ${port}`)
});

app.get('/test-db', async (req: Request, res: Response) => {
    try {
        const result = await db.query('SELECT NOW() AS hora_actual');
        res.json({ mensaje: "¡Conexión exitosa!", datos: result.rows[0] });
    } catch (error: any) {
        console.error("DETALLE DEL ERROR:", error);
        res.status(500).json({
            error: "Error de BD",
            codigo: error.code,
            detalle: error.message
        });
    }
});

app.post('/test', (req: Request, res: Response) => {
    console.log("📥 Prueba exitosa recibida:", req.body);
    res.send("La API funciona correctamente");
});

// --- NUEVA LÓGICA: Procesamiento de Mediciones MQTT/Bridge ---

// Ruta para activar la bomba de agua
app.post('/api/dispositivos/bomba', (req: Request, res: Response) => {
    const { estado, mac_address } = req.body;

    if (!mac_address) {
        return res.status(400).json({ error: "Falta mac_address del dispositivo" });
    }

    const topic = `cultivo/bomba/${mac_address}`;
    const mensaje = JSON.stringify({ bomba: estado });

    mqttClient.publish(topic, mensaje, (err) => {
        if (err) {
            console.error('Error al enviar comando MQTT:', err);
            return res.status(500).json({ error: "Error al enviar el comando a la bomba" });
        }
        console.log(`💧 Comando de bomba enviado: ${mensaje} al tópico ${topic}`);
        res.json({ message: `Comando ${estado} enviado a la bomba exitosamente` });
    });
});

// CORREGIDO: Inserción explícita de 'tiempo' para compatibilidad con TimescaleDB
app.post('/api/mediciones', async (req: Request, res: Response) => {
    const { mac_address, ...sensores } = req.body as SensorData;

    if (!mac_address) {
        return res.status(400).json({ error: "Falta mac_address" });
    }

    try {
        // 1. Buscar el UUID del dispositivo por su MAC
        const deviceRes = await db.query(
            'SELECT id FROM dispositivos WHERE mac_address = $1',
            [mac_address]
        );

        if (deviceRes.rows.length === 0) {
            console.error(`❌ MAC no registrada: ${mac_address}`);
            return res.status(404).json({ error: "Dispositivo no encontrado" });
        }

        const dispositivo_id = deviceRes.rows[0].id;

        // 2. Insertar cada sensor recibido en la tabla 'lecturas'
        for (const [key, valor] of Object.entries(sensores)) {
            // Evitar valores nulos, indefinidos o que no sean números
            if (valor === null || valor === undefined || isNaN(Number(valor))) continue;

            const codigoSensor = key.toUpperCase();

            // CONSULTA CORREGIDA: Se agrega la columna 'tiempo' con el valor NOW()
            const insertQuery = `
                INSERT INTO lecturas (tiempo, valor, dispositivo_id, sensor_id)
                VALUES (NOW(), $1, $2, (SELECT id FROM catalogo_sensores WHERE codigo = $3))
            `;

            try {
                const result = await db.query(insertQuery, [valor, dispositivo_id, codigoSensor]);

                // Log de depuración interna
                if (result.rowCount && result.rowCount > 0) {
                    console.log(`📍 DB -> Guardado: ${codigoSensor} (${valor}) para MAC: ${mac_address}`);
                }
            } catch (innerErr: any) {
                console.error(`⚠️ No se pudo guardar sensor ${codigoSensor}:`, innerErr.message);
            }
        }

        console.log(`✅ Mediciones procesadas con éxito para: ${mac_address}`);
        return res.status(201).json({ message: "Lecturas registradas correctamente" });

    } catch (err: any) {
        console.error("❌ Error interno en /api/mediciones:", err.message);
        return res.status(500).json({ error: "Error en el servidor al procesar datos" });
    }
});

// --- Manejo de Errores Críticos y Encendido ---

// Evita que la app crashee por errores de conexión a la DB
db.on('error', (err) => {
    console.error('⚠️ Error inesperado en el pool de PostgreSQL', err);
});

const server = app.listen(PORT, () => {
    console.log(`🚀 Servidor Smart ECultivo corriendo en: http://localhost:${PORT}`);
});

server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ El puerto ${PORT} está ocupado. Prueba matando el proceso o usando otro puerto.`);
    } else {
        console.error('❌ Error al iniciar el servidor:', err);
    }
});

process.on('uncaughtException', (err) => {
    console.error('💥 Error fatal no capturado:', err);
});