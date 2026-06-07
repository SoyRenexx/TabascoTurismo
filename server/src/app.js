import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Configuración de CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middlewares globales
app.use(express.json());
app.use(cookieParser());

// Ruta base informativa
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'Servidor de TabascoTurismo funcionando correctamente.',
    timestamp: new Date()
  });
});

// Importar rutas (serán creadas en los siguientes pasos)
import authRoutes from './routes/auth.js';
import destinosRoutes from './routes/destinos.js';
import artesaniasRoutes from './routes/artesanias.js';
import usuarioRoutes from './routes/usuario.js';
import reservasRoutes from './routes/reservas.js';

app.use('/api/auth', authRoutes);
app.use('/api/destinos', destinosRoutes);
app.use('/api/artesanias', artesaniasRoutes);
app.use('/api/usuario', usuarioRoutes);
app.use('/api/reservas', reservasRoutes);

// Manejador global de errores
app.use((err, req, res, next) => {
  console.error('Error no controlado en el servidor:', err.stack);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Ocurrió un error inesperado en el servidor.'
  });
});

// Levantar el servidor
app.listen(PORT, () => {
  console.log(`Servidor de TabascoTurismo ejecutándose en: http://localhost:${PORT}`);
});

export default app;
