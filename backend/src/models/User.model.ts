// src/models/User.model.ts
import db from '../config/db.js';

export class UserModel {
  
  // 1. Buscar si el correo ya está registrado (Para evitar duplicados)
  static async buscarPorCorreo(email: string) {
    const query = `SELECT * FROM usuarios WHERE email = $1;`;
    const resultado = await db.query(query, [email]);
    return resultado.rows[0]; // Devuelve el usuario si existe, o undefined si no
  }

  // 2. Insertar el nuevo usuario de forma segura
  static async crearUsuario(nombre: string, email: string, passwordHashed: string) {
    const query = `
      INSERT INTO usuarios (nombre, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, nombre, email; 
    `;
    // ☝️ OJO: Usamos RETURNING para que PostgreSQL nos devuelva los datos del 
    // usuario recién creado, ¡pero SIN la contraseña!

    const resultado = await db.query(query, [nombre, email, passwordHashed]);
    return resultado.rows[0];
  }
}