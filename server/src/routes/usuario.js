import express from 'express';
import { 
  getFavoritos, addFavorito, removeFavorito, 
  getCarrito, addCarrito, updateCarrito, removeCarrito 
} from '../controllers/usuario.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación previa
router.use(verifyToken);

// Rutas de Favoritos
router.get('/favoritos', getFavoritos);
router.post('/favoritos', addFavorito);
router.delete('/favoritos/:id', removeFavorito);

// Rutas de Carrito
router.get('/carrito', getCarrito);
router.post('/carrito', addCarrito);
router.put('/carrito/:id', updateCarrito);
router.delete('/carrito/:id', removeCarrito);

export default router;
