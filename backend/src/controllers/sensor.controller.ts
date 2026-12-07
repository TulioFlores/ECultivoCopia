// src/controllers/sensor.controller.ts
import { Request, Response } from 'express';
import { SensorModel } from '../models/Sensor.model.js';

export const obtenerUltimasLecturas = async (req: Request, res: Response) => {
  try {
    const { dispositivoId } = req.params;
    const usuario_id = (req as any).user.id;

    if (!dispositivoId) {
      return res.status(400).json({
        success: false,
        mensaje: 'Falta el ID del dispositivo'
      });
    }

    // Llamamos al modelo (ahora devuelve un objeto único con el perfil wide)
    const perfil = await SensorModel.obtenerUltimasPorDispositivo(dispositivoId as string, usuario_id as string);

    if (!perfil) {
      return res.status(200).json({
        success: true,
        mensaje: 'Sin lecturas recientes',
        datos: []
      });
    }

    // Transformamos el formato "Wide" a un Array de objetos que el front pueda mapear
    const datosMapeados = [
      { codigo: 'TEMP_AIRE', nombre: 'Temperatura del Aire', valor: perfil.temp_aire, unidad_medida: '°C' },
      { codigo: 'HUM_AIRE', nombre: 'Humedad del Aire', valor: perfil.hum_aire, unidad_medida: '%' },
      { codigo: 'HUM_TIERRA', nombre: 'Humedad de la Tierra', valor: perfil.hum_tierra, unidad_medida: '%' },
      { codigo: 'TEMP_TIERRA', nombre: 'Temperatura de la Tierra', valor: perfil.temp_tierra, unidad_medida: '°C' },
      { codigo: 'LUZ', nombre: 'Intensidad Lumínica', valor: perfil.luz, unidad_medida: 'lux' },
      { codigo: 'LLUVIA', nombre: 'Detección de Lluvia', valor: perfil.lluvia, unidad_medida: '%' },
      { codigo: 'GAS', nombre: 'Sensor de Gas (Calidad del Aire)', valor: perfil.gas, unidad_medida: 'ppm' },
      { codigo: 'PH', nombre: 'Nivel de pH', valor: perfil.ph, unidad_medida: 'pH' },
      { codigo: 'NITROGENO', nombre: 'Nitrógeno (N)', valor: perfil.nitrogeno, unidad_medida: 'mg/kg' },
      { codigo: 'FOSFORO', nombre: 'Fósforo (P)', valor: perfil.fosforo, unidad_medida: 'mg/kg' },
      { codigo: 'POTASIO', nombre: 'Potasio (K)', valor: perfil.potasio, unidad_medida: 'mg/kg' },
      { codigo: 'CONDUCTIVIDAD', nombre: 'Conductividad Eléctrica', valor: perfil.conductividad, unidad_medida: 'us/cm' },
      { codigo: 'SALINIDAD', nombre: 'Salinidad', valor: perfil.salinidad, unidad_medida: 'ppm' }
    ].filter(s => s.valor !== null && s.valor !== undefined);

    return res.status(200).json({
      success: true,
      mensaje: 'Últimas lecturas recuperadas con éxito',
      datos: datosMapeados,
      mac_address: perfil.mac_address,
      // La UI usa la fecha real de la última medición para mostrar el estado
      // de conexión, no la hora en que se abrió la página.
      ultima_conexion: perfil.tiempo
    });


  } catch (error) {
    console.error('Error obteniendo últimas lecturas:', error);
    return res.status(500).json({
      success: false,
      mensaje: 'Error interno del servidor'
    });
  }
};

