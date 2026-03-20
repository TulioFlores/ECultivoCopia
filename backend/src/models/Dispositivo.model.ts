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
        TO_CHAR(d.fecha_vinculacion, 'Mon FMDD, YYYY') AS fecha_vinculacion,
        
        -- Aquí traemos los datos de la tabla especies
        e.id AS especie_id,
        e.nombre_comun,
        e.nombre_cientifico,
        e.temp_aire_opt_min,
        e.temp_aire_opt_max,
        e.hum_suelo_opt_min,
        e.hum_suelo_opt_max,
        e.luz_opt_min,
        e.luz_opt_max,
        e.ph_opt_min,
        e.ph_opt_max
        
      FROM dispositivos d
      LEFT JOIN especies e ON d.especie_id = e.id
      WHERE d.id = $1 AND d.usuario_id = $2;
    `;
    
    // ☝️ OJO: Validar el usuario_id en la consulta sigue siendo tu mejor escudo de seguridad.

    const resultado = await db.query(query, [id, usuario_id]);
    
    // Si la consulta encuentra el dispositivo, devolverá un objeto con la información combinada
    return resultado.rows[0]; 
  }
}