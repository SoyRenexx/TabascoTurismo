import express from 'express';
import { getArtesanias, getCategorias, getArtesaniaById, createArtesania, updateArtesania, deleteArtesania } from '../controllers/artesanias.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Rutas Públicas
router.get('/', getArtesanias);
router.get('/categorias', getCategorias);
router.get('/:id', getArtesaniaById);

// Rutas Administrativas
router.post('/', verifyToken, isAdmin, createArtesania);
router.put('/:id', verifyToken, isAdmin, updateArtesania);
router.delete('/:id', verifyToken, isAdmin, deleteArtesania);

export default router;
