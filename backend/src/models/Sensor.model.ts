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
    
    // 1. Configuramos el tamaño de agrupación y el filtro de tiempo según el rango
    let bucket = '1 day';
    let filtroTiempo = '7 days';

    if (rango === '24h') {
      bucket = '1 hour';     // Para 24h, queremos un punto en la gráfica por cada hora
      filtroTiempo = '24 hours';
    } else if (rango === '30d') {
      bucket = '1 day';      // Para 30d, queremos un punto por día
      filtroTiempo = '30 days';
    }

    // 2. Construimos la consulta inyectando la configuración de tiempo
    const query = `
      SELECT 
        time_bucket('${bucket}', l.tiempo) AS etiqueta_tiempo,
        ROUND(AVG(l.valor)::numeric, 2) AS promedio
      FROM lecturas l
      JOIN dispositivos d ON l.dispositivo_id = d.id
      JOIN catalogo_sensores c ON l.sensor_id = c.id
      WHERE d.mac_address = $1 
        AND c.codigo = $2
        AND l.tiempo > NOW() - INTERVAL '${filtroTiempo}'
      GROUP BY etiqueta_tiempo
      ORDER BY etiqueta_tiempo ASC;
    `;

    const resultado = await db.query(query, [macAddress, codigoSensor]);
    return resultado.rows;
  }
}