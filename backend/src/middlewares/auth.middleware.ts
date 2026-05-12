import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  // 1. Obtener el token de las cookies
  const token = req.cookies.token;

  if (!token) {
    res.status(401).json({ success: false, mensaje: 'No autorizado: Token no proporcionado' });
    return;
  }

  try {
    // 2. Verificar el token
    const secret = process.env.JWT_SECRET || 'secreto_temporal_ecultivo';
    const decoded = jwt.verify(token, secret);

    // 3. Adjuntar la información del usuario al request (opcional, útil para controladores)
    (req as any).user = decoded;

    next();
  } catch (error) {
    res.status(401).json({ success: false, mensaje: 'No autorizado: Token inválido o expirado' });
  }
};
