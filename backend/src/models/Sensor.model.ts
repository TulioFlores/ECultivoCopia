// src/models/Sensor.model.ts
import db from '../config/db.js';

// Columnas válidas de la hipertabla perfiles_medicion (lista blanca anti SQL Injection)
const COLUMNAS_SENSORES = [
  'temp_aire', 'hum_aire', 'hum_tierra', 'temp_tierra', 'luz', 'lluvia',
  'gas', 'ph', 'nitrogeno', 'fosforo', 'potasio', 'conductividad', 'salinidad'
] as const;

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
    if (!COLUMNAS_SENSORES.includes(columnaSensor as (typeof COLUMNAS_SENSORES)[number])) {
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
    if (!COLUMNAS_SENSORES.includes(columnaSensor as (typeof COLUMNAS_SENSORES)[number])) {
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

  // ==========================================
  // 📊 MÉTODO 4: Todos los sensores en UNA sola consulta
  // ==========================================
  static async obtenerDatosGraficasTodas(
    dispositivoId: string,
    rango: 'realtime' | '24h' | '7d' | '30d' = '7d',
    usuarioId: string
  ): Promise<any[]> {

    const selectColumnas = COLUMNAS_SENSORES.map((c) => `pm.${c}`).join(',\n        ');
    const selectPromedios = COLUMNAS_SENSORES
      .map((c) => `ROUND(AVG(pm.${c})::numeric, 2)::float AS ${c}`)
      .join(',\n        ');

    // Tiempo Real: últimos 20 registros crudos (sin promedios)
    if (rango === 'realtime') {
      const query = `
        SELECT 
          pm.tiempo AS label,
          ${selectColumnas}
        FROM perfiles_medicion pm
        JOIN dispositivos d ON pm.dispositivo_id = d.id
        WHERE d.id = $1 AND d.usuario_id = $2
        ORDER BY pm.tiempo DESC
        LIMIT 20;
      `;
      const resultado = await db.query(query, [dispositivoId, usuarioId]);
      // Revertimos para que el tiempo fluya de izquierda a derecha en el gráfico
      return resultado.rows.reverse();
    }

    // Rango histórico: promedios agrupados por bucket temporal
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

    const query = `
      SELECT 
        time_bucket('${bucket}', pm.tiempo) AS label,
        ${selectPromedios}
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
  // 📊 MÉTODO 5: Comparar periodo actual vs anterior (todos los sensores)
  // ==========================================
  static async compararPeriodo(
    dispositivoId: string,
    rango: '24h' | '7d' | '30d',
    usuarioId: string
  ): Promise<Record<string, { actual: any[]; anterior: any[] }>> {

    let bucket = '1 day';
    let intervaloActual = '7 days';
    let intervaloAnterior = '14 days';
    let filtroAnterior = '7 days';

    if (rango === '24h') {
      bucket = '1 hour';
      intervaloActual = '24 hours';
      intervaloAnterior = '48 hours';
      filtroAnterior = '24 hours';
    } else if (rango === '7d') {
      bucket = '1 day';
      intervaloActual = '7 days';
      intervaloAnterior = '14 days';
      filtroAnterior = '7 days';
    } else if (rango === '30d') {
      bucket = '1 day';
      intervaloActual = '30 days';
      intervaloAnterior = '60 days';
      filtroAnterior = '30 days';
    }

    const selectPromedios = COLUMNAS_SENSORES
      .map((c) => `ROUND(AVG(pm.${c})::numeric, 2)::float AS ${c}`)
      .join(',\n        ');

    const query = `
      WITH datos_actuales AS (
        SELECT 
          time_bucket('${bucket}', pm.tiempo) AS label,
          ${selectPromedios}
        FROM perfiles_medicion pm
        JOIN dispositivos d ON pm.dispositivo_id = d.id
        WHERE d.id = $1 AND d.usuario_id = $2
          AND pm.tiempo > NOW() - INTERVAL '${intervaloActual}'
        GROUP BY 1
        ORDER BY 1 ASC
      ),
      datos_anteriores AS (
        SELECT 
          time_bucket('${bucket}', pm.tiempo) AS label,
          ${selectPromedios}
        FROM perfiles_medicion pm
        JOIN dispositivos d ON pm.dispositivo_id = d.id
        WHERE d.id = $1 AND d.usuario_id = $2
          AND pm.tiempo > NOW() - INTERVAL '${intervaloAnterior}'
          AND pm.tiempo <= NOW() - INTERVAL '${filtroAnterior}'
        GROUP BY 1
        ORDER BY 1 ASC
      )
      SELECT 
        'actual' AS periodo,
        (SELECT json_agg(json_build_object('label', label, ${COLUMNAS_SENSORES.map(c => `'${c}', ${c}`).join(', ')})) FROM datos_actuales) AS datos
      UNION ALL
      SELECT 
        'anterior' AS periodo,
        (SELECT json_agg(json_build_object('label', label, ${COLUMNAS_SENSORES.map(c => `'${c}', ${c}`).join(', ')})) FROM datos_anteriores) AS datos;
    `;

    const resultado = await db.query(query, [dispositivoId, usuarioId]);

    const actualRaw = resultado.rows.find((r: any) => r.periodo === 'actual')?.datos || [];
    const anteriorRaw = resultado.rows.find((r: any) => r.periodo === 'anterior')?.datos || [];

    const formatear = (rows: any[]) => {
      return rows.map((d: any) => {
        const fecha = new Date(d.label);
        let labelFormateada = "";
        if (rango === '24h') {
          labelFormateada = fecha.toLocaleTimeString('es-MX', {
            hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City'
          });
        } else {
          labelFormateada = fecha.toLocaleDateString('es-MX', {
            day: '2-digit', month: '2-digit', timeZone: 'America/Mexico_City'
          });
        }
        return { ...d, label: labelFormateada };
      });
    };

    const actual = formatear(actualRaw);
    const anterior = formatear(anteriorRaw);

    const sensores: Record<string, { actual: any[]; anterior: any[] }> = {};
    for (const columna of COLUMNAS_SENSORES) {
      sensores[columna] = {
        actual: actual
          .filter((d: any) => d[columna] !== null && d[columna] !== undefined)
          .map((d: any) => ({ value: d[columna], label: d.label })),
        anterior: anterior
          .filter((d: any) => d[columna] !== null && d[columna] !== undefined)
          .map((d: any) => ({ value: d[columna], label: d.label })),
      };
    }

    return sensores;
  }
}

