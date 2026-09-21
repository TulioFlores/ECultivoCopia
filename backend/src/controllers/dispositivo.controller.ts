import { Dosificador } from '../services/dosificacion.service.js';
import { Request, Response } from 'express';
import { DispositivoModel } from '../models/Dispositivo.model.js';
import { EspecieModel } from '../models/Especie.model.js';
import { UserModel } from '../models/User.model.js';
import db from '../config/db.js';
import mqttClient from '../config/mqtt.js';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs/promises';
import bcrypt from 'bcrypt';
import { parseConfiguracionClima } from '../services/clima.validation.js';

export const obtenerDetallesDispositivo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const usuario_id = (req as any).user.id;

    if (!id) {
      return res.status(400).json({
        success: false,
        mensaje: 'Falta el ID del dispositivo'
      });
    }

    const dispositivo = await DispositivoModel.obtenerDetallePorUsuario(id as string | number, usuario_id);

    if (!dispositivo) {
      return res.status(404).json({
        success: false,
        mensaje: 'Dispositivo no encontrado o no tienes permisos para verlo'
      });
    }

    return res.status(200).json({
      success: true,
      mensaje: 'Datos recuperados con éxito',
      datos: dispositivo
    });

  } catch (error) {
    console.error('Error en obtenerDetallesDispositivo:', error);
    return res.status(500).json({
      success: false,
      mensaje: 'Error interno del servidor al obtener el dispositivo'
    });
  }
};

export const obtenerParametrosOptimos = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const usuario_id = (req as any).user.id;

    if (!id) {
      return res.status(400).json({ success: false, mensaje: 'Falta el ID del dispositivo' });
    }

    const parametros = await DispositivoModel.obtenerParametrosOptimos(id as string | number, usuario_id);

    if (parametros.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Dispositivo no encontrado o no tienes permisos para verlo'
      });
    }

    const especie = parametros[0];
    return res.status(200).json({
      success: true,
      mensaje: 'Parámetros óptimos recuperados con éxito',
      datos: {
        dispositivo_id: especie.dispositivo_id,
        especie_id: especie.especie_id,
        nombre_cientifico: especie.nombre_cientifico,
        nombre_comun: especie.nombre_comun,
        parametros: parametros.filter((p: any) => p.codigo).map((p: any) => ({
          codigo: p.codigo,
          sensor_nombre: p.sensor_nombre,
          unidad_medida: p.unidad_medida,
          magnitud: p.magnitud,
          valor_optimo: p.valor_optimo
        }))
      }
    });
  } catch (error) {
    console.error('Error en obtenerParametrosOptimos:', error);
    return res.status(500).json({ success: false, mensaje: 'Error interno del servidor al obtener los parámetros óptimos' });
  }
};

