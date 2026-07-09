import express from 'express';
import { 
  getViajes, createReserva, crearIntentoPago, 
  confirmarReservaPago, getMisReservas, getTodasReservas, updateEstadoReserva, cancelarReservaUser
} from '../controllers/reservas.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Ruta Pública (ver catálogo de viajes/tours)
router.get('/viajes', getViajes);

// Rutas Privadas de Clientes
router.post('/', verifyToken, createReserva);
router.post('/crear-intento-pago', verifyToken, crearIntentoPago);
router.post('/confirmar-pago', verifyToken, confirmarReservaPago);
router.get('/mis-reservas', verifyToken, getMisReservas);
router.patch('/:id/cancelar', verifyToken, cancelarReservaUser);

// Rutas Administrativas
router.get('/admin', verifyToken, isAdmin, getTodasReservas);
router.patch('/:id/estado', verifyToken, isAdmin, updateEstadoReserva);

export default router;
