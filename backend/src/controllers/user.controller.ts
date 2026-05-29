// src/controllers/user.controller.ts
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { UserModel } from '../models/User.model.js';
import { sendWelcomeEmail } from '../services/mailer.service.js';
import { buildTotpUri, generateTotpSecret, verifyTotpCode } from '../utils/totp.js';

const isValidPassword = (password: string): boolean => {
  if (password.length < 10) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  if (!/[^A-Za-z0-9]/.test(password)) return false;
  if (/(.)\1{3,}/.test(password)) return false;
  return true;
};

const isValidName = (name: string): boolean => {
  // Permite letras (incluyendo acentos y ñ) y espacios. Bloquea números, símbolos y emojis.
  const regex = /^[a-zA-ZÀ-ÿ\s]+$/;
  return regex.test(name);
};

export const registrarUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      nombre,
      apellido_paterno,
      apellido_materno,
      email,
      password_hash
    } = req.body;

    if (!nombre || !email || !password_hash) {
      res.status(400).json({ success: false, mensaje: 'El nombre, correo y contraseña son obligatorios' });
      return;
    }

    // Validación de nombres y apellidos
    if (!isValidName(nombre)) {
      res.status(400).json({ success: false, mensaje: 'El nombre solo puede contener letras y espacios.' });
      return;
    }
    if (apellido_paterno && !isValidName(apellido_paterno)) {
      res.status(400).json({ success: false, mensaje: 'El apellido paterno solo puede contener letras y espacios.' });
      return;
    }
    if (apellido_materno && !isValidName(apellido_materno)) {
      res.status(400).json({ success: false, mensaje: 'El apellido materno solo puede contener letras y espacios.' });
      return;
    }

    if (!isValidPassword(password_hash)) {
      res.status(400).json({
        success: false,
        mensaje: 'La contraseña no cumple con los requisitos mínimos de seguridad.'
      });
      return;
    }

    const usuarioExistente = await UserModel.buscarPorCorreo(email);
    if (usuarioExistente) {
      // Prevención de enumeración: Respondemos igual que si se hubiera creado
      // En una implementación ideal, enviaríamos un correo al usuario avisando que intentaron registrarse de nuevo
      res.status(200).json({ 
        success: true, 
        mensaje: 'Hemos procesado tu solicitud. Si el correo es válido, recibirás un mensaje con los siguientes pasos.' 
      });
      return;
    }

    const saltRounds = 10;
    const passwordHashed = await bcrypt.hash(password_hash, saltRounds);

    const nuevoUsuario = await UserModel.crearUsuario(
      nombre,
      apellido_paterno,
      apellido_materno,
      email,
      passwordHashed
    );

    // Enviar correo de bienvenida (sin bloquear la respuesta)
    sendWelcomeEmail(email, nombre).catch(err => console.error('Error enviando mail de bienvenida:', err));

    res.status(200).json({ 
      success: true, 
      mensaje: 'Hemos procesado tu solicitud. Si el correo es válido, recibirás un mensaje con los siguientes pasos.' 
    });
  } catch (error) {
    console.error('❌ Error registrando usuario:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const actualizarPerfil = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    const { nombre, apellido_paterno, apellido_materno, email, password } = req.body;

    if (!nombre || !email || !password) {
      res.status(400).json({ success: false, mensaje: 'El nombre, correo y contraseña son obligatorios' });
      return;
    }

    // Verificar contraseña actual
    const usuarioFull = await UserModel.buscarPorIdFull(userId);
    if (!usuarioFull) {
      res.status(404).json({ success: false, mensaje: 'Usuario no encontrado' });
      return;
    }

    const passwordMatch = await bcrypt.compare(password, usuarioFull.password_hash);
    if (!passwordMatch) {
      res.status(401).json({ success: false, mensaje: 'La contraseña es incorrecta' });
      return;
    }

    // Validación de nombres y apellidos
    if (!isValidName(nombre)) {
      res.status(400).json({ success: false, mensaje: 'El nombre solo puede contener letras y espacios.' });
      return;
    }
    if (apellido_paterno && !isValidName(apellido_paterno)) {
      res.status(400).json({ success: false, mensaje: 'El apellido paterno solo puede contener letras y espacios.' });
      return;
    }
    if (apellido_materno && !isValidName(apellido_materno)) {
      res.status(400).json({ success: false, mensaje: 'El apellido materno solo puede contener letras y espacios.' });
      return;
    }

    const usuarioActualizado = await UserModel.actualizarUsuario(
      userId,
      nombre,
      apellido_paterno,
      apellido_materno,
      email
    );

    res.status(200).json({ success: true, mensaje: 'Perfil actualizado exitosamente', datos: usuarioActualizado });
  } catch (error) {
    console.error('❌ Error actualizando perfil:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const obtenerPerfil = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    const usuario = await UserModel.buscarPorId(userId);
    if (!usuario) {
      res.status(404).json({ success: false, mensaje: 'Usuario no encontrado' });
      return;
    }

    res.status(200).json({ success: true, datos: usuario });
  } catch (error) {
    console.error('❌ Error obteniendo perfil:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const actualizarPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    const { password_actual, password_nuevo } = req.body;

    if (!password_actual || !password_nuevo) {
      res.status(400).json({ success: false, mensaje: 'Ambas contraseñas son obligatorias' });
      return;
    }

    // 1. Obtener usuario con su hash actual
    const usuario = await UserModel.buscarPorIdFull(userId);
    if (!usuario) {
      res.status(404).json({ success: false, mensaje: 'Usuario no encontrado' });
      return;
    }

    // 2. Verificar password actual
    const passwordValido = await bcrypt.compare(password_actual, usuario.password_hash);
    if (!passwordValido) {
      res.status(400).json({ success: false, mensaje: 'La contraseña actual es incorrecta' });
      return;
    }

    // 3. Validar seguridad del nuevo password
    if (!isValidPassword(password_nuevo)) {
      res.status(400).json({
        success: false,
        mensaje: 'La nueva contraseña no cumple con los requisitos de seguridad'
      });
      return;
    }

    // 4. Hashear y actualizar
    const saltRounds = 10;
    const passwordHashed = await bcrypt.hash(password_nuevo, saltRounds);
    await UserModel.actualizarPassword(userId, passwordHashed);

    res.status(200).json({ success: true, mensaje: 'Contraseña actualizada exitosamente' });
  } catch (error) {
    console.error('❌ Error actualizando contraseña:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const obtenerEstadoMfa = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    const usuario = await UserModel.buscarPorIdFull(userId);
    if (!usuario) {
      res.status(404).json({ success: false, mensaje: 'Usuario no encontrado' });
      return;
    }

    res.status(200).json({ success: true, enabled: Boolean(usuario.mfa_enabled) });
  } catch (error) {
    console.error('Error obteniendo estado MFA:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const configurarMfa = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    const usuario = await UserModel.buscarPorIdFull(userId);
    if (!usuario) {
      res.status(404).json({ success: false, mensaje: 'Usuario no encontrado' });
      return;
    }

    const secret = generateTotpSecret();
    await UserModel.guardarMfaSecret(userId, secret);

    res.status(200).json({
      success: true,
      secret,
      otpauthUrl: buildTotpUri({
        issuer: 'ECultivo',
        accountName: usuario.email,
        secret
      })
    });
  } catch (error) {
    console.error('Error configurando MFA:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const verificarMfa = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    const { code } = req.body;

    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    const usuario = await UserModel.buscarPorIdFull(userId);
    if (!usuario?.mfa_secret) {
      res.status(400).json({ success: false, mensaje: 'Primero configura el autenticador' });
      return;
    }

    if (!verifyTotpCode(usuario.mfa_secret, code)) {
      res.status(400).json({ success: false, mensaje: 'Codigo de autenticacion invalido' });
      return;
    }

    await UserModel.habilitarMfa(userId);
    res.status(200).json({ success: true, mensaje: 'MFA activado correctamente' });
  } catch (error) {
    console.error('Error verificando MFA:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const deshabilitarMfa = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    const { password, code } = req.body;

    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    if (!password || !code) {
      res.status(400).json({ success: false, mensaje: 'La contrasena y el codigo son obligatorios' });
      return;
    }

    const usuario = await UserModel.buscarPorIdFull(userId);
    if (!usuario) {
      res.status(404).json({ success: false, mensaje: 'Usuario no encontrado' });
      return;
    }

    const passwordValido = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordValido) {
      res.status(401).json({ success: false, mensaje: 'La contrasena es incorrecta' });
      return;
    }

    if (!usuario.mfa_secret || !verifyTotpCode(usuario.mfa_secret, code)) {
      res.status(400).json({ success: false, mensaje: 'Codigo de autenticacion invalido' });
      return;
    }

    await UserModel.deshabilitarMfa(userId);
    res.status(200).json({ success: true, mensaje: 'MFA desactivado correctamente' });
  } catch (error) {
    console.error('Error deshabilitando MFA:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};
