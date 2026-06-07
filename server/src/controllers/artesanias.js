import { query } from '../config/db.js';

// Obtener catálogo de artesanías (soporta búsqueda, filtrado por categoría y ordenamiento)
export const getArtesanias = async (req, res) => {
  const { categoria_id, buscar, ordenar } = req.query;

  let sql = `
    SELECT a.*, ca.nombre as categoria_nombre
    FROM artesanias a
    LEFT JOIN categorias_artesanias ca ON a.categoria_id = ca.id
  `;

  const params = [];
  const conditions = [];

  if (categoria_id) {
    params.push(categoria_id);
    conditions.push(`a.categoria_id = $${params.length}`);
  }

  if (buscar) {
    params.push(`%${buscar}%`);
    conditions.push(`(a.nombre ILIKE $${params.length} OR a.descripcion ILIKE $${params.length})`);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  // Ordenar por precio, fecha o relevancia
  if (ordenar === 'precio_asc') {
    sql += ' ORDER BY a.precio ASC';
  } else if (ordenar === 'precio_desc') {
    sql += ' ORDER BY a.precio DESC';
  } else {
    sql += ' ORDER BY a.id DESC'; // Más recientes por defecto
  }

  try {
    const result = await query(sql, params);
    res.json({
      status: 'success',
      artesanias: result.rows
    });
  } catch (error) {
    console.error('Error al obtener artesanías:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al cargar el catálogo del Marketplace.'
    });
  }
};

// Obtener categorías de artesanías
export const getCategorias = async (req, res) => {
  try {
    const result = await query('SELECT * FROM categorias_artesanias ORDER BY nombre ASC');
    res.json({
      status: 'success',
      categorias: result.rows
    });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al cargar las categorías del Marketplace.'
    });
  }
};

// Obtener una artesanía por ID
export const getArtesaniaById = async (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT a.*, ca.nombre as categoria_nombre
    FROM artesanias a
    LEFT JOIN categorias_artesanias ca ON a.categoria_id = ca.id
    WHERE a.id = $1
  `;

  try {
    const result = await query(sql, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El producto artesanal no existe.'
      });
    }

    res.json({
      status: 'success',
      artesania: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al obtener la artesanía.'
    });
  }
};

// Crear una nueva artesanía (ADMIN)
export const createArtesania = async (req, res) => {
  const { nombre, descripcion, precio, stock, categoria_id, url_imagen } = req.body;

  if (!nombre || !descripcion || precio === undefined || stock === undefined) {
    return res.status(400).json({
      status: 'error',
      message: 'Los campos nombre, descripcion, precio y stock son obligatorios.'
    });
  }

  try {
    const sql = `
      INSERT INTO artesanias (nombre, descripcion, precio, stock, categoria_id, url_imagen)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const params = [nombre, descripcion, precio, stock, categoria_id || null, url_imagen || null];
    const result = await query(sql, params);

    res.status(201).json({
      status: 'success',
      message: 'Artesanía añadida con éxito al catálogo.',
      artesania: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear artesanía:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al intentar agregar la artesanía.'
    });
  }
};

// Actualizar una artesanía (ADMIN)
export const updateArtesania = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, stock, categoria_id, url_imagen } = req.body;

  try {
    // Verificar existencia
    const checkResult = await query('SELECT * FROM artesanias WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'La artesanía a actualizar no existe.'
      });
    }

    const sql = `
      UPDATE artesanias
      SET nombre = COALESCE($1, nombre),
          descripcion = COALESCE($2, descripcion),
          precio = COALESCE($3, precio),
          stock = COALESCE($4, stock),
          categoria_id = COALESCE($5, categoria_id),
          url_imagen = COALESCE($6, url_imagen)
      WHERE id = $7
      RETURNING *
    `;
    const params = [nombre, descripcion, precio, stock, categoria_id, url_imagen, id];
    const result = await query(sql, params);

    res.json({
      status: 'success',
      message: 'Artesanía actualizada correctamente.',
      artesania: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar artesanía:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al intentar actualizar la artesanía.'
    });
  }
};

// Eliminar una artesanía (ADMIN)
export const deleteArtesania = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await query('DELETE FROM artesanias WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'La artesanía no existe o ya fue eliminada.'
      });
    }

    res.json({
      status: 'success',
      message: 'Artesanía eliminada correctamente del Marketplace.'
    });
  } catch (error) {
    console.error('Error al eliminar artesanía:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al intentar eliminar la artesanía.'
    });
  }
};