export const listarDispositivos = async (req: Request, res: Response) => {
  try {
    const usuario_id = (req as any).user.id;
    const dispositivos = await DispositivoModel.listarPorUsuario(usuario_id as string);
    return res.status(200).json({ success: true, datos: dispositivos });
  } catch (error) {
    console.error('Error en listarDispositivos:', error);
    return res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const activarBomba = async (req: Request, res: Response) => {
  const { estado, mac_address } = req.body;

  if (!mac_address) {
    return res.status(400).json({ success: false, mensaje: "Falta mac_address del dispositivo" });
  }

  const topic = `cultivo/bomba/${mac_address}`;
  const mensaje = JSON.stringify({ bomba: estado });

  mqttClient.publish(topic, mensaje, (err) => {
    if (err) {
      console.error('Error al enviar comando MQTT:', err);
      return res.status(500).json({ success: false, mensaje: "Error al enviar el comando a la bomba" });
    }
    console.log(`💧 Comando de bomba enviado: ${mensaje} al tópico ${topic}`);
    return res.status(200).json({ success: true, mensaje: `Comando ${estado} enviado a la bomba exitosamente` });
  });
};

export const controlarLed = async (req: Request, res: Response) => {
  const { estado, mac_address } = req.body;

  if (!mac_address || !['ON', 'OFF'].includes(estado)) {
    return res.status(400).json({ success: false, mensaje: 'Parámetros inválidos (mac_address o estado)' });
  }

  // Modificado temporalmente para que el botón de LED del frontend encienda la bomba (LED en ESP32)
  const topic = `cultivo/bomba/${mac_address}`;
  const mensaje = JSON.stringify({ bomba: estado });

  mqttClient.publish(topic, mensaje, (err) => {
    if (err) {
      console.error('Error al publicar MQTT para LED(Bomba):', err);
      return res.status(500).json({ success: false, mensaje: 'Error al publicar comando' });
    }
    console.log(`💡 Botón Perfil LED -> Bomba ${estado} → ${mac_address} en tópico ${topic}`);
    return res.status(200).json({ success: true, mensaje: `Comando ${estado} enviado con éxito` });
  });
};

const publicarMqtt = (topic: string, mensaje: string) =>
  new Promise<void>((resolve, reject) => {
    mqttClient.publish(topic, mensaje, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

const dosificador = new Dosificador((topic, accion) => new Promise<void>((resolve, reject) => {
  if (!mqttClient.connected) return reject(new Error('MQTT desconectado'));
  mqttClient.publish(topic, accion, { qos: 1, retain: false }, error => {
    if (error) reject(error); else resolve();
  });
}));

// Medicion inicial: 200 ml en 26 segundos. Calibracion independiente por bomba.
const getPumpFlow = (bomba: string) => Number(
  process.env[`DOSIFICACION_${bomba}_ML_POR_SEGUNDO`] ?? (200 / 26)
);
const MIN_DOSIS_ML = 1;
const MAX_DOSIS_ML = 1000;
const MAX_DOSIS_DURATION_MS = 120_000;

export const configurarIntervaloDispositivo = async (req: Request, res: Response) => {
  try {
    const usuario_id = (req as any).user.id;
    const { dispositivo_id, intervalo_ms } = req.body;
    const intervalo = Number(intervalo_ms);

    if (!dispositivo_id || !Number.isFinite(intervalo)) {
      return res.status(400).json({
        success: false,
        mensaje: 'Faltan parametros: dispositivo_id o intervalo_ms'
      });
    }

    if (intervalo < 5000 || intervalo > 86400000) {
      return res.status(400).json({
        success: false,
        mensaje: 'El intervalo debe estar entre 5 segundos y 24 horas'
      });
    }

    const dispositivos = dispositivo_id === 'todos'
      ? await DispositivoModel.listarPorUsuario(usuario_id)
      : [await DispositivoModel.obtenerDetallePorUsuario(dispositivo_id, usuario_id)];

    const dispositivosValidos = dispositivos.filter(Boolean);

    if (dispositivosValidos.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'No se encontraron dispositivos activos para configurar'
      });
    }

    const mensaje = JSON.stringify({ intervalo_ms: intervalo });
    await Promise.all(dispositivosValidos.map((dispositivo: any) => {
      const topic = `cultivo/config/${dispositivo.mac_address}`;
      return publicarMqtt(topic, mensaje);
    }));

    return res.status(200).json({
      success: true,
      mensaje: 'Intervalo enviado correctamente',
      datos: {
        intervalo_ms: intervalo,
        dispositivos_configurados: dispositivosValidos.length
      }
    });
  } catch (error) {
    console.error('Error configurando intervalo por MQTT:', error);
    return res.status(500).json({
      success: false,
      mensaje: 'Error al enviar la configuracion al dispositivo'
    });
  }
};

export const controlarDispositivoBridge = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { accion, mililitros, bomba } = req.body;
  let dosis: { bomba: string; duracion: number } | undefined;

  if (!id || !accion) {
    return res.status(400).json({ success: false, mensaje: 'Faltan parámetros: id o accion' });
  }

  if (accion === 'DOSIFICAR_RIEGO' || accion === 'DOSIFICAR_FERTILIZANTE') {
    const bombaSeleccionada = accion === 'DOSIFICAR_RIEGO' ? 'RIEGO' : String(bomba || '').toUpperCase();
    if (accion === 'DOSIFICAR_FERTILIZANTE' && !['B1', 'B2', 'B3', 'B4'].includes(bombaSeleccionada)) {
      return res.status(400).json({ success: false, mensaje: 'Bomba de nutrientes inválida' });
    }
    const dosisMl = Number(mililitros);

    if (!Number.isFinite(dosisMl) || dosisMl < MIN_DOSIS_ML || dosisMl > MAX_DOSIS_ML) {
      return res.status(400).json({
        success: false,
        mensaje: `La dosis debe estar entre ${MIN_DOSIS_ML} y ${MAX_DOSIS_ML} ml`
      });
    }

    const PUMP_ML_PER_SECOND = getPumpFlow(bombaSeleccionada);
    if (!Number.isFinite(PUMP_ML_PER_SECOND) || PUMP_ML_PER_SECOND <= 0) {
      return res.status(500).json({
        success: false,
        mensaje: 'Caudal de bomba no configurado correctamente'
      });
    }

    const duracionMs = Math.round((dosisMl / PUMP_ML_PER_SECOND) * 1000);
    if (duracionMs < 1 || duracionMs > MAX_DOSIS_DURATION_MS) {
      return res.status(400).json({ success: false,
        mensaje: 'La dosis excede la duracion permitida de 120 segundos para este caudal. Divide la cantidad en dosis menores.' });
    }

    dosis = { bomba: bombaSeleccionada === 'RIEGO' ? 'B_NORMAL' : bombaSeleccionada, duracion: duracionMs };
  }

  try {
    // 1. Buscamos el dispositivo por su ID único y verificamos que esté ACTIVO
    const query = 'SELECT mac_address FROM dispositivos WHERE id = $1 AND estado_activo = TRUE';
    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        mensaje: 'No se puede controlar un dispositivo que ya ha sido eliminado o desactivado.' 
      });
    }

    const { mac_address } = result.rows[0];
    const topic = `cultivo/actuadores/${mac_address}`;
    if (dosis) {
      if (dosificador.ocupada(topic, dosis.bomba)) {
        return res.status(409).json({ success: false, mensaje: 'La bomba ya tiene una dosis en curso' });
      }
      await dosificador.iniciar(topic, dosis.bomba, dosis.duracion);
      return res.status(200).json({ success: true, duracion_ms: dosis.duracion,
        mensaje: `Orden ON enviada. OFF programado en ${dosis.duracion / 1000} segundos.` });
    }
    const comando = /^(B_NORMAL|B[1-4])_(ON|OFF)$/.exec(String(accion));
    if (comando && comando[2] === 'OFF') {
      await dosificador.detener(topic, comando[1]);
    } else {
      if (comando && dosificador.ocupada(topic, comando[1])) {
        return res.status(409).json({ success: false, mensaje: 'Espera a que termine la dosis o pulsa Apagar' });
      }
      await publicarMqtt(topic, accion);
    }
    return res.status(200).json({ success: true, mensaje: 'Orden enviada exitosamente' });
  } catch (error) {
    console.error('Error en controlarDispositivoBridge:', error);
    return res.status(500).json({ success: false, mensaje: 'Error interno al procesar el comando' });
  }
};


