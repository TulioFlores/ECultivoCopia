import { NextFunction, Request, Response } from 'express';
import { verifyMeasurementIntegrity } from '../utils/measurementIntegrity.js';

type RequestWithRawBody = Request & {
  rawBody?: Buffer;
};

export const measurementIntegrityMiddleware = (
  req: RequestWithRawBody,
  res: Response,
  next: NextFunction
): void => {
  const rawPayload = req.rawBody?.toString('utf8');

  if (!rawPayload) {
    res.status(400).json({
      success: false,
      mensaje: 'No se pudo validar la integridad de la medicion'
    });
    return;
  }

  const result = verifyMeasurementIntegrity(rawPayload, req.body as Record<string, unknown>);

  if (!result.valid) {
    res.status(401).json({
      success: false,
      mensaje: result.reason || 'Integridad de medicion invalida'
    });
    return;
  }

  next();
};
