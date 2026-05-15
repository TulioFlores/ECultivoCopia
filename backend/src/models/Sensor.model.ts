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
    dispositivoId: string,
    columnaSensor: string,
    rango: '24h' | '7d' | '30d' = '7d',
    usuarioId: string
  ): Promise<any[]> {

    let bucket = '1 day';
    let filtroTiempo = '7 days';

    if (rango === '24h') {
      bucket = '1 hour';
      filtroTiempo = '24 hours';
    } else if (rango === '7d') {
      bucket = '7 hours';
      filtroTiempo = '7 days';
    } else if (rango === '30d') {
      bucket = '1 day';
      filtroTiempo = '30 days';
    }

    // Validamos que la columna sea una de las permitidas para evitar SQL Injection manual
    const columnasPermitidas = ['hum_tierra', 'temp_tierra', 'luz', 'lluvia', 'temp_aire', 'hum_aire', 'gas', 'ph', 'nitrogeno', 'fosforo', 'potasio', 'conductividad', 'salinidad'];
    if (!columnasPermitidas.includes(columnaSensor)) {
      throw new Error("Columna de sensor no válida");
    }

    const query = `
      SELECT 
        time_bucket('${bucket}', pm.tiempo) AS label,
        ROUND(AVG(pm.${columnaSensor})::numeric, 2)::float AS value
      FROM perfiles_medicion pm
      JOIN dispositivos d ON pm.dispositivo_id = d.id
      WHERE d.id = $1 AND d.usuario_id = $2
        AND pm.tiempo > NOW() - INTERVAL '${filtroTiempo}'
      GROUP BY 1
      ORDER BY 1 ASC;
    `;

    const resultado = await db.query(query, [dispositivoId, usuarioId]);
    return resultado.rows;
  }

  // ==========================================
  // ⚡ MÉTODO 3: Datos crudos para tiempo real (sin promedios)
  // ==========================================
  static async obtenerLecturasRecientes(dispositivoId: string, columnaSensor: string, limite: number = 20, usuarioId: string): Promise<any[]> {
    // Validamos columna
    const columnasPermitidas = ['hum_tierra', 'temp_tierra', 'luz', 'lluvia', 'temp_aire', 'hum_aire', 'gas', 'ph', 'nitrogeno', 'fosforo', 'potasio', 'conductividad', 'salinidad'];
    if (!columnasPermitidas.includes(columnaSensor)) {
      throw new Error("Columna de sensor no válida");
    }

    const query = `
      SELECT 
        pm.tiempo AS label,
        pm.${columnaSensor} AS value
      FROM perfiles_medicion pm
      JOIN dispositivos d ON pm.dispositivo_id = d.id
      WHERE d.id = $1 AND d.usuario_id = $3
      ORDER BY pm.tiempo DESC
      LIMIT $2;
    `;

    const resultado = await db.query(query, [dispositivoId, limite, usuarioId]);
    // Revertimos para que el tiempo fluya de izquierda a derecha en el gráfico
    return resultado.rows.reverse();
  }
}

