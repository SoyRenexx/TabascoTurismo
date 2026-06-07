-- Insertar Usuarios de Prueba (Contraseña para ambos: 'password123')
-- Hash de 'password123': $2b$10$E0yMg5pSDsUXoBSn8Ph/3uO/GANx/2fGr4VvqZX7F7YPBNzhkF/Ym
INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
('Administrador Tabasco', 'admin@tabascoturismo.gob.mx', '$2b$10$E0yMg5pSDsUXoBSn8Ph/3uO/GANx/2fGr4VvqZX7F7YPBNzhkF/Ym', 'admin'),
('Carlos Mendoza', 'cliente@gmail.com', '$2b$10$E0yMg5pSDsUXoBSn8Ph/3uO/GANx/2fGr4VvqZX7F7YPBNzhkF/Ym', 'cliente');


-- Insertar Destinos Turísticos
INSERT INTO destinos (titulo, descripcion, ubicacion, costo_estimado, categoria, es_destacado) VALUES
('Pantanos de Centla', 'La reserva de humedales más grande de Norteamérica. Un ecosistema impresionante cubierto de manglares, ríos y lagunas, hogar de más de 500 especies de flora y fauna. Ideal para el avistamiento de aves y paseos en lancha por sus canales.', 'Centla, Tabasco', 450.00, 'Ecoturismo', true),
('Ruta del Cacao al Chocolate', 'Recorrido histórico y sensorial por las haciendas cacaoteras más emblemáticas del estado en Comalcalco. Conoce el proceso de cultivo del cacao orgánico y la elaboración de chocolates finos, además de visitar la zona arqueológica de ladrillos cocidos.', 'Comalcalco, Tabasco', 600.00, 'Cultural y Gastronómico', true),
('Tapijulapa Pueblo Mágico', 'Pintoresco pueblo enclavado en la sierra tabasqueña, característico por sus casas blancas con techos de teja roja. Famoso por su artesanía tejida en mimbre y mutusay, así como por albergar la cascada de Villa Luz y las pozas de azufre.', 'Tacotalpa, Tabasco', 750.00, 'Aventura', true),
('Parque Museo La Venta', 'Impresionante museo al aire libre diseñado por el poeta Carlos Pellicer Cámara. Alberga majestuosas cabezas colosales y otras esculturas monumentales de la cultura Olmeca, dispuestas en una atmósfera de selva tropical a orillas de la Laguna de las Ilusiones.', 'Villahermosa, Tabasco', 150.00, 'Cultural', true),
('Agua Selva', 'Espectacular complejo ecoturístico en la sierra de Huimanguillo. Ofrece selva alta, arroyos cristalinos, y más de 10 cascadas impresionantes (como Las Flores y La Pava). Perfecto para senderismo, rappel, observación de aves y misticismo natural.', 'Huimanguillo, Tabasco', 900.00, 'Aventura y Ecoturismo', false),
('Grutas de Coconá', 'Monumento natural subterráneo con un recorrido de 500 metros iluminados de forma espectacular. Admira estalactitas y estalagmitas que forman figuras caprichosas como "La Catedral" o "El Monje", y el cenote interior con especies ciegas.', 'Teapa, Tabasco', 120.00, 'Aventura', false);

