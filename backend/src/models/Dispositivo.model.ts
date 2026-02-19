import db from '../config/db.js';

export class DispositivoModel {
  
  // Buscar un dispositivo específico asegurándonos que pertenezca al usuario
  static async obtenerDetallePorUsuario(idDispositivo: string | number, usuarioId: string | number) {
    const query = `
      SELECT 
        especie, 
        alias, 
        mac_address, 
        image_url, 
        TO_CHAR(fecha_vinculacion, 'Mon FMDD, YYYY') AS fecha_vinculacion
      FROM dispositivos 
      WHERE id = $1 AND usuario_id = $2;
    `;
    
    // ☝️ OJO: Validar el usuario_id en la consulta es una excelente práctica de seguridad
    // para evitar que un usuario vea el cultivo de otro adivinando el ID.

    const resultado = await db.query(query, [idDispositivo, usuarioId]);
    return resultado.rows[0]; // Retorna el objeto si existe, o undefined
  }
}