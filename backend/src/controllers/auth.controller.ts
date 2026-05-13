import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.model.js';
import { DispositivoModel } from '../models/Dispositivo.model.js';
import { sendPasswordResetEmail } from '../services/mailer.service.js';

export const loginUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 0. Validar campos obligatorios
    if (!email || !password) {
      res.status(400).json({ success: false, mensaje: 'El correo y la contraseña son obligatorios' });
      return;
    }

    // 1. Verificar si el usuario existe
    const user = await UserModel.buscarPorCorreo(email);
    if (!user) {
      res.status(401).json({ success: false, mensaje: 'Credenciales inválidas' });
      return;
    }

    // 2. Comparar la contraseña ingresada con el hash de la base de datos
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({ success: false, mensaje: 'Credenciales inválidas' });
      return;
    }

    // 3. Generar el Token (JWT)
    const secret = process.env.JWT_SECRET || 'secreto_temporal_ecultivo';
    const token = jwt.sign(
      { id: user.id, email: user.email },
      secret,
      { expiresIn: '24h' }
    );

    // 4. Buscar dispositivo (para la cookie inicial)
    const dispositivos = await DispositivoModel.listarPorUsuario(user.id);
    const firstDeviceId = dispositivos.length > 0 ? dispositivos[0].id : null;

    // 5. Establecer Cookies
    const cookieOptions = {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      maxAge: 24 * 60 * 60 * 1000 // 1 día
    };

    // Cookie de sesión (HttpOnly)
    res.cookie('token', token, { ...cookieOptions, httpOnly: true });

    // Cookies de utilidad para el frontend (NO HttpOnly para que JS las lea)
    res.cookie('usuarioId', user.id, { ...cookieOptions, httpOnly: false });
    if (firstDeviceId) {
      res.cookie('dispositivoId', firstDeviceId, { ...cookieOptions, httpOnly: false });
    }

    // 6. Enviar respuesta al frontend
    res.status(200).json({
      success: true,
      mensaje: 'Inicio de sesión exitoso',
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        dispositivoId: firstDeviceId
      }
    });

  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const solicitarCambioPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await UserModel.buscarPorCorreo(email);
    if (!user) {
      res.status(200).json({ success: true, mensaje: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.' });
      return;
    }
    const secret = process.env.JWT_SECRET || 'secreto_temporal_ecultivo';
    const token = jwt.sign({ id: user.id, email: user.email, type: 'reset' }, secret, { expiresIn: '1h' });
    await sendPasswordResetEmail(user.email, user.nombre, token);
    res.status(200).json({ success: true, mensaje: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.' });
  } catch (error) {
    console.error('Error en solicitarCambioPassword:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const restablecerPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      res.status(400).json({ success: false, mensaje: 'Token y nueva contraseña son requeridos' });
      return;
    }
    const secret = process.env.JWT_SECRET || 'secreto_temporal_ecultivo';
    let decoded: any;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      res.status(401).json({ success: false, mensaje: 'Enlace inválido o expirado' });
      return;
    }
    if (decoded.type !== 'reset') {
      res.status(401).json({ success: false, mensaje: 'Token inválido' });
      return;
    }

    // Validar seguridad de la nueva contraseña (igual que en registro)
    const isValidPassword = (password: string): boolean => {
      if (password.length < 10) return false;
      if (!/[A-Z]/.test(password)) return false;
      if (!/[a-z]/.test(password)) return false;
      if (!/[0-9]/.test(password)) return false;
      if (!/[^A-Za-z0-9]/.test(password)) return false;
      if (/(.)\1{3,}/.test(password)) return false;
      return true;
    };

    if (!isValidPassword(newPassword)) {
      res.status(400).json({ success: false, mensaje: 'La nueva contraseña no cumple con los requisitos de seguridad' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHashed = await bcrypt.hash(newPassword, salt);
    await UserModel.actualizarPassword(decoded.id, passwordHashed);
    res.status(200).json({ success: true, mensaje: 'Contraseña actualizada exitosamente' });
  } catch (error) {
    console.error('Error en restablecerPassword:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const logoutUsuario = (req: Request, res: Response): void => {
  res.clearCookie('token');
  res.clearCookie('usuarioId');
  res.clearCookie('dispositivoId');
  res.status(200).json({ success: true, mensaje: 'Sesión cerrada exitosamente' });
};