// src/config/db.ts
import { Pool } from 'pg';
import dotenv from 'dotenv';

// Cargamos las variables del archivo .env
dotenv.config();

// Creamos el "Pool" de conexiones usando las variables de entorno
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
  
  // Configuraciones extra recomendadas para producción
  max: 20, // Máximo de clientes (ventanillas) abiertas al mismo tiempo
  idleTimeoutMillis: 30000, // Cierra la conexión si no se usa en 30 segundos
  connectionTimeoutMillis: 2000, // Tiempo máximo esperando para conectarse
});

// Listener: Nos avisa en la consola si la conexión fue exitosa
pool.on('connect', () => {
  console.log('📦 Conectado exitosamente a TimescaleDB');
});

// Listener: Atrapa errores inesperados si la base de datos se cae
pool.on('error', (err) => {
  console.error('❌ Error inesperado en la base de datos:', err);
  process.exit(-1);
});

export default pool;