import db from '../config/db.js';
import { sendAlertPush } from '../services/push.service.js';

export type FiltroAlertas = 'todas' | 'criticos' | 'advertencias' | 'informacion' | 'no-leidas';

export interface ListarAlertasOptions {
  page: number;
  limit: number;
  days: number;
  filter: FiltroAlertas;
}

export class AlertaModel {
  static async listarPorUsuario(usuario_id: string, options: ListarAlertasOptions) {
    const offset = (options.page - 1) * options.limit;
    const params = [
      usuario_id,
      options.days,
      options.filter
    ];
    const baseQuery = `
      WITH base AS (
        SELECT
          a.id,
          a.fecha_hora,
          a.mensaje,
          a.severidad,
          a.leido,
          a.dispositivo_id,
          d.alias as dispositivo_alias,
          COALESCE(a.titulo,
            CASE
              WHEN a.mensaje LIKE '%IA Diagnostico%' OR a.mensaje LIKE '%IA DiagnÃ³stico%' THEN d.alias || ' | IA Diagnostico'
              WHEN a.mensaje LIKE '%IA Predictiva%' THEN d.alias || ' | IA Predictiva'
              WHEN a.mensaje LIKE '%IA Analitica%' OR a.mensaje LIKE '%IA AnalÃ­tica%' THEN d.alias || ' | IA Analitica'
              ELSE d.alias || ' | Notificacion'
            END
          ) as titulo,
          CASE
            WHEN a.mensaje LIKE '%IA %' OR a.titulo LIKE '%IA %' THEN 'ia'
            WHEN a.severidad = 'critica' THEN 'riego'
            ELSE 'sistema'
          END as tipo
        FROM alertas a
        JOIN dispositivos d ON a.dispositivo_id = d.id
        WHERE d.usuario_id = $1
          AND a.fecha_hora >= NOW() - ($2::int * INTERVAL '1 day')
      ),
      filtered AS (
        SELECT *
        FROM base
        WHERE
          $3 = 'todas'
          OR ($3 = 'criticos' AND severidad = 'critica')
          OR ($3 = 'advertencias' AND severidad = 'media')
          OR ($3 = 'informacion' AND severidad NOT IN ('critica', 'media'))
          OR ($3 = 'no-leidas' AND leido = FALSE)
      ),
    `;
    const dataQuery = `
      ${baseQuery}
      page_data AS (
        SELECT *
        FROM filtered
        ORDER BY fecha_hora DESC
        LIMIT $4 OFFSET $5
      )
      SELECT *
      FROM page_data
      ORDER BY fecha_hora DESC;
    `;
    const countQuery = `
      ${baseQuery}
      counts AS (
        SELECT
          (SELECT COUNT(*)::int FROM filtered) AS total_count,
          (SELECT COUNT(*)::int FROM base WHERE leido = FALSE) AS unread_count
      )
      SELECT total_count, unread_count
      FROM counts;
    `;

    const [dataResult, countResult] = await Promise.all([
      db.query(dataQuery, [
        ...params,
        options.limit,
        offset
      ]),
      db.query(countQuery, params)
    ]);

    const total = countResult.rows[0]?.total_count ?? 0;
    const unreadCount = countResult.rows[0]?.unread_count ?? 0;

    return {
      alertas: dataResult.rows,
      total,
      unreadCount,
      page: options.page,
      limit: options.limit,
      totalPages: Math.max(1, Math.ceil(total / options.limit))
    };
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
    void sendAlertPush(resultado.rows[0]);
    return resultado.rows[0];
  }
}