export const registrarDispositivo = async (req: Request, res: Response) => {
  try {
    const { alias, especie_nombre, nombre_cientifico, mac_address } = req.body;
    const usuario_id = (req as any).user.id;
    let configuracion_clima;
    try {
      configuracion_clima = parseConfiguracionClima(req.body.configuracion_clima);
    } catch {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ success: false, mensaje: 'Revisa la ubicación y la exposición del cultivo.' });
    }
    if (configuracion_clima?.ubicacion_id) {
      const location = await db.query('SELECT id FROM ubicaciones WHERE id = $1 AND usuario_id = $2', [configuracion_clima.ubicacion_id, usuario_id]);
      if (!location.rowCount) {
        if (req.file) await fs.unlink(req.file.path).catch(() => {});
        return res.status(400).json({ success: false, mensaje: 'La ubicación no está disponible para tu cuenta.' });
      }
    }
    let image_url: string | undefined = undefined;

    if (!alias || !especie_nombre) {
      return res.status(400).json({ success: false, mensaje: 'Alias y nombre de especie son obligatorios' });
    }

    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'ecultivo/plantas',
        });
        image_url = result.secure_url;
      } catch (uploadError: any) {
        console.error('Error al subir a Cloudinary:', uploadError);
        try { await fs.unlink(req.file!.path); } catch (e) { }
        return res.status(500).json({
          success: false,
          mensaje: 'Error al subir la imagen al servidor de la nube.'
        });
      } finally {
        try {
          if (req.file) await fs.unlink(req.file.path);
        } catch (unlinkError) {
          console.error('Error al borrar archivo temporal:', unlinkError);
        }
      }
    }

    let especie = await EspecieModel.obtenerPorNombre(especie_nombre);
    if (!especie) {
      especie = await EspecieModel.crearEspecie({
        nombre_comun: especie_nombre,
        nombre_cientifico: nombre_cientifico || especie_nombre
      });
    }

    // --- LÓGICA DE REUTILIZACIÓN E INTEGRIDAD ---
    // 1. Verificar si hay un registro ACTIVO con esa MAC
    const dispositivoActivo = await db.query(
      'SELECT id FROM dispositivos WHERE mac_address = $1 AND estado_activo = TRUE',
      [mac_address]
    );

    if (dispositivoActivo.rows.length > 0) {
      return res.status(409).json({
        success: false,
        mensaje: 'Este dispositivo ya está registrado y activo con otra planta.'
      });
    }

    // 2. Si no hay uno activo, creamos uno NUEVO (INSERT). 
    // No importa si hay registros inactivos, se quedarán como historial.
    const dispositivoFinal = await DispositivoModel.crear({
      mac_address,
      alias,
      usuario_id,
      especie_id: especie.id,
      image_url,
      configuracion_clima
    });

    return res.status(201).json({
      success: true,
      mensaje: 'Planta registrada exitosamente',
      datos: dispositivoFinal
    });

  } catch (error: any) {
    console.error('Error en registrarDispositivo:', error);
    if (req.file) await fs.unlink(req.file.path).catch(() => {});

    // Manejar error de MAC duplicada (Unique Constraint en PostgreSQL)
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        mensaje: 'Este dispositivo (MAC Address) ya se encuentra registrado en el sistema.'
      });
    }

    return res.status(500).json({ success: false, mensaje: 'Error interno al registrar la planta' });
  }
};