export const getGraficaPromedios = async (req: Request, res: Response): Promise<any> => {
  try {
    // 1. Extraemos el ID del dispositivo y el código del sensor de la URL
    const { dispositivoId, codigoSensor } = req.params;
    const codigoSensorStr = String(codigoSensor);
    const usuario_id = (req as any).user.id;

    // 2. Extraemos el rango del "query string" (ej. ?rango=24h)
    // Si no envían nada, por defecto usamos '7d'
    const rangoSolicitado = (req.query.rango as string) || '7d';

    // 3. SEGURIDAD: Validamos que el rango sea válido. Si escriben basura, forzamos '7d'
    let rangoValido: 'realtime' | '24h' | '7d' | '30d' = '7d';
    if (['realtime', '24h', '7d', '30d'].includes(rangoSolicitado)) {
      rangoValido = rangoSolicitado as 'realtime' | '24h' | '7d' | '30d';
    } else {
      console.warn(`⚠️ Rango inválido solicitado: ${rangoSolicitado}. Usando 7d por defecto.`);
    }

    // 4. Mapeo de Código de Sensor a Columna de la Base de Datos
    const mapeoColumnas: Record<string, string> = {
      'TEMP_TIERRA': 'temp_tierra',
      'HUM_TIERRA': 'hum_tierra',
      'LUZ': 'luz',
      'HUM_AIRE': 'hum_aire',
      'TEMP_AIRE': 'temp_aire',
      'LLUVIA': 'lluvia',
      'GAS': 'gas',
      'PH': 'ph',
      'NITROGENO': 'nitrogeno',
      'FOSFORO': 'fosforo',
      'POTASIO': 'potasio',
      'CONDUCTIVIDAD': 'conductividad',
      'SALINIDAD': 'salinidad'
    };

    const columnaReal = mapeoColumnas[codigoSensorStr.toUpperCase()];
    if (!columnaReal) {
      return res.status(400).json({
        success: false,
        mensaje: 'Codigo de sensor no valido'
      });
    }

    // 5. Caso especial: Tiempo Real (sin promedios)
    if (rangoValido === 'realtime') {
      const rawDatos = await SensorModel.obtenerLecturasRecientes(
        String(dispositivoId),
        columnaReal,
        20,
        usuario_id
      );

      // Formatear fechas a Local Time para el front
      const datosGrafica = rawDatos.map(d => ({
        ...d,
        label: new Date(d.label).toLocaleTimeString('es-MX', { 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit',
          timeZone: 'America/Mexico_City'
        })
      }));

      return res.json({
        success: true,
        mensaje: `Últimas 20 lecturas de ${codigoSensor} (Tiempo Real)`,
        datos: datosGrafica
      });
    }

    // 6. Caso normal: Promedios históricos
    const rawDatos = await SensorModel.obtenerPromediosParaGrafica(
      String(dispositivoId),
      columnaReal,
      rangoValido as '24h' | '7d' | '30d',
      usuario_id
    );

    // Formatear fechas según el rango
    const datosGrafica = rawDatos.map(d => {
      const fecha = new Date(d.label);
      let labelFormateada = "";
      
      if (rangoValido === '24h') {
        labelFormateada = fecha.toLocaleTimeString('es-MX', { 
          hour: '2-digit', 
          minute: '2-digit',
          timeZone: 'America/Mexico_City'
        });
      } else {
        labelFormateada = fecha.toLocaleDateString('es-MX', { 
          day: '2-digit', 
          month: '2-digit',
          timeZone: 'America/Mexico_City'
        });
      }

      return { ...d, label: labelFormateada };
    });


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

// ==========================================
// 📊 GET /api/sensores/:dispositivoId/graficas?rango=30d
// Devuelve TODOS los sensores en UNA sola petición
// ==========================================
export const getGraficasTodas = async (req: Request, res: Response): Promise<any> => {
  try {
    const { dispositivoId } = req.params;
    const usuario_id = (req as any).user.id;

    const rangoSolicitado = (req.query.rango as string) || '7d';

    let rangoValido: 'realtime' | '24h' | '7d' | '30d' = '7d';
    if (['realtime', '24h', '7d', '30d'].includes(rangoSolicitado)) {
      rangoValido = rangoSolicitado as 'realtime' | '24h' | '7d' | '30d';
    } else {
      console.warn(`⚠️ Rango inválido solicitado: ${rangoSolicitado}. Usando 7d por defecto.`);
    }

    const rawDatos = await SensorModel.obtenerDatosGraficasTodas(
      String(dispositivoId),
      rangoValido,
      usuario_id
    );

    // Formatear etiquetas según el rango (realtime = hora con segundos, 24h = hora, resto = fecha)
    const datosFormateados = rawDatos.map(d => {
      const fecha = new Date(d.label);
      let labelFormateada = "";

      if (rangoValido === 'realtime') {
        labelFormateada = fecha.toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone: 'America/Mexico_City'
        });
      } else if (rangoValido === '24h') {
        labelFormateada = fecha.toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'America/Mexico_City'
        });
      } else {
        labelFormateada = fecha.toLocaleDateString('es-MX', {
          day: '2-digit',
          month: '2-digit',
          timeZone: 'America/Mexico_City'
        });
      }

      return { ...d, label: labelFormateada };
    });

    // Transformar a un mapa: { nombre_sensor: [{ value, label }, ...] }
    const columnas = ['temp_aire', 'hum_aire', 'hum_tierra', 'temp_tierra', 'luz', 'lluvia', 'gas', 'ph', 'nitrogeno', 'fosforo', 'potasio', 'conductividad', 'salinidad'];
    const sensores: Record<string, { value: number; label: string }[]> = {};

    for (const columna of columnas) {
      sensores[columna] = datosFormateados
        .filter(f => f[columna] !== null && f[columna] !== undefined)
        .map(f => ({ value: f[columna] as number, label: f.label }));
    }

    return res.json({
      success: true,
      mensaje: `Gráficas de todos los sensores para el rango de ${rangoValido}`,
      rango: rangoValido,
      sensores
    });

  } catch (error) {
    console.error('❌ Error obteniendo gráficas de todos los sensores:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error calculando los promedios'
    });
  }
};

// ==========================================
// 📊 GET /api/sensores/:dispositivoId/comparar?periodo=7d
// Devuelve periodo actual vs anterior para todos los sensores
// ==========================================
export const compararPeriodo = async (req: Request, res: Response): Promise<any> => {
  try {
    const { dispositivoId } = req.params;
    const usuario_id = (req as any).user.id;

    const periodoSolicitado = (req.query.periodo as string) || '7d';

    let periodoValido: '24h' | '7d' | '30d' = '7d';
    if (['24h', '7d', '30d'].includes(periodoSolicitado)) {
      periodoValido = periodoSolicitado as '24h' | '7d' | '30d';
    } else {
      console.warn(`⚠️ Período inválido: ${periodoSolicitado}. Usando 7d por defecto.`);
    }

    const sensores = await SensorModel.compararPeriodo(
      String(dispositivoId),
      periodoValido,
      usuario_id
    );

    return res.json({
      success: true,
      mensaje: `Comparación de periodo ${periodoValido}: actual vs anterior`,
      periodo: periodoValido,
      sensores
    });

  } catch (error) {
    console.error('❌ Error comparando periodos:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error calculando la comparación de periodos'
    });
  }
};
