import { Router } from 'express';
import { chatWithAI } from '../controllers/ai.controller.js';
import { optionalAuthMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Endpoint: /api/ai/chat (Ahora con acceso a datos de usuario si está logueado, o sin datos en landing)
router.post('/chat', optionalAuthMiddleware, chatWithAI);

export default router;

