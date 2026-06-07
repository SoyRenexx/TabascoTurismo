import express from 'express';
import { getDestinos, getDestinoById, createDestino, updateDestino, deleteDestino } from '../controllers/destinos.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Rutas Públicas
router.get('/', getDestinos);
router.get('/:id', getDestinoById);

// Rutas Administrativas Protegidas
router.post('/', verifyToken, isAdmin, createDestino);
router.put('/:id', verifyToken, isAdmin, updateDestino);
router.delete('/:id', verifyToken, isAdmin, deleteDestino);

export default router;
