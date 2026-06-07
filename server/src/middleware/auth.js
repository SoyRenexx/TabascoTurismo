import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_tabasco_turismo_2026';

// Generar Token JWT
export const generateToken = (res, user) => {
  const token = jwt.sign(
    { id: user.id, email: user.email, rol: user.rol, nombre: user.nombre },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  // Guardar en cookie HTTP-Only para mayor seguridad contra XSS
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // true solo en producción con HTTPS
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 días en milisegundos
  });

  return token;
};

// Verificar Token JWT en peticiones protegidas
export const verifyToken = (req, res, next) => {
  // Buscar token en cookies o cabeceras
  let token = req.cookies.token;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Acceso denegado. No se proporcionó token de autenticación.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      status: 'error',
      message: 'Token de autenticación inválido o expirado.'
    });
  }
};

// Middleware para restringir acceso solo a Administradores
export const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      status: 'error',
      message: 'Usuario no autenticado.'
    });
  }

  if (req.user.rol !== 'admin') {
    return res.status(403).json({
      status: 'error',
      message: 'Acceso restringido. Se requieren privilegios de administrador.'
    });
  }

  next();
};
