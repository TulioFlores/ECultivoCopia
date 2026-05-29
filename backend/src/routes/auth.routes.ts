import { Router } from 'express';
import {
  callbackGoogle,
  completarMfaGoogle,
  iniciarLoginGoogle,
  loginUsuario,
  logoutUsuario,
  solicitarCambioPassword,
  restablecerPassword
} from '../controllers/auth.controller.js';
import { loginLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();

// Endpoints: /api/auth/...
router.post('/login', loginLimiter, loginUsuario);
router.get('/google', iniciarLoginGoogle);
router.get('/google/callback', callbackGoogle);
router.post('/google/mfa', loginLimiter, completarMfaGoogle);
router.post('/logout', logoutUsuario);
router.post('/forgot-password', loginLimiter, solicitarCambioPassword);
router.post('/reset-password', restablecerPassword);

export default router;
