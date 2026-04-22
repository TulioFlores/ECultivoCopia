// src/server.ts
import express, { Request, Response } from 'express';
import db from '../src/config/db.js'; 
import cors from 'cors';
import sensorRoutes from './routes/sensor.routes.js';
import userRoutes from './routes/user.routes.js';
import dispositivosRoutes from './routes/dispositivo.routes.js';
import authRoutes from './routes/auth.routes.js';
import especieRoutes from './routes/especie.routes.js';
import aiRoutes from './routes/ai.routes.js';
import cookieParser from 'cookie-parser';

const app = express();
const port = process.env.PORT || 3000;

// Configuración de CORS para permitir cookies del frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001', // Ajustar al puerto de tu frontend
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());
app.use('/api/usuarios', userRoutes);
app.use('/api/sensores', sensorRoutes);
app.use('/api/dispositivos', dispositivosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/especies', especieRoutes);
app.use('/api/ai', aiRoutes);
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
  console.log(`Servidor corriendo en el puerto ${port}`);
});