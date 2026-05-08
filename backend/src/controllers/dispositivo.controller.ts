import { Request, Response } from 'express';
import { DispositivoModel } from '../models/Dispositivo.model.js';
import { EspecieModel } from '../models/Especie.model.js';
import mqttClient from '../config/mqtt.js';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs/promises';

export const obtenerDetallesDispositivo = async (req: Request, res: Response) => {
  try {
    const { usuario_id, id } = req.params;

    if (!usuario_id || !id) {
      return res.status(400).json({
        error: 'Faltan parámetros requeridos (usuario_id o id del dispositivo)'
      });
    }

    const dispositivo = await DispositivoModel.obtenerDetallePorUsuario(id as string | number, usuario_id as string | number);

    if (!dispositivo) {
      return res.status(404).json({
        error: 'Dispositivo no encontrado o no tienes permisos para verlo'
      });
    }

    return res.status(200).json({
      mensaje: 'Datos recuperados con éxito',
      datos: dispositivo
    });

  } catch (error) {
    console.error('Error en obtenerDetallesDispositivo:', error);
    return res.status(500).json({
      error: 'Error interno del servidor al obtener el dispositivo'
    });
  }
};

export const listarDispositivos = async (req: Request, res: Response) => {
  try {
    const { usuario_id } = req.params;
    const dispositivos = await DispositivoModel.listarPorUsuario(usuario_id);
    return res.status(200).json({ datos: dispositivos });
  } catch (error) {
    console.error('Error en listarDispositivos:', error);
    return res.status(500).json({ error: 'Error interno' });
  }
};

export const activarBomba = async (req: Request, res: Response) => {
  const { estado, mac_address } = req.body;

  if (!mac_address) {
    return res.status(400).json({ error: "Falta mac_address del dispositivo" });
  }

  const topic = `cultivo/bomba/${mac_address}`;
  const mensaje = JSON.stringify({ bomba: estado });

  mqttClient.publish(topic, mensaje, (err) => {
    if (err) {
      console.error('Error al enviar comando MQTT:', err);
      return res.status(500).json({ error: "Error al enviar el comando a la bomba" });
    }
    console.log(`💧 Comando de bomba enviado: ${mensaje} al tópico ${topic}`);
    return res.json({ message: `Comando ${estado} enviado a la bomba exitosamente` });
  });
};

export const controlarLed = async (req: Request, res: Response) => {
  const { estado, mac_address } = req.body;

  if (!mac_address || !['ON', 'OFF'].includes(estado)) {
    return res.status(400).json({ error: 'Parámetros inválidos (mac_address o estado)' });
  }

  // Usamos un tópico específico por dispositivo para evitar prender todos los LEDs a la vez
  const topic = `cultivo/led/${mac_address}`;

  mqttClient.publish(topic, estado, (err) => {
    if (err) {
      console.error('Error al publicar MQTT para LED:', err);
      return res.status(500).json({ error: 'Error al publicar comando LED' });
    }
    console.log(`💡 LED ${estado} → ${mac_address} en tópico ${topic}`);
    return res.status(200).json({ message: `LED ${estado} enviado con éxito` });
  });
};

export const controlarDispositivoBridge = async (req: Request, res: Response) => {
  const { mac_address, accion } = req.body; 

  if (!mac_address || !accion) {
    return res.status(400).json({ error: 'Faltan parámetros: mac_address o accion' });
  }

  const topic = `cultivo/actuadores/${mac_address}`;
  
  mqttClient.publish(topic, accion, (err) => {
    if (err) {
      console.error('Error al publicar MQTT:', err);
      return res.status(500).json({ error: 'Error al enviar comando al dispositivo' });
    }
    console.log(`📤 Comando [${accion}] enviado a [${mac_address}] vía MQTT`);
    return res.status(200).json({ mensaje: "Orden enviada exitosamente" });
  });
};


export const registrarDispositivo = async (req: Request, res: Response) => {
  try {
    const { alias, especie_nombre, nombre_cientifico, mac_address } = req.body;
    const usuario_id = (req as any).user.id;
    let image_url = null;

    if (!alias || !especie_nombre) {
      return res.status(400).json({ error: 'Alias y nombre de especie son obligatorios' });
    }

    // 1. Manejar la imagen con Cloudinary si existe
    // ... (bloque cloudinary omitido para brevedad en el match, pero se mantiene)
    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'ecultivo/plantas',
        });
        image_url = result.secure_url;
      } catch (uploadError: any) {
        console.error('Error al subir a Cloudinary:', uploadError);
        // Intentar borrar archivo temporal antes de fallar
        try { await fs.unlink(req.file!.path); } catch (e) { }
        return res.status(401).json({
          error: 'Error de autenticación con Cloudinary. Revisa tu cloud_name en el .env'
        });
      } finally {
        // Borrar archivo temporal siempre que exista
        try {
          if (req.file) await fs.unlink(req.file.path);
        } catch (unlinkError) {
          console.error('Error al borrar archivo temporal:', unlinkError);
        }
      }
    }

    // 2. Buscar o crear la especie
    let especie = await EspecieModel.obtenerPorNombre(especie_nombre);
    if (!especie) {
      // Si la especie no existe, la creamos con los datos del frontend
      especie = await EspecieModel.crearEspecie({
        nombre_comun: especie_nombre,
        nombre_cientifico: nombre_cientifico || especie_nombre
      });
    }

    // 3. Crear el dispositivo
    const mac = mac_address;

    const nuevoDispositivo = await DispositivoModel.crear({
      mac_address: mac,
      alias,
      usuario_id,
      especie_id: especie.id,
      image_url
    });

    return res.status(201).json({
      mensaje: 'Planta registrada exitosamente',
      datos: nuevoDispositivo
    });

  } catch (error) {
    console.error('Error en registrarDispositivo:', error);
    return res.status(500).json({ error: 'Error interno al registrar la planta' });
  }
};

export const actualizarImagenDispositivo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const usuario_id = (req as any).user.id;
    let image_url = null;

    if (!req.file) {
      return res.status(400).json({ error: 'No se proporcionó ninguna imagen' });
    }

    // 1. Subir a Cloudinary
    try {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'ecultivo/plantas',
      });
      image_url = result.secure_url;
    } catch (uploadError: any) {
      console.error('Error al subir a Cloudinary:', uploadError);
      return res.status(500).json({ error: 'Error al subir la imagen a la nube' });
    } finally {
      // Borrar archivo temporal
      try {
        if (req.file) await fs.unlink(req.file.path);
      } catch (e) { }
    }

    // 2. Actualizar en BD
    const dispositivo = await DispositivoModel.actualizarImagen(id, usuario_id, image_url);

    if (!dispositivo) {
      return res.status(404).json({ error: 'Dispositivo no encontrado o no tienes permisos' });
    }

    return res.status(200).json({
      mensaje: 'Imagen actualizada exitosamente',
      image_url: dispositivo.image_url
    });

  } catch (error) {
    console.error('Error en actualizarImagenDispositivo:', error);
    return res.status(500).json({ error: 'Error interno del servidor al actualizar la imagen' });
  }
};