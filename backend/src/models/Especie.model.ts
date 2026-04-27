import db from '../config/db.js';

export class EspecieModel {
  static async crearEspecie(datos: any) {
    const query = `
      INSERT INTO especies (nombre_cientifico) 
      VALUES ($1)
      RETURNING *;
    `;

    const valores = [
      datos.nombre_cientifico
    ];

    const resultado = await db.query(query, valores);
    return resultado.rows[0]; 
  }
}