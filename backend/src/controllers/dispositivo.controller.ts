import { Request, Response } from 'express';
import { DispositivoModel } from '../models/Dispositivo.model.js';
import mqttClient from '../config/mqtt.js';

export const obtenerDetallesDispositivo = async (req: Request, res: Response) => {
  try {
    // Obtenemos los parámetros desde la URL de la petición
    const { usuario_id, id } = req.params;

    if (!usuario_id || !id) {
      return res.status(400).json({ 
        error: 'Faltan parámetros requeridos (usuario_id o id del dispositivo)' 
      });
    }

    // Llamamos a nuestro modelo
    const dispositivo = await DispositivoModel.obtenerDetallePorUsuario(id as string | number, usuario_id as string | number);

    // Si el modelo retorna undefined, es que no existe o no le pertenece
    if (!dispositivo) {
      return res.status(404).json({ 
        error: 'Dispositivo no encontrado o no tienes permisos para verlo' 
      });
    }

    // Si todo salió bien, devolvemos los datos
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