import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { generateToken } from '../middleware/auth.js';

// Registrar un nuevo usuario
export const register = async (req, res) => {
  const { nombre, email, password } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({
      status: 'error',
      message: 'Todos los campos (nombre, email, password) son requeridos.'
    });
  }

  try {
    // Verificar si el correo ya existe
    const existingUser = await query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'El correo electrónico ya está registrado.'
      });
    }

    // Cifrar la contraseña
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insertar usuario (por defecto rol 'cliente')
    const newUser = await query(
      'INSERT INTO usuarios (nombre, email, password_hash) VALUES ($1, $2, $3) RETURNING id, nombre, email, rol',
      [nombre, email, passwordHash]
    );

    const user = newUser.rows[0];

    // Generar token y establecer la cookie
    generateToken(res, user);

    res.status(201).json({
      status: 'success',
      message: 'Usuario registrado correctamente.',
      user
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error al registrar el usuario en el servidor.'
    });
  }
};

// Iniciar sesión
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      status: 'error',
      message: 'El email y el password son requeridos.'
    });
  }

  try {
    // Buscar usuario en base de datos
    const userResult = await query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Correo electrónico o contraseña incorrectos.'
      });
    }

    const user = userResult.rows[0];

    // Comparar contraseñas
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({
        status: 'error',
        message: 'Correo electrónico o contraseña incorrectos.'
      });
    }

    // Generar token y establecer la cookie
    generateToken(res, user);

    res.json({
      status: 'success',
      message: 'Sesión iniciada con éxito.',
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol
      }
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error al iniciar sesión en el servidor.'
    });
  }
};

// Cerrar sesión
export const logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  
  res.json({
    status: 'success',
    message: 'Sesión cerrada con éxito.'
  });
};

// Obtener datos del usuario logueado
export const getMe = async (req, res) => {
  try {
    // req.user ya está disponible por el middleware verifyToken
    const userResult = await query('SELECT id, nombre, email, rol FROM usuarios WHERE id = $1', [req.user.id]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Usuario no encontrado.'
      });
    }

    res.json({
      status: 'success',
      user: userResult.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al obtener perfil del usuario.'
    });
  }
};
