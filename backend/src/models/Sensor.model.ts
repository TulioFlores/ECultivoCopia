// src/models/Sensor.model.ts
import db from '../config/db.js';

export class SensorModel {

  // ==========================================
  // 📊 MÉTODO 1: Obtener las últimas lecturas (Wide Format)
  // ==========================================
  static async obtenerUltimasPorDispositivo(dispositivoId: string, usuarioId: string) {
    const query = `
      SELECT 
        pm.tiempo,
        pm.hum_tierra,
        pm.temp_tierra,
        pm.luz,
        pm.lluvia,
        pm.temp_aire,
        pm.hum_aire,
        pm.gas,
        pm.ph,
        pm.nitrogeno,
        pm.fosforo,
        pm.potasio,
        pm.conductividad,
        pm.salinidad,
        d.mac_address
      FROM perfiles_medicion pm
      JOIN dispositivos d ON pm.dispositivo_id = d.id
      WHERE d.id = $1 
        AND d.usuario_id = $2
      ORDER BY pm.tiempo DESC
      LIMIT 1;
    `;

    const resultado = await db.query(query, [dispositivoId, usuarioId]);
    return resultado.rows[0];
  }

  // ==========================================
  // 📈 MÉTODO 2: Gráficas dinámicas usando el vector de perfiles
  // ==========================================
  static async obtenerPromediosParaGrafica(
    macAddress: string,
    columnaSensor: string,
    rango: '24h' | '7d' | '30d' = '7d'
  ): Promise<any[]> {

    let bucket = '1 day';
    let filtroTiempo = '7 days';
    let formatoLabel = 'DD/MM';

    if (rango === '24h') {
      bucket = '1 hour';
      filtroTiempo = '24 hours';
      formatoLabel = 'HH24:MI';
    } else if (rango === '30d') {
      bucket = '1 day';
      filtroTiempo = '30 days';
      formatoLabel = 'DD/MM';
    }

    // Validamos que la columna sea una de las permitidas para evitar SQL Injection manual
    const columnasPermitidas = ['hum_tierra', 'temp_tierra', 'luz', 'lluvia', 'temp_aire', 'hum_aire', 'gas', 'ph', 'nitrogeno', 'fosforo', 'potasio', 'conductividad', 'salinidad'];
    if (!columnasPermitidas.includes(columnaSensor)) {
      throw new Error("Columna de sensor no válida");
    }

    const query = `
      SELECT 
        TO_CHAR(time_bucket('${bucket}', pm.tiempo), '${formatoLabel}') AS label,
        ROUND(AVG(pm.${columnaSensor})::numeric, 2)::float AS value
      FROM perfiles_medicion pm
      JOIN dispositivos d ON pm.dispositivo_id = d.id
      WHERE d.mac_address = $1 
        AND pm.tiempo > NOW() - INTERVAL '${filtroTiempo}'
      GROUP BY time_bucket('${bucket}', pm.tiempo)
      ORDER BY time_bucket('${bucket}', pm.tiempo) ASC;
    `;

    const resultado = await db.query(query, [macAddress]);
    return resultado.rows;
  }

  // ==========================================
  // ⚡ MÉTODO 3: Datos crudos para tiempo real (sin promedios)
  // ==========================================
  static async obtenerLecturasRecientes(macAddress: string, columnaSensor: string, limite: number = 20): Promise<any[]> {
    // Validamos columna
    const columnasPermitidas = ['hum_tierra', 'temp_tierra', 'luz', 'lluvia', 'temp_aire', 'hum_aire', 'gas', 'ph', 'nitrogeno', 'fosforo', 'potasio', 'conductividad', 'salinidad'];
    if (!columnasPermitidas.includes(columnaSensor)) {
      throw new Error("Columna de sensor no válida");
    }

    const query = `
      SELECT 
        TO_CHAR(pm.tiempo, 'HH24:MI:SS') AS label,
        pm.${columnaSensor} AS value
      FROM perfiles_medicion pm
      JOIN dispositivos d ON pm.dispositivo_id = d.id
      WHERE d.mac_address = $1 
      ORDER BY pm.tiempo DESC
      LIMIT $2;
    `;

    const resultado = await db.query(query, [macAddress, limite]);
    // Revertimos para que el tiempo fluya de izquierda a derecha en el gráfico
    return resultado.rows.reverse();
  }
}

