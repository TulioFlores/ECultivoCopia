// src/models/User.model.ts
import db from '../config/db.js';

export class UserModel {

  // 1. Buscar si el correo ya está registrado
  static async buscarPorCorreo(email: string) {
    const query = `SELECT * FROM usuarios WHERE email = $1;`;
    const resultado = await db.query(query, [email]);
    return resultado.rows[0];
  }

  // 2. Insertar el nuevo usuario con apellidos separados
  static async crearUsuario(
    nombre: string,
    apellidoPaterno: string,
    apellidoMaterno: string,
    email: string,
    passwordHashed: string
  ) {
    const query = `
      INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, password_hash)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, nombre, apellido_paterno, apellido_materno, email; 
    `;

    const resultado = await db.query(query, [
      nombre,
      apellidoPaterno,
      apellidoMaterno,
      email,
      passwordHashed
    ]);
    return resultado.rows[0];
  }

  static async crearUsuarioOAuth(
    nombre: string,
    apellidoPaterno: string,
    apellidoMaterno: string,
    email: string,
    passwordHashed: string
  ) {
    const query = `
      INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, email, password_hash)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, nombre, apellido_paterno, apellido_materno, email;
    `;

    const resultado = await db.query(query, [
      nombre,
      apellidoPaterno,
      apellidoMaterno,
      email,
      passwordHashed
    ]);
    return resultado.rows[0];
  }

  // 3. Buscar un usuario por ID
  static async buscarPorId(id: number) {
    const query = `SELECT id, nombre, apellido_paterno, apellido_materno, email FROM usuarios WHERE id = $1;`;
    const resultado = await db.query(query, [id]);
    return resultado.rows[0];
  }

  // 3b. Buscar un usuario por ID incluyendo password_hash
  static async buscarPorIdFull(id: number) {
    const query = `SELECT * FROM usuarios WHERE id = $1;`;
    const resultado = await db.query(query, [id]);
    return resultado.rows[0];
  }

  // 4. Actualizar datos del usuario
  static async actualizarUsuario(
    id: number,
    nombre: string,
    apellidoPaterno: string,
    apellidoMaterno: string,
    email: string
  ) {
    const query = `
      UPDATE usuarios 
      SET nombre = $2, apellido_paterno = $3, apellido_materno = $4, email = $5 
      WHERE id = $1
      RETURNING id, nombre, apellido_paterno, apellido_materno, email;
    `;
    const resultado = await db.query(query, [id, nombre, apellidoPaterno, apellidoMaterno, email]);
    return resultado.rows[0];
  }

  // 5. Actualizar contraseña del usuario
  static async actualizarPassword(id: number, passwordHashed: string) {
    const query = `
      UPDATE usuarios 
      SET password_hash = $2
      WHERE id = $1;
    `;
    await db.query(query, [id, passwordHashed]);
  }
}
