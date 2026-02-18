// src/server.ts
import express, { Request, Response } from 'express';
import db from '../src/config/db.js'; // 👈 1. Importamos nuestra conexión

const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req: Request, res: Response) => {
  res.json({ mensaje: "API de Smart ECultivo funcionando 🚀" });
});

// 👇 2. Ruta de prueba para verificar la base de datos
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