export const actualizarImagenDispositivo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const usuario_id = (req as any).user.id;
    let image_url: string | undefined = undefined;

    if (!req.file) {
      return res.status(400).json({ success: false, mensaje: 'No se proporcionó ninguna imagen' });
    }

    try {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'ecultivo/plantas',
      });
      image_url = result.secure_url;
    } catch (uploadError: any) {
      console.error('Error al subir a Cloudinary:', uploadError);
      return res.status(500).json({ success: false, mensaje: 'Error al subir la imagen a la nube' });
    } finally {
      try {
        if (req.file) await fs.unlink(req.file.path);
      } catch (e) { }
    }

    const dispositivo = await DispositivoModel.actualizarImagen(id as string, usuario_id, image_url);

    if (!dispositivo) {
      return res.status(404).json({ success: false, mensaje: 'Dispositivo no encontrado o no tienes permisos' });
    }

    return res.status(200).json({
      success: true,
      mensaje: 'Imagen actualizada exitosamente',
      image_url: dispositivo.image_url
    });

  } catch (error) {
    console.error('Error en actualizarImagenDispositivo:', error);
    return res.status(500).json({ success: false, mensaje: 'Error interno del servidor al actualizar la imagen' });
  }
};

export const actualizarAliasDispositivo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nuevoAlias } = req.body;
    const usuario_id = (req as any).user.id;

    if (!nuevoAlias) {
      return res.status(400).json({ success: false, mensaje: 'El nuevo alias es obligatorio' });
    }

    const dispositivo = await DispositivoModel.actualizarAlias(id as string, usuario_id, nuevoAlias);

    if (!dispositivo) {
      return res.status(404).json({ success: false, mensaje: 'Dispositivo no encontrado o no tienes permisos' });
    }

    return res.status(200).json({
      success: true,
      mensaje: 'Alias actualizado exitosamente',
      datos: dispositivo
    });

  } catch (error) {
    console.error('Error en actualizarAliasDispositivo:', error);
    return res.status(500).json({ success: false, mensaje: 'Error interno al actualizar el alias' });
  }
};

export const eliminarDispositivo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { password } = req.body;
    const usuario_id = (req as any).user?.id;

    if (!id) {
      return res.status(400).json({ success: false, mensaje: 'El ID del dispositivo es obligatorio' });
    }

    if (!password) {
      return res.status(400).json({ success: false, mensaje: 'La contraseña es obligatoria para confirmar la eliminación' });
    }

    // 1. Obtener el usuario para verificar la contraseña
    const user = await UserModel.buscarPorIdFull(usuario_id);
    if (!user) {
      return res.status(404).json({ success: false, mensaje: 'Usuario no encontrado' });
    }

    // 2. Verificar la contraseña
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, mensaje: 'La contraseña es incorrecta. No se pudo eliminar el dispositivo.' });
    }

    // 3. Proceder con la eliminación (Soft Delete)
    const dispositivo = await DispositivoModel.eliminar(id as string, usuario_id as string);

    if (!dispositivo) {
      return res.status(404).json({ success: false, mensaje: 'Dispositivo no encontrado o no tienes permisos para eliminarlo' });
    }

    return res.status(200).json({
      success: true,
      mensaje: 'Dispositivo eliminado exitosamente'
    });

  } catch (error) {
    console.error('❌ Error en eliminarDispositivo:', error);
    return res.status(500).json({ success: false, mensaje: 'Error interno del servidor al intentar eliminar el dispositivo' });
  }
};

export const obtenerHistorialPredicciones = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const usuario_id = (req as any).user.id;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 200);

    const historial = await DispositivoModel.obtenerHistorialPredicciones(id as string, usuario_id, limit);

    return res.status(200).json({
      success: true,
      datos: historial
    });
  } catch (error) {
    console.error('Error en obtenerHistorialPredicciones:', error);
    return res.status(500).json({ success: false, mensaje: 'Error al obtener historial de predicciones' });
  }
};
