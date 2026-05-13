import { Request, Response } from 'express';
import { EspecieModel } from '../models/Especie.model.js';

export const crearEspecie = async (req: Request, res: Response): Promise<void> => {
  try {
    const datos = req.body;

    // Validación básica: asegurarnos de que al menos manden los nombres
    if (!datos.nombre_cientifico || !datos.nombre_comun) {
      res.status(400).json({ 
        success: false,
        mensaje: 'Los campos nombre_cientifico y nombre_comun son obligatorios' 
      });
      return;
    }

    // Llamamos al modelo para insertar
    const nuevaEspecie = await EspecieModel.crearEspecie(datos);

    res.status(201).json({
      success: true,
      mensaje: 'Especie registrada con éxito',
      datos: nuevaEspecie
    });

  } catch (error) {
    console.error('Error al crear la especie:', error);
    res.status(500).json({ 
      success: false,
      mensaje: 'Error interno del servidor al registrar la especie' 
    });
  }
};

export const buscarEspecie = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nombre } = req.query;

    if (!nombre) {
      res.status(400).json({ success: false, mensaje: 'Falta el parámetro nombre' });
      return;
    }

    const especies = await EspecieModel.sugerirEspecies(nombre as string);

    res.status(200).json({
      success: true,
      datos: especies
    });

  } catch (error) {
    console.error('Error al buscar especie:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};