import rateLimit from 'express-rate-limit';

// Limitador para el inicio de sesión (prevenir fuerza bruta)
export const loginLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutos
    max: 10, // Limitar cada IP a 10 intentos de login por 'window'
    message: {
        success: false,
        mensaje: 'Demasiados intentos de inicio de sesión. Por favor, intenta de nuevo en 10 minutos.'
    },
    standardHeaders: true, // Retorna info del límite en los headers 'RateLimit-*'
    legacyHeaders: false, // Desactiva los headers 'X-RateLimit-*'
    statusCode: 429, // Código de estado explícito
});

// Limitador general para otras rutas (opcional, para evitar spam)
export const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minuto
    max: 100, // 100 peticiones por minuto
    message: {
        success: false,
        mensaje: 'Demasiadas peticiones desde esta IP, por favor intenta más tarde.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    statusCode: 429,
});

// Limitador para reentrenamiento: 1 cada 30 minutos por usuario
export const retrainLimiter = rateLimit({
    windowMs: 30 * 60 * 1000,
    max: 1,
    keyGenerator: (req) => {
        const user = (req as any).user;
        return user?.id || req.ip;
    },
    message: {
        success: false,
        mensaje: 'Solo puedes reentrenar una vez cada 30 minutos. Intenta más tarde.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    statusCode: 429,
});
