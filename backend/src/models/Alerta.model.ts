import db from '../config/db.js';

export class AlertaModel {
  static async listarPorUsuario(usuario_id: string) {
    const query = `
      SELECT 
        a.id,
        a.fecha_hora,
        a.mensaje,
        a.severidad,
        a.leido,
        a.dispositivo_id,
        d.alias as dispositivo_alias,
        -- Priorizar el título guardado, si no existe usar el generador inteligente
        COALESCE(a.titulo, 
          CASE 
            WHEN a.mensaje LIKE '%IA Diagnóstico%' THEN d.alias || ' | IA Diagnóstico'
            WHEN a.mensaje LIKE '%IA Predictiva%' THEN d.alias || ' | IA Predictiva'
            WHEN a.mensaje LIKE '%IA Analítica%' THEN d.alias || ' | IA Analítica'
            ELSE d.alias || ' | Notificación'
          END
        ) as titulo,
        -- Tipo consistente
        CASE 
          WHEN a.mensaje LIKE '%IA %' OR a.titulo LIKE '%IA %' THEN 'ia'
          WHEN a.severidad = 'critica' THEN 'riego'
          ELSE 'sistema'
        END as tipo
      FROM alertas a
      JOIN dispositivos d ON a.dispositivo_id = d.id
      WHERE d.usuario_id = $1
      ORDER BY a.fecha_hora DESC;
    `;
    const resultado = await db.query(query, [usuario_id]);
    return resultado.rows;
  }

  static async marcarComoLeida(alerta_id: string, usuario_id: string) {
    const query = `
      UPDATE alertas a
      SET leido = TRUE
      FROM dispositivos d
      WHERE a.dispositivo_id = d.id 
        AND a.id = $1 
        AND d.usuario_id = $2
      RETURNING a.*;
    `;
    const resultado = await db.query(query, [alerta_id, usuario_id]);
    return resultado.rows[0];
  }

  static async marcarTodasComoLeidas(usuario_id: string) {
    const query = `
      UPDATE alertas a
      SET leido = TRUE
      FROM dispositivos d
      WHERE a.dispositivo_id = d.id 
        AND d.usuario_id = $1
      RETURNING a.id;
    `;
    const resultado = await db.query(query, [usuario_id]);
    return resultado.rows;
  }

  static async crear(datos: {
    mensaje: string;
    severidad: string;
    dispositivo_id: string;
    titulo?: string;
    sensor_codigo?: string;
    valor_lectura?: number;
    tiempo_lectura_ref?: Date;
  }) {
    const query = `
      INSERT INTO alertas (mensaje, severidad, dispositivo_id, titulo, sensor_codigo, valor_lectura, tiempo_lectura_ref)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    const valores = [
      datos.mensaje,
      datos.severidad,
      datos.dispositivo_id,
      datos.titulo || null,
      datos.sensor_codigo || null,
      datos.valor_lectura || null,
      datos.tiempo_lectura_ref || new Date()
    ];
    const resultado = await db.query(query, valores);
    return resultado.rows[0];
  }
}
