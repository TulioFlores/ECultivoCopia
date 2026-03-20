import { Request, Response } from 'express';
import { EspecieModel } from '../models/Especie.model.js';

export const crearEspecie = async (req: Request, res: Response): Promise<void> => {
  try {
    const datos = req.body;

    // Validación básica: asegurarnos de que al menos manden los nombres
    if (!datos.nombre_cientifico || !datos.nombre_comun) {
      res.status(400).json({ 
        error: 'Los campos nombre_cientifico y nombre_comun son obligatorios' 
      });
      return;
    }

    // Llamamos al modelo para insertar
    const nuevaEspecie = await EspecieModel.crearEspecie(datos);

    res.status(201).json({
      mensaje: 'Especie registrada con éxito',
      datos: nuevaEspecie
    });

  } catch (error) {
    console.error('Error al crear la especie:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor al registrar la especie' 
    });
  }
};