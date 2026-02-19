// src/controllers/sensor.controller.ts
import { Request, Response } from 'express';
import { SensorModel } from '../models/Sensor.model.js'; 

export const getUltimasLecturas = async (req: Request, res: Response) => {
  try {
    // 1. Extraemos la MAC Address de los parámetros de la URL (ej. /api/sensores/24:0A:C4:00:01:10)
    const {macAddress} = req.params;

    // 2. Le pedimos al Modelo que busque en la base de datos (por defecto traerá 10)
    const lecturas = await SensorModel.obtenerUltimasLecturas(macAddress as string);

    // 3. Respondemos al cliente (App o Postman)
    res.json({
      success: true,
      mensaje: `Últimas lecturas para el dispositivo ${macAddress}`,
      datos: lecturas
    });

  } catch (error) {
    console.error('❌ Error obteniendo lecturas:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error interno del servidor al consultar la base de datos'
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