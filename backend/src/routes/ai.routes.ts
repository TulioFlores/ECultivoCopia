import { Router } from 'express';
import { chatWithAI } from '../controllers/ai.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Endpoint: /api/ai/chat (Ahora con acceso a datos de usuario)
router.post('/chat', authMiddleware, chatWithAI);

export default router;

