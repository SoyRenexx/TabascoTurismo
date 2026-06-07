import { query } from '../config/db.js';

// Obtener todos los destinos con sus galerías de fotos agrupadas
export const getDestinos = async (req, res) => {
  const { categoria, es_destacado } = req.query;
  let sql = `
    SELECT d.*, 
           COALESCE(
             json_agg(
               json_build_object(
                 'id', di.id, 
                 'url_imagen', di.url_imagen, 
                 'descripcion_imagen', di.descripcion_imagen,
                 'ancho', di.ancho,
                 'alto', di.alto
               )
             ) FILTER (WHERE di.id IS NOT NULL), '[]'
           ) as imagenes
    FROM destinos d
    LEFT JOIN destinos_imagenes di ON d.id = di.destino_id
  `;
  
  const params = [];
  const conditions = [];

  if (categoria) {
    params.push(categoria);
    conditions.push(`d.categoria = $${params.length}`);
  }

  if (es_destacado) {
    params.push(es_destacado === 'true');
    conditions.push(`d.es_destacado = $${params.length}`);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' GROUP BY d.id ORDER BY d.id DESC';

  try {
    const result = await query(sql, params);
    res.json({
      status: 'success',
      destinos: result.rows
    });
  } catch (error) {
    console.error('Error al obtener destinos:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al obtener los destinos turísticos.'
    });
  }
};

// Obtener un destino específico por ID
export const getDestinoById = async (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT d.*, 
           COALESCE(
             json_agg(
               json_build_object(
                 'id', di.id, 
                 'url_imagen', di.url_imagen, 
                 'descripcion_imagen', di.descripcion_imagen,
                 'ancho', di.ancho,
                 'alto', di.alto
               )
             ) FILTER (WHERE di.id IS NOT NULL), '[]'
           ) as imagenes
    FROM destinos d
    LEFT JOIN destinos_imagenes di ON d.id = di.destino_id
    WHERE d.id = $1
    GROUP BY d.id
  `;

  try {
    const result = await query(sql, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El destino turístico no existe.'
      });
    }

    res.json({
      status: 'success',
      destino: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener el destino:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al obtener el destino turístico.'
    });
  }
};

// Crear un nuevo destino (ADMIN)
export const createDestino = async (req, res) => {
  const { titulo, descripcion, ubicacion, costo_estimado, categoria, es_destacado, imagenes } = req.body;

  if (!titulo || !descripcion || !ubicacion) {
    return res.status(400).json({
      status: 'error',
      message: 'Los campos titulo, descripcion y ubicacion son obligatorios.'
    });
  }

  try {
    // Insertar el destino en la base de datos
    const sqlDestino = `
      INSERT INTO destinos (titulo, descripcion, ubicacion, costo_estimado, categoria, es_destacado)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const paramsDestino = [
      titulo,
      descripcion,
      ubicacion,
      costo_estimado || 0.00,
      categoria || 'General',
      es_destacado === true || es_destacado === 'true'
    ];

    const resultDestino = await query(sqlDestino, paramsDestino);
    const destinoCreado = resultDestino.rows[0];

    // Insertar imágenes si se proporcionaron
    const imagenesCreadas = [];
    if (imagenes && Array.isArray(imagenes) && imagenes.length > 0) {
      for (const img of imagenes) {
        const sqlImg = `
          INSERT INTO destinos_imagenes (destino_id, url_imagen, descripcion_imagen, ancho, alto)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `;
        // Ancho y alto por defecto para el layout Pinterest (ej: 600x400 landscape, 600x800 portrait)
        const ancho = img.ancho || 600;
        const alto = img.alto || (Math.random() > 0.5 ? 400 : 800);
        
        const resultImg = await query(sqlImg, [
          destinoCreado.id,
          img.url_imagen,
          img.descripcion_imagen || titulo,
          ancho,
          alto
        ]);
        imagenesCreadas.push(resultImg.rows[0]);
      }
    }

    res.status(201).json({
      status: 'success',
      message: 'Destino creado correctamente.',
      destino: {
        ...destinoCreado,
        imagenes: imagenesCreadas
      }
    });
  } catch (error) {
    console.error('Error al crear el destino:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al intentar crear el destino turístico.'
    });
  }
};

// Actualizar un destino existente (ADMIN)
export const updateDestino = async (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion, ubicacion, costo_estimado, categoria, es_destacado, imagenes } = req.body;

  try {
    // Verificar si existe el destino
    const checkDestino = await query('SELECT * FROM destinos WHERE id = $1', [id]);
    if (checkDestino.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El destino turístico a actualizar no existe.'
      });
    }

    // Actualizar datos del destino
    const sqlUpdate = `
      UPDATE destinos
      SET titulo = COALESCE($1, titulo),
          descripcion = COALESCE($2, descripcion),
          ubicacion = COALESCE($3, ubicacion),
          costo_estimado = COALESCE($4, costo_estimado),
          categoria = COALESCE($5, categoria),
          es_destacado = COALESCE($6, es_destacado)
      WHERE id = $7
      RETURNING *
    `;
    const paramsUpdate = [
      titulo,
      descripcion,
      ubicacion,
      costo_estimado,
      categoria,
      es_destacado,
      id
    ];

    const resultUpdate = await query(sqlUpdate, paramsUpdate);
    const destinoActualizado = resultUpdate.rows[0];

    // Si se envían nuevas imágenes, eliminar las anteriores y guardar las nuevas
    if (imagenes && Array.isArray(imagenes)) {
      await query('DELETE FROM destinos_imagenes WHERE destino_id = $1', [id]);
      
      const imagenesActualizadas = [];
      for (const img of imagenes) {
        const sqlImg = `
          INSERT INTO destinos_imagenes (destino_id, url_imagen, descripcion_imagen, ancho, alto)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `;
        const ancho = img.ancho || 600;
        const alto = img.alto || (Math.random() > 0.5 ? 400 : 800);

        const resultImg = await query(sqlImg, [
          id,
          img.url_imagen,
          img.descripcion_imagen || destinoActualizado.titulo,
          ancho,
          alto
        ]);
        imagenesActualizadas.push(resultImg.rows[0]);
      }
      destinoActualizado.imagenes = imagenesActualizadas;
    } else {
      // Devolver imágenes existentes
      const currentImgs = await query('SELECT * FROM destinos_imagenes WHERE destino_id = $1', [id]);
      destinoActualizado.imagenes = currentImgs.rows;
    }

    res.json({
      status: 'success',
      message: 'Destino actualizado correctamente.',
      destino: destinoActualizado
    });
  } catch (error) {
    console.error('Error al actualizar el destino:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al intentar actualizar el destino turístico.'
    });
  }
};

// Eliminar un destino turístico (ADMIN)
export const deleteDestino = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await query('DELETE FROM destinos WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El destino turístico no existe o ya fue eliminado.'
      });
    }

    res.json({
      status: 'success',
      message: 'Destino turístico eliminado con éxito.'
    });
  } catch (error) {
    console.error('Error al eliminar el destino:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al intentar eliminar el destino turístico.'
    });
  }
};
