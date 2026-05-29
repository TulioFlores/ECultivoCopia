// src/routes/user.routes.ts
import { Router } from 'express';
import {
  registrarUsuario,
  obtenerPerfil,
  actualizarPerfil,
  actualizarPassword,
  obtenerEstadoMfa,
  configurarMfa,
  verificarMfa,
  deshabilitarMfa
} from '../controllers/user.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// 📍 RUTA: Crear un nuevo usuario
// POST /api/usuarios/registro
router.post('/registro', registrarUsuario);

// 📍 RUTA: Obtener perfil del usuario (Protegida)
// GET /api/usuarios/perfil
router.get('/perfil', authMiddleware, obtenerPerfil);

// 📍 RUTA: Actualizar perfil del usuario (Protegida)
// PUT /api/usuarios/perfil
router.put('/perfil', authMiddleware, actualizarPerfil);

// 📍 RUTA: Actualizar contraseña del usuario (Protegida)
// PUT /api/usuarios/password
router.put('/password', authMiddleware, actualizarPassword);

router.get('/mfa/status', authMiddleware, obtenerEstadoMfa);
router.post('/mfa/setup', authMiddleware, configurarMfa);
router.post('/mfa/verify', authMiddleware, verificarMfa);
router.post('/mfa/disable', authMiddleware, deshabilitarMfa);

export default router;
