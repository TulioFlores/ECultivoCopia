import db from '../config/db.js';

export class EspecieModel {
  static async crearEspecie(datos: any) {
    const query = `
      INSERT INTO especies (
        nombre_cientifico, 
        nombre_comun, 
        temp_aire_opt_min, temp_aire_opt_max, 
        hum_suelo_opt_min, hum_suelo_opt_max, 
        luz_opt_min, luz_opt_max, 
        lluvia_opt_min, lluvia_opt_max, 
        ph_opt_min, ph_opt_max
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *;
    `;

    // Respetamos estrictamente los nombres de tu tabla
    const valores = [
      datos.nombre_cientifico,
      datos.nombre_comun,
      datos.temp_aire_opt_min,
      datos.temp_aire_opt_max,
      datos.hum_suelo_opt_min,
      datos.hum_suelo_opt_max,
      datos.luz_opt_min,
      datos.luz_opt_max,
      datos.lluvia_opt_min,
      datos.lluvia_opt_max,
      datos.ph_opt_min,
      datos.ph_opt_max
    ];

    const resultado = await db.query(query, valores);
    return resultado.rows[0]; // Retorna la especie recién creada (incluyendo su nuevo UUID)
  }
}