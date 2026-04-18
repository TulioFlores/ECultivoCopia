// src/controllers/sensor.controller.ts
import { Request, Response } from 'express';
import { SensorModel } from '../models/Sensor.model.js'; 

export const obtenerUltimasLecturas = async (req: Request, res: Response) => {
  try {
    const { usuario_id, dispositivo_id } = req.params;

    if (!usuario_id || !dispositivo_id) {
      return res.status(400).json({ 
        error: 'Faltan parámetros requeridos (usuario_id o dispositivo_id)' 
      });
    }

    // Llamamos al modelo
    const lecturas = await SensorModel.obtenerUltimasPorDispositivo(dispositivo_id as string, usuario_id as string);

    // Si el arreglo está vacío, puede ser que el dispositivo no tenga datos AÚN
    // o que no pertenezca al usuario. Devolvemos un array vacío limpio.
    return res.status(200).json({
      mensaje: 'Últimas lecturas recuperadas con éxito',
      datos: lecturas
    });

  } catch (error) {
    console.error('Error obteniendo últimas lecturas:', error);
    return res.status(500).json({ 
      error: 'Error interno del servidor' 
    });
  }
};

export const getGraficaPromedios = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Extraemos la MAC y el código del sensor de la URL
    const { macAddress, codigoSensor } = req.params;
    
    // 2. Extraemos el rango del "query string" (ej. ?rango=24h)
    // Si no envían nada, por defecto usamos '7d'
    const rangoSolicitado = (req.query.rango as string) || '7d';

    // 3. SEGURIDAD: Validamos que el rango sea válido. Si escriben basura, forzamos '7d'
    let rangoValido: '24h' | '7d' | '30d' = '7d';
    if (['24h', '7d', '30d'].includes(rangoSolicitado)) {
      rangoValido = rangoSolicitado as '24h' | '7d' | '30d';
    } else {
      console.warn(`⚠️ Rango inválido solicitado: ${rangoSolicitado}. Usando 7d por defecto.`);
    }

    // 4. Le pedimos al Modelo que calcule la gráfica con el rango validado
    const datosGrafica = await SensorModel.obtenerPromediosParaGrafica(
      macAddress as string, 
      codigoSensor as string, 
      rangoValido
    );

    // 5. Respondemos con éxito
    res.json({
      success: true,
      mensaje: `Promedios de ${codigoSensor} para el rango de ${rangoValido}`,
      datos: datosGrafica
    });

  } catch (error) {
    console.error('❌ Error obteniendo datos para gráfica:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error calculando los promedios'
    });
  }
};