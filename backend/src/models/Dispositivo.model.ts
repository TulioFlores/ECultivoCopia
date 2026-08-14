import db from '../config/db.js';

export class DispositivoModel {

  // Buscar un dispositivo específico asegurándonos que pertenezca al usuario
  static async obtenerDetallePorUsuario(id: string | number, usuario_id: string | number) {
    const query = `
      SELECT 
        d.id AS dispositivo_id,
        d.alias, 
        d.mac_address, 
        d.image_url, 
        d.ultima_conexion,
        TO_CHAR(d.fecha_vinculacion, 'Mon FMDD, YYYY') AS fecha_vinculacion,
        
        e.id AS especie_id,
        e.nombre_cientifico,
        (
          SELECT nc.nombre_comun 
          FROM nombres_comunes nc
          JOIN especie_nombres en ON nc.id = en.nombre_comun_id
          WHERE en.especie_id = e.id
          LIMIT 1
        ) AS nombre_comun,
        
        COALESCE(
          (
            SELECT 
              CASE 
                WHEN a.mensaje = 'Todos los parámetros están en rango óptimo.' THEN 'normal'
                WHEN a.mensaje LIKE 'Estado detectado: estres_hidrico%' THEN 'estres_hidrico'
                WHEN a.mensaje LIKE 'Estado detectado: exceso_humedad%' THEN 'exceso_humedad'
                WHEN a.mensaje LIKE 'Estado detectado: poca_luz%' THEN 'poca_luz'
                WHEN a.mensaje LIKE 'Estado detectado: alerta_ph%' THEN 'alerta_ph'
                WHEN a.mensaje LIKE 'Estado detectado: alerta_gas%' THEN 'alerta_gas'
                WHEN a.mensaje LIKE 'Estado detectado: sin_modelo%' THEN 'sin_modelo'
                ELSE 'normal'
              END
            FROM alertas a 
            WHERE a.dispositivo_id = d.id 
              AND (a.mensaje = 'Todos los parámetros están en rango óptimo.' OR a.mensaje LIKE 'Estado detectado: %')
            ORDER BY a.fecha_hora DESC 
            LIMIT 1
          ),
          'normal'
        ) AS ultima_prediccion
        
      FROM dispositivos d
      LEFT JOIN especies e ON d.especie_id = e.id
      WHERE d.id = $1 AND d.usuario_id = $2;
    `;

    const resultado = await db.query(query, [id, usuario_id]);
    return resultado.rows[0];
  }

  // Parámetros óptimos por especie del dispositivo (solo lectura; los datos vienen de seed.sql)
  static async obtenerParametrosOptimos(id: string | number, usuario_id: string | number) {
    const query = `
      SELECT
        d.id AS dispositivo_id,
        e.id AS especie_id,
        e.nombre_cientifico,
        (
          SELECT nc.nombre_comun
          FROM nombres_comunes nc
          JOIN especie_nombres en ON nc.id = en.nombre_comun_id
          WHERE en.especie_id = e.id
          LIMIT 1
        ) AS nombre_comun,
        cs.codigo,
        cs.nombre AS sensor_nombre,
        cs.unidad_medida,
        cs.magnitud,
        ep.valor_optimo
      FROM dispositivos d
      LEFT JOIN especies e ON d.especie_id = e.id
      LEFT JOIN especie_parametros ep ON ep.especie_id = e.id
      LEFT JOIN catalogo_sensores cs ON cs.id = ep.sensor_id
      WHERE d.id = $1 AND d.usuario_id = $2
      ORDER BY cs.codigo;
    `;
    const resultado = await db.query(query, [id, usuario_id]);
    return resultado.rows;
  }

