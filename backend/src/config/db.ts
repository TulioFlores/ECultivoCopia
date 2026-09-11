// src/config/db.ts
import fs from 'node:fs';
import path from 'node:path';
import { Pool, PoolConfig } from 'pg';
import './env.js';

type SslMode = 'disable' | 'require' | 'verify-ca' | 'verify-full';

// Normaliza PEM pasado en línea (p.ej. con \n escapados) a texto real.
const normalizePem = (value: string) => value.replace(/\\n/g, '\n').trim();

// Modo SSL para la conexión a la BD:
//   - disable     -> sin cifrado (predeterminado; solo red privada sin crédito por defecto)
//   - require     -> cifrado pero sin validar el certificado (protege contra sniffing, no MITM)
//   - verify-ca   -> cifra Y valida el certificado contra la CA (recomendado)
//   - verify-full -> igual que verify-ca + valida el hostname (máximo)
const sslMode = (process.env.DB_SSL_MODE || 'disable').toLowerCase() as SslMode;

const resolveSsl = (): PoolConfig['ssl'] => {
  if (sslMode === 'disable' || !sslMode) return false;

  const caPath = process.env.DB_SSL_CA_FILE;
  const caInline = process.env.DB_SSL_CA;

  const readCa = (): Buffer | undefined => {
    if (caPath) return fs.readFileSync(path.resolve(caPath));
    if (caInline) return Buffer.from(normalizePem(caInline), 'utf8');
    return undefined;
  };

  if (sslMode === 'require') {
    return { rejectUnauthorized: false };
  }

  if (sslMode === 'verify-ca' || sslMode === 'verify-full') {
    const ca = readCa();
    if (!ca) {
      throw new Error(
        `DB_SSL_MODE=${sslMode} requiere DB_SSL_CA (certificado PEM inline) o DB_SSL_CA_FILE (ruta al archivo)`
      );
    }
    return {
      rejectUnauthorized: true,
      ca,
      // verify-ca: validamos que el servidor presente un cert firmado por la CA,
      // pero sin exigir coincidencia de hostname (útil con certs autofirmados).
      ...(sslMode === 'verify-ca' ? { checkServerIdentity: () => undefined } : {}),
    };
  }

  throw new Error(`DB_SSL_MODE inválido: ${sslMode}`);
};

// Creamos el "Pool" de conexiones usando las variables de entorno
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT || 5432),
  ssl: resolveSsl(),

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