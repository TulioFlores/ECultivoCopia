import { Router } from 'express';
import { loginUsuario, logoutUsuario, solicitarCambioPassword, restablecerPassword } from '../controllers/auth.controller.js';

const router = Router();

// Endpoints: /api/auth/...
router.post('/login', loginUsuario);
router.post('/logout', logoutUsuario);
router.post('/forgot-password', solicitarCambioPassword);
router.post('/reset-password', restablecerPassword);

export default router;