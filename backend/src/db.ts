import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';

// Forzamos la ruta absoluta al .env por si acaso


const db = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
});

// TEST DE CONEXIÓN INMEDIATO
db.connect((err, client, release) => {
  if (err) {
    return console.error('❌ ERROR CRÍTICO DE CONEXIÓN A DB:', err.message);
  }
  console.log('✅ Conexión a PostgreSQL establecida con éxito');
  release();
});

export default db;