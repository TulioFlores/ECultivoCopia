// src/controllers/user.controller.ts
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { UserModel } from '../models/User.model.js';

export const registrarUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Extraemos los datos que envía el frontend en el "body" de la petición
    const { nombre, email, password_hash } = req.body;

    // 2. Validación básica: Que no envíen campos vacíos
    if (!nombre || !email || !password_hash) {
      res.status(400).json({ success: false, mensaje: 'Todos los campos son obligatorios' });
      return;
    }

    // 3. Verificamos que el correo no esté en uso
    const usuarioExistente = await UserModel.buscarPorCorreo(email);
    if (usuarioExistente) {
      res.status(409).json({ success: false, mensaje: 'El correo ya está registrado' });
      return;
    }

    // 4. 🔐 ENCRIPTACIÓN DE CONTRASEÑA (Magia de bcrypt)
    // El "10" es el costo (salt rounds). Es el balance perfecto entre seguridad y velocidad.
    const saltRounds = 10;
    const passwordHashed = await bcrypt.hash(password_hash, saltRounds);

    // 5. Guardamos en la base de datos
    const nuevoUsuario = await UserModel.crearUsuario(nombre, email, passwordHashed);

    // 6. Respondemos con éxito
    res.status(201).json({
      success: true,
      mensaje: 'Usuario creado exitosamente',
      datos: nuevoUsuario
    });

  } catch (error) {
    console.error('❌ Error registrando usuario:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};