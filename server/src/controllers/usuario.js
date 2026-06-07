import { query } from '../config/db.js';

// --- FAVORITOS ---

// Obtener favoritos del usuario
export const getFavoritos = async (req, res) => {
  const usuario_id = req.user.id;

  const sql = `
    SELECT a.*, ca.nombre as categoria_nombre
    FROM favoritos f
    JOIN artesanias a ON f.artesania_id = a.id
    LEFT JOIN categorias_artesanias ca ON a.categoria_id = ca.id
    WHERE f.usuario_id = $1
    ORDER BY a.nombre ASC
  `;

  try {
    const result = await query(sql, [usuario_id]);
    res.json({
      status: 'success',
      favoritos: result.rows
    });
  } catch (error) {
    console.error('Error al obtener favoritos:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al obtener tus favoritos.'
    });
  }
};

// Agregar a favoritos
export const addFavorito = async (req, res) => {
  const usuario_id = req.user.id;
  const { artesania_id } = req.body;

  if (!artesania_id) {
    return res.status(400).json({
      status: 'error',
      message: 'El id de la artesanía es requerido.'
    });
  }

  try {
    // Insertar ignorando si ya existe duplicado
    await query(
      'INSERT INTO favoritos (usuario_id, artesania_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [usuario_id, artesania_id]
    );

    res.json({
      status: 'success',
      message: 'Artesanía agregada a favoritos correctamente.'
    });
  } catch (error) {
    console.error('Error al agregar favorito:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al agregar a favoritos.'
    });
  }
};

// Eliminar de favoritos
export const removeFavorito = async (req, res) => {
  const usuario_id = req.user.id;
  const { id } = req.params; // ID de la artesanía

  try {
    const result = await query(
      'DELETE FROM favoritos WHERE usuario_id = $1 AND artesania_id = $2 RETURNING *',
      [usuario_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El producto no estaba en tus favoritos.'
      });
    }

    res.json({
      status: 'success',
      message: 'Artesanía eliminada de favoritos correctamente.'
    });
  } catch (error) {
    console.error('Error al eliminar favorito:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al eliminar de favoritos.'
    });
  }
};


// --- CARRITO DE COMPRAS ---

// Obtener ítems del carrito
export const getCarrito = async (req, res) => {
  const usuario_id = req.user.id;

  const sql = `
    SELECT ci.id as carrito_item_id, ci.cantidad, a.*, ca.nombre as categoria_nombre
    FROM carrito_items ci
    JOIN artesanias a ON ci.artesania_id = a.id
    LEFT JOIN categorias_artesanias ca ON a.categoria_id = ca.id
    WHERE ci.usuario_id = $1
    ORDER BY ci.id ASC
  `;

  try {
    const result = await query(sql, [usuario_id]);
    res.json({
      status: 'success',
      carrito: result.rows
    });
  } catch (error) {
    console.error('Error al obtener carrito:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al obtener el carrito de compras.'
    });
  }
};

// Agregar ítem al carrito (o aumentar cantidad)
export const addCarrito = async (req, res) => {
  const usuario_id = req.user.id;
  const { artesania_id, cantidad } = req.body;
  const qty = cantidad || 1;

  if (!artesania_id) {
    return res.status(400).json({
      status: 'error',
      message: 'El id de la artesanía es requerido.'
    });
  }

  try {
    // Verificar si hay stock disponible antes de agregar
    const craftResult = await query('SELECT stock FROM artesanias WHERE id = $1', [artesania_id]);
    if (craftResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El producto no existe.'
      });
    }

    const stock = craftResult.rows[0].stock;
    if (stock < qty) {
      return res.status(400).json({
        status: 'error',
        message: `Stock insuficiente. Solo quedan ${stock} unidades disponibles.`
      });
    }

    // UPSERT: Insertar o sumar la cantidad si ya existe en el carrito
    const sql = `
      INSERT INTO carrito_items (usuario_id, artesania_id, cantidad)
      VALUES ($1, $2, $3)
      ON CONFLICT (usuario_id, artesania_id)
      DO UPDATE SET cantidad = LEAST(carrito_items.cantidad + EXCLUDED.cantidad, (SELECT stock FROM artesanias WHERE id = EXCLUDED.artesania_id))
      RETURNING *
    `;

    const result = await query(sql, [usuario_id, artesania_id, qty]);

    res.json({
      status: 'success',
      message: 'Producto añadido al carrito.',
      item: result.rows[0]
    });
  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al agregar el producto al carrito.'
    });
  }
};

// Actualizar cantidad de un ítem en el carrito
export const updateCarrito = async (req, res) => {
  const usuario_id = req.user.id;
  const { id } = req.params; // ID del registro en carrito_items
  const { cantidad } = req.body;

  if (!cantidad || cantidad < 1) {
    return res.status(400).json({
      status: 'error',
      message: 'La cantidad debe ser mayor o igual a 1.'
    });
  }

  try {
    // Validar stock del producto asociado
    const sqlCheck = `
      SELECT ci.usuario_id, a.stock 
      FROM carrito_items ci
      JOIN artesanias a ON ci.artesania_id = a.id
      WHERE ci.id = $1
    `;
    const checkResult = await query(sqlCheck, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El ítem del carrito no existe.'
      });
    }

    const { usuario_id: ownerId, stock } = checkResult.rows[0];

    // Verificar propiedad
    if (ownerId !== usuario_id) {
      return res.status(403).json({
        status: 'error',
        message: 'No tienes permiso para modificar este carrito.'
      });
    }

    // Verificar stock
    if (stock < cantidad) {
      return res.status(400).json({
        status: 'error',
        message: `No se puede actualizar. El stock máximo es de ${stock} unidades.`
      });
    }

    // Actualizar cantidad
    const result = await query(
      'UPDATE carrito_items SET cantidad = $1 WHERE id = $2 RETURNING *',
      [cantidad, id]
    );

    res.json({
      status: 'success',
      message: 'Cantidad actualizada correctamente.',
      item: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar carrito:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al actualizar el carrito.'
    });
  }
};

// Eliminar ítem del carrito
export const removeCarrito = async (req, res) => {
  const usuario_id = req.user.id;
  const { id } = req.params; // ID del registro en carrito_items

  try {
    const result = await query(
      'DELETE FROM carrito_items WHERE id = $1 AND usuario_id = $2 RETURNING *',
      [id, usuario_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El ítem del carrito no existe o no te pertenece.'
      });
    }

    res.json({
      status: 'success',
      message: 'Producto eliminado del carrito correctamente.'
    });
  } catch (error) {
    console.error('Error al eliminar del carrito:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al eliminar el producto del carrito.'
    });
  }
};
