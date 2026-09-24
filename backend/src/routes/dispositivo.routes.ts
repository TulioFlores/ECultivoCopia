import { obtenerEstadoBombas } from '../controllers/dispositivo.controller.js';
import { Router } from 'express';
import automatizacionRoutes from './automatizacion.routes.js';
import { 
  obtenerDetallesDispositivo, 
  activarBomba, 
  registrarDispositivo, 
  listarDispositivos, 
  controlarLed, 
  actualizarImagenDispositivo, 
  controlarDispositivoBridge,
  configurarIntervaloDispositivo,
  eliminarDispositivo,
  obtenerParametrosOptimos,
  obtenerHistorialPredicciones
} from '../controllers/dispositivo.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateRequestInput, validateUuidParam } from '../middlewares/inputSecurity.middleware.js';
import multer from 'multer';
import { obtenerClimaCultivo, guardarUbicacionCultivo, climaLimiter } from '../controllers/clima.controller.js';

const upload = multer({ dest: 'uploads/' });
const router = Router();
router.use(automatizacionRoutes);
router.get('/:id/clima', authMiddleware, validateUuidParam('id'), climaLimiter, obtenerClimaCultivo);
router.put('/:id/ubicacion', authMiddleware, validateUuidParam('id'), climaLimiter, guardarUbicacionCultivo);

// Endpoint: GET /api/dispositivos (Listar plantas del usuario logueado)
router.get('/', authMiddleware, listarDispositivos);

// Endpoint: GET /api/dispositivos/:id (Detalle de una planta)
router.get('/:id', authMiddleware, validateUuidParam('id'), obtenerDetallesDispositivo);

// Endpoint: GET /api/dispositivos/:id/parametros-optimos (Valores óptimos por especie, solo lectura)
router.get('/:id/parametros-optimos', authMiddleware, validateUuidParam('id'), obtenerParametrosOptimos);

// Endpoint: GET /api/dispositivos/:id/predicciones (Historial de predicciones del ML)
router.get('/:id/predicciones', authMiddleware, validateUuidParam('id'), obtenerHistorialPredicciones);

// Endpoints de Control Remoto
router.post('/bomba', authMiddleware, activarBomba);
router.post('/led', authMiddleware, controlarLed);
router.post('/intervalo', authMiddleware, configurarIntervaloDispositivo);
router.get('/:id/control', authMiddleware, validateUuidParam('id'), obtenerEstadoBombas);
router.post('/:id/control', authMiddleware, validateUuidParam('id'), controlarDispositivoBridge);

// Endpoint: POST /api/dispositivos (Registro con imagen)
router.post('/', authMiddleware, upload.single('photo'), validateRequestInput, registrarDispositivo);

// Endpoint: PATCH /api/dispositivos/:id/imagen (Actualizar imagen)
router.patch('/:id/imagen', authMiddleware, validateUuidParam('id'), upload.single('photo'), validateRequestInput, actualizarImagenDispositivo);

// Endpoint: DELETE /api/dispositivos/:id
router.delete('/:id', authMiddleware, validateUuidParam('id'), eliminarDispositivo);

export default router;