  // Listar todos los dispositivos de un usuario
  // Devuelve la misma información de detalle (alias, especie, imagen, estado y última conexión)
  // para que el frontend NO tenga que hacer una petición por planta.
  static async listarPorUsuario(usuario_id: string | number) {
    const query = `
      SELECT 
        d.id,
        d.alias, 
        d.mac_address, 
        d.image_url, 
        d.ultima_conexion,
        d.estado_activo,
        TO_CHAR(d.fecha_vinculacion, 'Mon FMDD, YYYY') AS fecha_vinculacion,
        
        e.id AS especie_id,
        e.nombre_cientifico,
        (
          SELECT nc.nombre_comun 
          FROM nombres_comunes nc
          JOIN especie_nombres en ON nc.id = en.nombre_comun_id
          WHERE en.especie_id = e.id
          LIMIT 1
        ) AS nombre_comun,
        
        COALESCE(
          (
            SELECT 
              CASE 
                WHEN a.mensaje = 'Todos los parámetros están en rango óptimo.' THEN 'normal'
                WHEN a.mensaje LIKE 'Estado detectado: estres_hidrico%' THEN 'estres_hidrico'
                WHEN a.mensaje LIKE 'Estado detectado: exceso_humedad%' THEN 'exceso_humedad'
                WHEN a.mensaje LIKE 'Estado detectado: poca_luz%' THEN 'poca_luz'
                WHEN a.mensaje LIKE 'Estado detectado: alerta_ph%' THEN 'alerta_ph'
                WHEN a.mensaje LIKE 'Estado detectado: alerta_gas%' THEN 'alerta_gas'
                WHEN a.mensaje LIKE 'Estado detectado: sin_modelo%' THEN 'sin_modelo'
                ELSE 'normal'
              END
            FROM alertas a 
            WHERE a.dispositivo_id = d.id 
              AND (a.mensaje = 'Todos los parámetros están en rango óptimo.' OR a.mensaje LIKE 'Estado detectado: %')
            ORDER BY a.fecha_hora DESC 
            LIMIT 1
          ),
          'normal'
        ) AS ultima_prediccion
      FROM dispositivos d 
      LEFT JOIN especies e ON d.especie_id = e.id
      WHERE d.usuario_id = $1 AND d.estado_activo = TRUE;
    `;
    const resultado = await db.query(query, [usuario_id]);
    return resultado.rows;
  }

  // Crear un nuevo dispositivo
  static async crear(datos: { 
    mac_address: string; 
    alias: string; 
    usuario_id: string | number; 
    especie_id?: string | number; 
    image_url?: string 
  }) {
    const query = `
      INSERT INTO dispositivos (mac_address, alias, usuario_id, especie_id, image_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const valores = [
      datos.mac_address,
      datos.alias,
      datos.usuario_id,
      datos.especie_id || null,
      datos.image_url || null
    ];
    const resultado = await db.query(query, valores);
    return resultado.rows[0];
  }
  // Actualizar la imagen de un dispositivo
  static async actualizarImagen(id: string | number, usuario_id: string | number, image_url: string) {
    const query = `
      UPDATE dispositivos 
      SET image_url = $1 
      WHERE id = $2 AND usuario_id = $3 
      RETURNING *;
    `;
    const resultado = await db.query(query, [image_url, id, usuario_id]);
    return resultado.rows[0];
  }

  // Actualizar última conexión
  static async actualizarConexion(id: string | number) {
    const query = `UPDATE dispositivos SET ultima_conexion = NOW() WHERE id = $1;`;
    await db.query(query, [id]);
  }

  // Actualizar alias de un dispositivo
  static async actualizarAlias(id: string | number, usuario_id: string | number, nuevoAlias: string) {
    const query = `
      UPDATE dispositivos 
      SET alias = $1 
      WHERE id = $2 AND usuario_id = $3 
      RETURNING *;
    `;
    const resultado = await db.query(query, [nuevoAlias, id, usuario_id]);
    return resultado.rows[0];
  }

  // Buscar por MAC Address (incluyendo inactivos)
  static async buscarPorMac(mac_address: string) {
    const query = `SELECT * FROM dispositivos WHERE mac_address = $1;`;
    const resultado = await db.query(query, [mac_address]);
    return resultado.rows[0];
  }

  // Eliminar un dispositivo (Soft Delete)
  static async eliminar(id: string | number, usuario_id: string | number) {
    const query = `
      UPDATE dispositivos 
      SET estado_activo = FALSE 
      WHERE id = $1 AND usuario_id = $2 
      RETURNING *;
    `;
    const resultado = await db.query(query, [id, usuario_id]);
    return resultado.rows[0];
  }
}

