-- Eliminar tablas si existen para permitir reinicialización
DROP TABLE IF EXISTS pagos CASCADE;
DROP TABLE IF EXISTS reservaciones CASCADE;
DROP TABLE IF EXISTS viajes CASCADE;
DROP TABLE IF EXISTS carrito_items CASCADE;
DROP TABLE IF EXISTS favoritos CASCADE;
DROP TABLE IF EXISTS artesanias CASCADE;
DROP TABLE IF EXISTS categorias_artesanias CASCADE;
DROP TABLE IF EXISTS destinos_imagenes CASCADE;
DROP TABLE IF EXISTS destinos CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- Tabla de Usuarios
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) DEFAULT 'cliente' CHECK (rol IN ('cliente', 'admin')),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Destinos Turísticos
CREATE TABLE destinos (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    ubicacion VARCHAR(150) NOT NULL,
    costo_estimado DECIMAL(10, 2) DEFAULT 0.00,
    categoria VARCHAR(50), -- ej. Aventura, Cultural, Gastronómico
    es_destacado BOOLEAN DEFAULT false,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Imágenes de Destinos (Para la galería tipo Pinterest)
CREATE TABLE destinos_imagenes (
    id SERIAL PRIMARY KEY,
    destino_id INT REFERENCES destinos(id) ON DELETE CASCADE,
    url_imagen TEXT NOT NULL,
    descripcion_imagen VARCHAR(255),
    ancho INT, -- Para el layout Pinterest
    alto INT
);

-- Categorías de Artesanías
CREATE TABLE categorias_artesanias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion VARCHAR(255)
);

-- Tabla de Artesanías (Marketplace)
CREATE TABLE artesanias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    categoria_id INT REFERENCES categorias_artesanias(id) ON DELETE SET NULL,
    url_imagen TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Favoritos del Marketplace
CREATE TABLE favoritos (
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    artesania_id INT REFERENCES artesanias(id) ON DELETE CASCADE,
    PRIMARY KEY (usuario_id, artesania_id)
);

-- Carrito de Compras
CREATE TABLE carrito_items (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    artesania_id INT REFERENCES artesanias(id) ON DELETE CASCADE,
    cantidad INT NOT NULL DEFAULT 1 CHECK (cantidad > 0),
    UNIQUE (usuario_id, artesania_id)
);

-- Viajes / Tours Disponibles para Reservación
CREATE TABLE viajes (
    id SERIAL PRIMARY KEY,
    destino_id INT REFERENCES destinos(id) ON DELETE CASCADE,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    capacidad_maxima INT NOT NULL,
    duracion VARCHAR(50) NOT NULL, -- ej. 3 días / 2 noches
    fecha_salida DATE NOT NULL,
    es_activo BOOLEAN DEFAULT true
);

-- Reservaciones de Viajes
CREATE TABLE reservaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE SET NULL,
    viaje_id INT REFERENCES viajes(id) ON DELETE RESTRICT,
    cantidad_personas INT NOT NULL CHECK (cantidad_personas > 0),
    total DECIMAL(10, 2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada')),
    fecha_reserva TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pagos
CREATE TABLE pagos (
    id SERIAL PRIMARY KEY,
    reservacion_id INT REFERENCES reservaciones(id) ON DELETE SET NULL,
    stripe_payment_intent_id VARCHAR(255) UNIQUE,
    monto DECIMAL(10, 2) NOT NULL,
    moneda VARCHAR(10) DEFAULT 'MXN',
    estado VARCHAR(50) NOT NULL, -- ej. succeeded, failed
    fecha_pago TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