-- Insertar Imágenes para los Destinos (Para galería Pinterest con diferentes proporciones de alto y ancho)
INSERT INTO destinos_imagenes (destino_id, url_imagen, descripcion_imagen, ancho, alto) VALUES
-- Pantanos de Centla (ID 1)
(1, 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80', 'Lancha en los manglares de Centla', 600, 400),
(1, 'https://images.unsplash.com/photo-1500627869374-13ad993b0116?auto=format&fit=crop&w=600&q=80', 'Aves volando sobre el humedal', 600, 800), -- Vertical
(1, 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80', 'Atardecer en Tres Brazos', 600, 600),

-- Ruta del Cacao (ID 2)
(2, 'https://images.unsplash.com/photo-1587132137056-bfbf0166836e?auto=format&fit=crop&w=600&q=80', 'Frutos de cacao en el árbol', 600, 750), -- Vertical
(2, 'https://images.unsplash.com/photo-1548907040-4d42b52145ea?auto=format&fit=crop&w=600&q=80', 'Hacienda cacaotera tradicional', 600, 400),
(2, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80', 'Chocolate artesanal de Comalcalco', 600, 600),

-- Tapijulapa (ID 3)
(3, 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=600&q=80', 'Calles empedradas de Tapijulapa', 600, 900), -- Muy vertical
(3, 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=600&q=80', 'Cascada de Villa Luz', 600, 400),
(3, 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=600&q=80', 'Tejido artesanal en mimbre', 600, 600),

-- Parque Museo La Venta (ID 4)
(4, 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&w=600&q=80', 'Cabeza Olmeca Colosal', 600, 800), -- Vertical
(4, 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&q=80', 'Laguna de las Ilusiones', 600, 400),

-- Agua Selva (ID 5)
(5, 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=600&q=80', 'Cascadas en la selva', 600, 900), -- Vertical
(5, 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&w=600&q=80', 'Senderismo en Agua Selva', 600, 450),

-- Grutas de Coconá (ID 6)
(6, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', 'Interior iluminado de las grutas', 600, 600);

-- Insertar Categorías de Artesanías
INSERT INTO categorias_artesanias (nombre, descripcion) VALUES
('Alfarería y Barro', 'Productos moldeados a mano y cocidos al horno, inspirados en la tradición maya y olmeca.'),
('Fibras Naturales', 'Artículos tejidos a mano con mimbre, mutusay, palma y jacinto de agua (lirio).'),
('Madera y Labrado', 'Esculturas, utensilios y jícaras talladas artesanalmente con motivos regionales.'),
('Dulces y Alimentos', 'Chocolates finos, dulces tradicionales, conservas y salsas de chile amashito.');

-- Insertar Artesanías (Marketplace)
INSERT INTO artesanias (nombre, descripcion, precio, stock, categoria_id, url_imagen) VALUES
('Sombrero de Chontalpa (Palma)', 'Sombrero artesanal tejido a mano con fibras de palma natural por artesanos de la región chontal de Nacajuca. Fresco y tradicional.', 280.00, 45, 2, 'https://images.unsplash.com/photo-1533055640609-24b498dfd74c?auto=format&fit=crop&w=600&q=80'),
('Jícara Labrada Tradicional', 'Jícara obtenida del fruto del árbol de jícaro, secada y grabada meticulosamente a mano con diseños florales, animales y escenas de la vida de Tabasco.', 150.00, 30, 3, 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=600&q=80'),
('Cesta de Mutusay / Mimbre', 'Hermosa canasta decorativa tejida a mano con raíces de la planta mutusay por artesanos del Pueblo Mágico de Tapijulapa.', 350.00, 15, 2, 'https://images.unsplash.com/photo-1591081658714-f576fb7ea3ed?auto=format&fit=crop&w=600&q=80'),
('Chocolate de Comalcalco 70% Cacao', 'Barra de chocolate gourmet (100g) elaborado con cacao criollo orgánico cultivado y procesado de forma ancestral en las haciendas de Comalcalco.', 75.00, 120, 4, 'https://images.unsplash.com/photo-1548907040-4d42b52145ea?auto=format&fit=crop&w=600&q=80'),
('Cabeza Olmeca de Barro', 'Réplica detallada de la cabeza colosal olmeca elaborada a mano con barro rojo de la zona de Jalpa de Méndez. Ideal para decoración.', 190.00, 20, 1, 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=600&q=80'),
('Salsa de Chile Amashito', 'Deliciosa salsa picante elaborada con chile amashito silvestre, típico de Tabasco, y un toque de limón. Acompañamiento perfecto para mariscos y carnes.', 65.00, 80, 4, 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80');

-- Insertar Viajes y Tours
INSERT INTO viajes (destino_id, titulo, descripcion, precio, capacidad_maxima, duracion, fecha_salida) VALUES
(1, 'Aventura Ecoturística en Pantanos de Centla', 'Disfruta de un día completo explorando la reserva de biosfera. Incluye transportación, paseo guiado en lancha por Tres Brazos, entrada al museo del agua y comida típica a la orilla del río.', 950.00, 15, '1 Día (8 horas)', '2026-06-15'),
(2, 'Tour Cacao, Chocolate y Ruinas Mayas', 'Visita la majestuosa zona arqueológica de Comalcalco y luego adéntrate en una hacienda cacaotera para cosechar y preparar tu propio chocolate artesanal. Incluye cata guiada e almuerzo típico.', 1200.00, 20, '1 Día (9 horas)', '2026-06-20'),
(3, 'Fin de Semana Mágico en Tapijulapa y Villa Luz', 'Escápate a la sierra. Incluye hospedaje en cabañas rústicas, caminata guiada por el pueblo, visita a la casa museo de Tomás Garrido en Villa Luz, baño en pozas sulfurosas y descenso en lancha por el río Oxolotán.', 2500.00, 10, '2 Días / 1 Noche', '2026-06-27'),
(5, 'Ecoturismo Extremo en Agua Selva', 'Para los amantes de la aventura. Senderismo guiado por la selva alta, rappel al lado de la imponente cascada de Las Flores, y exploración de vestigios arqueológicos prehispánicos de Malpasito.', 1600.00, 8, '1 Día (10 horas)', '2026-07-04');
