import { Request, Response } from 'express';
import { ModelModel } from '../models/Model.model.js';

export const listarMetricas = async (_req: Request, res: Response) => {
  try {
    const datos = await ModelModel.obtenerMetricas();
    return res.status(200).json({ success: true, datos });
  } catch (error: any) {
    console.error('Error al obtener métricas del modelo:', error.message);
    return res.status(502).json({ success: false, mensaje: 'No se pudieron obtener las métricas del servicio ML' });
  }
};

export const obtenerMetricaVersion = async (req: Request, res: Response) => {
  try {
    const version = parseInt(req.params.version as string, 10);
    if (isNaN(version) || version < 1) {
      return res.status(400).json({ success: false, mensaje: 'Versión inválida' });
    }
    const datos = await ModelModel.obtenerMetricaPorVersion(version);
    return res.status(200).json({ success: true, datos });
  } catch (error: any) {
    if (error.response?.status === 404) {
      return res.status(404).json({ success: false, mensaje: 'Versión no encontrada' });
    }
    console.error('Error al obtener métrica por versión:', error.message);
    return res.status(502).json({ success: false, mensaje: 'No se pudieron obtener las métricas del servicio ML' });
  }
};
