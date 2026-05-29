// src/models/User.model.ts
import db from '../config/db.js';
import { decryptText, decryptUserPersonalData, encryptText, isEncryptedValue } from '../utils/encryption.js';

const decryptUserData = (user: any) => {
  const decryptedUser = decryptUserPersonalData(user);
  if (!decryptedUser) return decryptedUser;

  if (decryptedUser.mfa_secret === undefined) return decryptedUser;

  return {
    ...decryptedUser,
    mfa_secret: decryptText(decryptedUser.mfa_secret)
  };
};

export class UserModel {

  // 1. Buscar si el correo ya está registrado
  static async buscarPorCorreo(email: string) {
    const query = `SELECT * FROM usuarios WHERE email = $1;`;
    const resultado = await db.query(query, [email]);
    return decryptUserData(resultado.rows[0]);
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
      encryptText(nombre),
      encryptText(apellidoPaterno),
      encryptText(apellidoMaterno),
      email,
      passwordHashed
    ]);
    return decryptUserData(resultado.rows[0]);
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
      encryptText(nombre),
      encryptText(apellidoPaterno),
      encryptText(apellidoMaterno),
      email,
      passwordHashed
    ]);
    return decryptUserData(resultado.rows[0]);
  }

  // 3. Buscar un usuario por ID
  static async buscarPorId(id: number) {
    const query = `SELECT id, nombre, apellido_paterno, apellido_materno, email FROM usuarios WHERE id = $1;`;
    const resultado = await db.query(query, [id]);
    return decryptUserData(resultado.rows[0]);
  }

  // 3b. Buscar un usuario por ID incluyendo password_hash
  static async buscarPorIdFull(id: number) {
    const query = `SELECT * FROM usuarios WHERE id = $1;`;
    const resultado = await db.query(query, [id]);
    return decryptUserData(resultado.rows[0]);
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
    const resultado = await db.query(query, [
      id,
      encryptText(nombre),
      encryptText(apellidoPaterno),
      encryptText(apellidoMaterno),
      email
    ]);
    return decryptUserData(resultado.rows[0]);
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

  static async guardarMfaSecret(id: number, secret: string) {
    await db.query(
      `
      UPDATE usuarios
      SET mfa_secret = $2, mfa_enabled = FALSE
      WHERE id = $1;
      `,
      [id, encryptText(secret)]
    );
  }

  static async habilitarMfa(id: number) {
    await db.query(
      `
      UPDATE usuarios
      SET mfa_enabled = TRUE
      WHERE id = $1 AND mfa_secret IS NOT NULL;
      `,
      [id]
    );
  }

  static async deshabilitarMfa(id: number) {
    await db.query(
      `
      UPDATE usuarios
      SET mfa_enabled = FALSE, mfa_secret = NULL
      WHERE id = $1;
      `,
      [id]
    );
  }

  static async cifrarDatosPersonalesExistentes() {
    const resultado = await db.query(`
      SELECT id, nombre, apellido_paterno, apellido_materno
      FROM usuarios;
    `);

    for (const usuario of resultado.rows) {
      const nombreCifrado = isEncryptedValue(usuario.nombre) ? usuario.nombre : encryptText(usuario.nombre);
      const apellidoPaternoCifrado = isEncryptedValue(usuario.apellido_paterno)
        ? usuario.apellido_paterno
        : encryptText(usuario.apellido_paterno);
      const apellidoMaternoCifrado = isEncryptedValue(usuario.apellido_materno)
        ? usuario.apellido_materno
        : encryptText(usuario.apellido_materno);

      if (
        nombreCifrado === usuario.nombre &&
        apellidoPaternoCifrado === usuario.apellido_paterno &&
        apellidoMaternoCifrado === usuario.apellido_materno
      ) {
        continue;
      }

      await db.query(
        `
        UPDATE usuarios
        SET nombre = $2, apellido_paterno = $3, apellido_materno = $4
        WHERE id = $1;
        `,
        [usuario.id, nombreCifrado, apellidoPaternoCifrado, apellidoMaternoCifrado]
      );
    }
  }
}
