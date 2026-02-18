// src/routes/user.routes.ts
import { Router } from 'express';
import { registrarUsuario } from '../controllers/user.controller.js';

const router = Router();

// 📍 RUTA: Crear un nuevo usuario
// POST /api/usuarios/registro
router.post('/registro', registrarUsuario);

export default router;