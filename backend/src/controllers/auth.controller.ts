import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.model.js';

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
    // Nota: process.env.JWT_SECRET debe estar en tu archivo .env
    const secret = process.env.JWT_SECRET || 'secreto_temporal_ecultivo';
    const token = jwt.sign(
      { id: user.id, email: user.email }, 
      secret, 
      { expiresIn: '24h' } // El token expira en un día
    );

    // 4. Enviar respuesta al frontend (¡Sin el password_hash!)
    res.status(200).json({
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};