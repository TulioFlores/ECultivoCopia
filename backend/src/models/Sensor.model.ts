// src/models/Sensor.model.ts
import db from '../config/db.js'; // Recuerda el .js al final

// 1. Definimos las interfaces (La magia de TypeScript)
export interface Lectura {
  tiempo: Date;
  valor: number;
  sensor: string;
  unidad: string;
}

export interface PromedioDiario {
  dia: Date;
  promedio: number;
}

export class SensorModel {
  
  // ==========================================
  // 📊 MÉTODO 1: Obtener las últimas lecturas en crudo
  // Ideal para mostrar el "Estado Actual" en la App
  // ==========================================
  static async obtenerUltimasLecturas(macAddress: string, limite: number = 10): Promise<Lectura[]> {
    // Usamos $1 y $2 para evitar inyecciones SQL (Seguridad nivel Pro)
    const query = `
      SELECT 
        l.tiempo, 
        l.valor, 
        c.nombre AS sensor, 
        c.unidad_medida AS unidad
      FROM lecturas l
      JOIN dispositivos d ON l.dispositivo_id = d.id
      JOIN catalogo_sensores c ON l.sensor_id = c.id
      WHERE d.mac_address = $1
      ORDER BY l.tiempo DESC
      LIMIT $2;
    `;

    const resultado = await db.query(query, [macAddress, limite]);
    return resultado.rows;
  }

  // ==========================================
  // 📈 MÉTODO 2: Gráficas dinámicas (24h, 7d, 30d)
  // ==========================================
static async obtenerPromediosParaGrafica(
    macAddress: string, 
    codigoSensor: string, 
    rango: '24h' | '7d' | '30d' = '7d'
  ): Promise<any[]> {
    
    // 1. Configuramos el tamaño de agrupación, el filtro de tiempo y el formato de la etiqueta
    let bucket = '1 day';
    let filtroTiempo = '7 days';
    let formatoLabel = 'DD/MM'; // Formato por defecto para 7 y 30 días (ej. "18/02")

    if (rango === '24h') {
      bucket = '1 hour';     
      filtroTiempo = '24 hours';
      formatoLabel = 'HH24:MI'; // Para 24h, mostramos solo la hora (ej. "14:00")
    } else if (rango === '30d') {
      bucket = '1 day';      
      filtroTiempo = '30 days';
      formatoLabel = 'DD/MM';   // Para 30d, mostramos día y mes (ej. "18/02")
    }

    // 2. Construimos la consulta inyectando la configuración
    const query = `
      SELECT 
        -- Transformamos el bucket de tiempo en texto con el formato deseado
        TO_CHAR(time_bucket('${bucket}', l.tiempo), '${formatoLabel}') AS label,
        
        -- Calculamos el promedio, lo redondeamos a 2 decimales y lo forzamos a ser FLOAT (Número)
        ROUND(AVG(l.valor)::numeric, 2)::float AS value
      FROM lecturas l
      JOIN dispositivos d ON l.dispositivo_id = d.id
      JOIN catalogo_sensores c ON l.sensor_id = c.id
      WHERE d.mac_address = $1 
        AND c.codigo = $2
        AND l.tiempo > NOW() - INTERVAL '${filtroTiempo}'
      
      -- OJO: Agrupamos y ordenamos usando el valor real del tiempo (no el texto) 
      -- para asegurar que la gráfica conserve un orden cronológico perfecto.
      GROUP BY time_bucket('${bucket}', l.tiempo)
      ORDER BY time_bucket('${bucket}', l.tiempo) ASC;
    `;

    const resultado = await db.query(query, [macAddress, codigoSensor]);
    
    // Devolvemos los datos ya masticados y listos para Gifted Charts
    return resultado.rows; 
  }
}