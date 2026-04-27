import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.model.js';
import { DispositivoModel } from '../models/Dispositivo.model.js';

export const loginUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 1. Verificar si el usuario existe
    const user = await UserModel.buscarPorCorreo(email);
    if (!user) {
      res.status(401).json({ message: 'Credenciales inválidas' });
      return;
    }

    // 2. Comparar la contraseña ingresada con el hash de la base de datos
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({ message: 'Credenciales inválidas' });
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
      message: 'Inicio de sesión exitoso',
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        dispositivoId: firstDeviceId
      }
    });

  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const logoutUsuario = (req: Request, res: Response): void => {
  res.clearCookie('token');
  res.clearCookie('usuarioId');
  res.clearCookie('dispositivoId');
  res.status(200).json({ message: 'Sesión cerrada exitosamente' });
};