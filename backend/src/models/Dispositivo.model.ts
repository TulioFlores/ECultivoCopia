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
        
        e.id AS especie_id,
        e.nombre_cientifico,
        (
          SELECT nc.nombre_comun 
          FROM nombres_comunes nc
          JOIN especie_nombres en ON nc.id = en.nombre_comun_id
          WHERE en.especie_id = e.id
          LIMIT 1
        ) AS nombre_comun
        
      FROM dispositivos d
      LEFT JOIN especies e ON d.especie_id = e.id
      WHERE d.id = $1 AND d.usuario_id = $2;
    `;
    
    const resultado = await db.query(query, [id, usuario_id]);
    return resultado.rows[0]; 
  }

  // Listar todos los dispositivos de un usuario
  static async listarPorUsuario(usuario_id: string | number) {
    const query = `SELECT id, alias, mac_address FROM dispositivos WHERE usuario_id = $1;`;
    const resultado = await db.query(query, [usuario_id]);
    return resultado.rows;
  }
}
