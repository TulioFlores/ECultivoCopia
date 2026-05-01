import db from '../config/db.js';

export class EspecieModel {
  /**
   * Crea una especie y la vincula con su nombre común
   */
  static async crearEspecie(datos: { nombre_comun: string; nombre_cientifico: string }) {
    // 1. Insertar o buscar la especie por nombre científico
    const queryEspecie = `
      INSERT INTO especies (nombre_cientifico) 
      VALUES ($1)
      ON CONFLICT (nombre_cientifico) DO UPDATE SET nombre_cientifico = EXCLUDED.nombre_cientifico
      RETURNING *;
    `;
    const resEspecie = await db.query(queryEspecie, [datos.nombre_cientifico]);
    const especie = resEspecie.rows[0];

    // 2. Insertar o buscar el nombre común
    const queryNombreComun = `
      INSERT INTO nombres_comunes (nombre_comun)
      VALUES ($1)
      ON CONFLICT DO NOTHING
      RETURNING *;
    `;
    let resNombre = await db.query(queryNombreComun, [datos.nombre_comun]);
    let nombreComun = resNombre.rows[0];

    if (!nombreComun) {
        const resLookup = await db.query('SELECT * FROM nombres_comunes WHERE nombre_comun = $1', [datos.nombre_comun]);
        nombreComun = resLookup.rows[0];
    }

    // 3. Vincular en la tabla pivote
    if (especie && nombreComun) {
        await db.query(
            'INSERT INTO especie_nombres (especie_id, nombre_comun_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [especie.id, nombreComun.id]
        );
    }

    return { ...especie, nombre_comun: datos.nombre_comun };
  }

  /**
   * Busca una especie por nombre común o científico haciendo JOIN
   */
  static async obtenerPorNombre(nombre: string) {
    const query = `
      SELECT e.id, e.nombre_cientifico, nc.nombre_comun
      FROM especies e
      LEFT JOIN especie_nombres en ON e.id = en.especie_id
      LEFT JOIN nombres_comunes nc ON en.nombre_comun_id = nc.id
      WHERE nc.nombre_comun = $1 OR e.nombre_cientifico = $1
      LIMIT 1;
    `;
    const resultado = await db.query(query, [nombre]);
    return resultado.rows[0];
  }

  /**
   * Sugiere especies para el Autocomplete
   */
  static async sugerirEspecies(termino: string) {
    const query = `
      SELECT DISTINCT e.id, e.nombre_cientifico, nc.nombre_comun
      FROM especies e
      LEFT JOIN especie_nombres en ON e.id = en.especie_id
      LEFT JOIN nombres_comunes nc ON en.nombre_comun_id = nc.id
      WHERE nc.nombre_comun ILIKE $1 OR e.nombre_cientifico ILIKE $1
      LIMIT 5;
    `;
    const resultado = await db.query(query, [`%${termino}%`]);
    return resultado.rows;
  }
}
