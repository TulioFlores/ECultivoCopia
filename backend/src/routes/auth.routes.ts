import { Router } from 'express';
import { loginUsuario } from '../controllers/auth.controller.js';

const router = Router();

// Endpoint: POST /api/auth/login
router.post('/login', loginUsuario);

export default router;