import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import './config/env.js';
import cookieParser from 'cookie-parser';
import { validateRequestInput } from './middlewares/inputSecurity.middleware.js';
import { csrfProtection, issueCsrfToken } from './middlewares/csrf.middleware.js';
import { isDataEncryptionConfigured } from './utils/encryption.js';

import db from './config/db.js'; // Conexión a PostgreSQL

// Importación de rutas
import { UserModel } from './models/User.model.js';
import sensorRoutes from './routes/sensor.routes.js';
import userRoutes from './routes/user.routes.js';
import dispositivosRoutes from './routes/dispositivo.routes.js';
import authRoutes from './routes/auth.routes.js';
import especieRoutes from './routes/especie.routes.js';
import aiRoutes from './routes/ai.routes.js';
import medicionesRoutes from './routes/mediciones.routes.js';
import alertaRoutes from './routes/alerta.routes.js';
import modelRoutes from './routes/model.routes.js';
import { ubicacionesRouter } from './controllers/clima.controller.js';
import './config/mqtt.js'; // Activa el listener MQTT

import { createServer } from 'http';
import { initSocket } from './socket.js';

// Inicialización
const PORT = process.env.PORT || 3000;
const app = express();
const httpServer = createServer(app);

const getAllowedOrigins = () => {
    const configuredFrontendUrl = process.env.FRONTEND_URL?.trim();
    const frontendUrl = (process.env.NODE_ENV === 'production' && configuredFrontendUrl && /^(https?:\/\/)(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredFrontendUrl)
      ? 'https://ecultivo.xyz'
      : configuredFrontendUrl || (process.env.NODE_ENV === 'production' ? 'https://ecultivo.xyz' : 'http://localhost:3001')).replace(/\/$/, '');
    const origins = new Set([frontendUrl]);

    try {
        const url = new URL(frontendUrl);
        if (url.hostname.startsWith('www.')) {
            url.hostname = url.hostname.replace(/^www\./, '');
            origins.add(url.toString().replace(/\/$/, ''));
        } else if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
            url.hostname = `www.${url.hostname}`;
            origins.add(url.toString().replace(/\/$/, ''));
        }
    } catch {
        // Mantener solo FRONTEND_URL si no se puede parsear.
    }

    return Array.from(origins);
};

// Inicializar Socket.io
initSocket(httpServer);

// --- Migraciones Rápidas (Asegurar columnas) ---
const ensureColumns = async () => {
    try {
        await db.query(`
            ALTER TABLE dispositivos 
            ADD COLUMN IF NOT EXISTS ultima_conexion TIMESTAMPTZ;
        `);
        await db.query(`
            ALTER TABLE alertas 
            ADD COLUMN IF NOT EXISTS leido BOOLEAN DEFAULT FALSE;
        `);
        await db.query(`
            CREATE INDEX IF NOT EXISTS idx_dispositivos_usuario_id_id
            ON dispositivos (usuario_id, id);
        `);
        await db.query(`
            CREATE INDEX IF NOT EXISTS idx_alertas_dispositivo_fecha
            ON alertas (dispositivo_id, fecha_hora DESC);
        `);
        await db.query(`
            CREATE INDEX IF NOT EXISTS idx_alertas_dispositivo_leido
            ON alertas (dispositivo_id, leido);
        `);
        await db.query(`
            ALTER TABLE usuarios
            ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN DEFAULT FALSE;
        `);
        await db.query(`
            ALTER TABLE usuarios
            ADD COLUMN IF NOT EXISTS mfa_secret TEXT;
        `);
        if (isDataEncryptionConfigured()) {
            await UserModel.cifrarDatosPersonalesExistentes();
        }
        console.log('✅ Base de datos verificada (columnas: ultima_conexion, leido)');
    } catch (err) {
        console.error('⚠️ Error al verificar columnas:', err);
    }
};
ensureColumns();

// --- Middlewares Globales ---
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'none'"],
            baseUri: ["'none'"],
            frameAncestors: ["'none'"],
            formAction: ["'none'"]
        }
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    },
    referrerPolicy: {
        policy: 'no-referrer'
    },
    frameguard: {
        action: 'deny'
    }
}));
app.use((req, res, next) => {
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});
app.use(cors({
    origin: getAllowedOrigins(),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-ECultivo-Timestamp', 'X-ECultivo-Signature']
}));
app.use(express.json({
    limit: '10mb',
    verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = Buffer.from(buf);
    }
}));
app.use(cookieParser());
app.use(validateRequestInput);
app.get('/api/csrf-token', issueCsrfToken);
app.use(csrfProtection);

// --- Registro de Rutas ---
app.use('/api/usuarios', userRoutes);
app.use('/api/sensores', sensorRoutes);
app.use('/api/dispositivos', dispositivosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/especies', especieRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/mediciones', medicionesRoutes);
app.use('/api/notificaciones', alertaRoutes);
app.use('/api/model', modelRoutes);
app.use('/api/ubicaciones', ubicacionesRouter);

// --- Rutas de Prueba y Diagnóstico ---
app.get('/', (req: Request, res: Response) => {
    res.json({ mensaje: "API de Smart ECultivo funcionando 🚀" });
});

app.get('/test-db', async (req: Request, res: Response) => {
    try {
        const result = await db.query('SELECT NOW() AS hora_actual');
        res.json({
            mensaje: "¡Conexión a la BD exitosa!",
            datos: result.rows[0]
        });
    } catch (error: any) {
        console.error("DETALLE DEL ERROR DE BD:", error);
        res.status(500).json({ error: "Error conectando a la base de datos", detalle: error.message });
    }
});

// --- Manejo de Errores Críticos y Encendido ---

db.on('error', (err) => {
    console.error('⚠️ Error inesperado en el pool de PostgreSQL', err);
});

const server = httpServer.listen(PORT, () => {
    console.log(`🚀 Servidor Smart ECultivo corriendo en el puerto ${PORT}`);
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
