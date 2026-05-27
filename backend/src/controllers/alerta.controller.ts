import { Request, Response } from 'express';
import { AlertaModel } from '../models/Alerta.model.js';
import type { FiltroAlertas } from '../models/Alerta.model.js';

const filtrosValidos = new Set<FiltroAlertas>([
  'todas',
  'criticos',
  'advertencias',
  'informacion',
  'no-leidas'
]);

const parsePositiveInt = (value: unknown, fallback: number, max: number) => {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

export const listarAlertas = async (req: Request, res: Response) => {
  try {
    const usuario_id = (req as any).user.id;
    const page = parsePositiveInt(req.query.page, 1, 100000);
    const limit = parsePositiveInt(req.query.limit, 10, 100);
    const days = parsePositiveInt(req.query.days, 7, 365);
    const requestedFilter = String(req.query.filter ?? 'todas') as FiltroAlertas;
    const filter = filtrosValidos.has(requestedFilter) ? requestedFilter : 'todas';
    const resultado = await AlertaModel.listarPorUsuario(usuario_id, {
      page,
      limit,
      days,
      filter
    });
    
    return res.status(200).json({
      success: true,
      datos: resultado.alertas,
      unreadCount: resultado.unreadCount,
      pagination: {
        page: resultado.page,
        limit: resultado.limit,
        total: resultado.total,
        totalPages: resultado.totalPages
      }
    });
  } catch (error) {
    console.error('Error en listarAlertas:', error);
    return res.status(500).json({
      success: false,
      mensaje: 'Error al obtener notificaciones'
    });
  }
};

export const marcarLeida = async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const usuario_id = (req as any).user.id;
    
    const alerta = await AlertaModel.marcarComoLeida(id, usuario_id);
    
    if (!alerta) {
      return res.status(404).json({
        success: false,
        mensaje: 'Notificación no encontrada o no pertenece al usuario'
      });
    }

    return res.status(200).json({
      success: true,
      mensaje: 'Notificación marcada como leída'
    });
  } catch (error) {
    console.error('Error en marcarLeida:', error);
    return res.status(500).json({
      success: false,
      mensaje: 'Error al actualizar notificación'
    });
  }
};

export const marcarTodasLeidas = async (req: Request, res: Response) => {
  try {
    const usuario_id = (req as any).user.id;
    await AlertaModel.marcarTodasComoLeidas(usuario_id);
    
    return res.status(200).json({
      success: true,
      mensaje: 'Todas las notificaciones marcadas como leídas'
    });
  } catch (error) {
    console.error('Error en marcarTodasLeidas:', error);
    return res.status(500).json({
      success: false,
      mensaje: 'Error al actualizar notificaciones'
    });
  }
};
