import { Request, Response } from 'express';
import { AlertaModel } from '../models/Alerta.model.js';

export const listarAlertas = async (req: Request, res: Response) => {
  try {
    const usuario_id = (req as any).user.id;
    const alertas = await AlertaModel.listarPorUsuario(usuario_id);
    
    return res.status(200).json({
      success: true,
      datos: alertas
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
    const { id } = req.params;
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
