// src/routes/user.routes.ts
import { Router } from 'express';
import { registrarUsuario, obtenerPerfil, actualizarPerfil } from '../controllers/user.controller.js';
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

export default router;