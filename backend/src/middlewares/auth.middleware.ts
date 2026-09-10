import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtPublicKey, jwtVerifyOptions } from '../config/jwt.js';

const extractToken = (req: Request): string | undefined => {
  const cookieToken = req.cookies?.token;
  if (cookieToken) return cookieToken;

  // Soporte Bearer para clientes nativos (app móvil) que no usan cookies
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice('Bearer '.length).trim() || undefined;
  }

  return undefined;
};

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  // 1. Obtener el token de las cookies o del header Authorization
  const token = extractToken(req);

  if (!token) {
    res.status(401).json({ success: false, mensaje: 'No autorizado: Token no proporcionado' });
    return;
  }

  try {
    // 2. Verificar el token
    const decoded = jwt.verify(token, getJwtPublicKey(), jwtVerifyOptions);

    // 3. Adjuntar la información del usuario al request (opcional, útil para controladores)
    (req as any).user = decoded;

    next();
  } catch (error) {
    res.status(401).json({ success: false, mensaje: 'No autorizado: Token inválido o expirado' });
  }
};

export const optionalAuthMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const token = extractToken(req);

  if (!token) {
    next();
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtPublicKey(), jwtVerifyOptions);
    (req as any).user = decoded;
  } catch (error) {
    // Si el token es inválido, simplemente ignoramos y continuamos como no autenticado
  }
  
  next();
};
