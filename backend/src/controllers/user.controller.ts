// src/controllers/user.controller.ts
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { UserModel } from '../models/User.model.js';

const isValidPassword = (password: string): boolean => {
  // Longitud minima de 10 caracteres
  if (password.length < 10) return false;
  // Contenga al menos una mayuscula
  if (!/[A-Z]/.test(password)) return false;
  // Contener al menos una minuscula
  if (!/[a-z]/.test(password)) return false;
  // Contener al menos un numero
  if (!/[0-9]/.test(password)) return false;
  // Contener al menos un caracter especial
  if (!/[^A-Za-z0-9]/.test(password)) return false;
  // Que un caracter no se repita mas de 3 veces consecutivas
  if (/(.)\1{3,}/.test(password)) return false;
  return true;
};

export const registrarUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Extraemos los campos (incluyendo apellidos) que vienen del frontend
    const {
      nombre,
      apellido_paterno,
      apellido_materno,
      email,
      password_hash
    } = req.body;

    // 2. Validación: Verificamos que no falte ningún dato esencial
    if (!nombre || !email || !password_hash) {
      res.status(400).json({
        success: false,
        mensaje: 'El nombre, correo y contraseña son obligatorios'
      });
      return;
    }

    // 2.1 Validación de fortaleza de contraseña
    if (!isValidPassword(password_hash)) {
      res.status(400).json({
        success: false,
        mensaje: 'La contraseña no cumple con los requisitos mínimos de seguridad: al menos 10 caracteres, una mayúscula, una minúscula, un número, un carácter especial y no repetir caracteres más de 3 veces seguidas.'
      });
      return;
    }

    // 3. Verificamos duplicados
    const usuarioExistente = await UserModel.buscarPorCorreo(email);

    if (usuarioExistente) {
      // ⚠️ Aquí es donde (más adelante) conectarás tu servicio de correos
      // para enviarle un email diciendo: "Ya tienes una cuenta con nosotros".
      // enviarCorreoDeCuentaExistente(email);

      // Respondemos al frontend simulando un éxito para no revelar información
      res.status(200).json({
        success: true,
        mensaje: 'Si el correo es válido, recibirás instrucciones para continuar.'
      });
      return;
    }

    // 4. Encriptación de contraseña
    const saltRounds = 10;
    const passwordHashed = await bcrypt.hash(password_hash, saltRounds);

    // 5. Guardamos en la base de datos pasando los 5 parámetros requeridos
    const nuevoUsuario = await UserModel.crearUsuario(
      nombre,
      apellido_paterno,
      apellido_materno,
      email,
      passwordHashed
    );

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

export const actualizarPerfil = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    const { nombre, apellido_paterno, apellido_materno, email } = req.body;

    if (!nombre || !email) {
      res.status(400).json({ success: false, mensaje: 'El nombre y correo son obligatorios' });
      return;
    }

    const usuarioActualizado = await UserModel.actualizarUsuario(
      userId,
      nombre,
      apellido_paterno,
      apellido_materno,
      email
    );

    res.status(200).json({
      success: true,
      mensaje: 'Perfil actualizado exitosamente',
      datos: usuarioActualizado
    });

  } catch (error) {
    console.error('❌ Error actualizando perfil:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const obtenerPerfil = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Obtener el ID del usuario desde req.user (adjuntado por el middleware)
    const userId = (req as any).user?.id;

    if (!userId) {
      res.status(401).json({ success: false, mensaje: 'No autorizado' });
      return;
    }

    // 2. Buscar al usuario en la base de datos
    const usuario = await UserModel.buscarPorId(userId);

    if (!usuario) {
      res.status(404).json({ success: false, mensaje: 'Usuario no encontrado' });
      return;
    }

    // 3. Responder con los datos del perfil
    res.status(200).json({
      success: true,
      datos: usuario
    });

  } catch (error) {
    console.error('❌ Error obteniendo perfil:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};