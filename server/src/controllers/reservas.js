import Stripe from 'stripe';
import { query } from '../config/db.js';

// Inicializar Stripe (con llave mock de fallback)
const stripeKey = process.env.STRIPE_SECRET_KEY || 'sk_test_mock_key';
const stripe = new Stripe(stripeKey);

// Obtener todos los viajes / tours disponibles y calcular cupos restantes
export const getViajes = async (req, res) => {
  const sql = `
    SELECT v.*, d.titulo as destino_titulo, d.ubicacion as destino_ubicacion,
           (SELECT url_imagen FROM destinos_imagenes WHERE destino_id = d.id LIMIT 1) as destino_imagen,
           CAST(v.capacidad_maxima - COALESCE(SUM(r.cantidad_personas) FILTER (WHERE r.estado = 'confirmada'), 0) AS INT) as cupo_disponible
    FROM viajes v
    JOIN destinos d ON v.destino_id = d.id
    LEFT JOIN reservaciones r ON v.id = r.viaje_id
    GROUP BY v.id, d.id, d.titulo, d.ubicacion
    ORDER BY v.fecha_salida ASC
  `;

  try {
    const result = await query(sql);
    res.json({
      status: 'success',
      viajes: result.rows
    });
  } catch (error) {
    console.error('Error al obtener viajes:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al cargar los tours disponibles.'
    });
  }
};

// Crear una reserva (inicialmente con estado 'pendiente')
export const createReserva = async (req, res) => {
  const usuario_id = req.user.id;
  const { viaje_id, cantidad_personas } = req.body;

  if (!viaje_id || !cantidad_personas || cantidad_personas < 1) {
    return res.status(400).json({
      status: 'error',
      message: 'El id del viaje y la cantidad de personas (mayor a 0) son obligatorios.'
    });
  }

  try {
    // 1. Obtener detalles del viaje y verificar cupo disponible
    const sqlViaje = `
      SELECT v.*, 
             CAST(v.capacidad_maxima - COALESCE(SUM(r.cantidad_personas) FILTER (WHERE r.estado = 'confirmada'), 0) AS INT) as cupo_disponible
      FROM viajes v
      LEFT JOIN reservaciones r ON v.id = r.viaje_id
      WHERE v.id = $1 AND v.es_activo = true
      GROUP BY v.id
    `;
    const viajeResult = await query(sqlViaje, [viaje_id]);

    if (viajeResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'El tour solicitado no está disponible o no existe.'
      });
    }

    const viaje = viajeResult.rows[0];

    if (viaje.cupo_disponible < cantidad_personas) {
      return res.status(400).json({
        status: 'error',
        message: `Cupo insuficiente. Solo quedan ${viaje.cupo_disponible} lugares disponibles para este viaje.`
      });
    }

    // 2. Calcular total
    const total = parseFloat(viaje.precio) * cantidad_personas;

    // 3. Crear reservación en la base de datos
    const sqlInsert = `
      INSERT INTO reservaciones (usuario_id, viaje_id, cantidad_personas, total, estado)
      VALUES ($1, $2, $3, $4, 'pendiente')
      RETURNING *
    `;
    const result = await query(sqlInsert, [usuario_id, viaje_id, cantidad_personas, total]);
    
    res.status(201).json({
      status: 'success',
      message: 'Reservación creada con éxito. Procediendo al pago.',
      reservacion: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear reservación:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al intentar crear la reservación.'
    });
  }
};

// Crear Intento de Pago (Stripe PaymentIntent)
export const crearIntentoPago = async (req, res) => {
  const { reservacion_id } = req.body;

  if (!reservacion_id) {
    return res.status(400).json({
      status: 'error',
      message: 'El id de la reservación es obligatorio.'
    });
  }

  try {
    // Obtener detalles de la reservación
    const resResult = await query('SELECT * FROM reservaciones WHERE id = $1', [reservacion_id]);
    if (resResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Reservación no encontrada.'
      });
    }

    const reservacion = resResult.rows[0];

    // Evitar doble pago
    if (reservacion.estado === 'confirmada') {
      return res.status(400).json({
        status: 'error',
        message: 'Esta reservación ya ha sido pagada y confirmada.'
      });
    }

    const montoCentavos = Math.round(parseFloat(reservacion.total) * 100); // Stripe maneja centavos

    let clientSecret = '';
    let paymentIntentId = '';

    // Lógica Inteligente de Fallback para pruebas locales offline
    if (stripeKey === 'sk_test_mock_key' || !stripeKey.startsWith('sk_')) {
      console.log('--- MOCK STRIPE PAYMENT INTENT GENERATED ---');
      paymentIntentId = `pi_mock_${Math.random().toString(36).substring(2, 11)}`;
      clientSecret = `${paymentIntentId}_secret_${Math.random().toString(36).substring(2, 11)}`;
    } else {
      try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount: montoCentavos,
          currency: 'mxn',
          metadata: { reservacion_id: reservacion.id.toString(), usuario_id: req.user.id.toString() }
        });
        paymentIntentId = paymentIntent.id;
        clientSecret = paymentIntent.client_secret;
      } catch (stripeError) {
        console.warn('Error al comunicarse con Stripe. Usando fallback para desarrollo:', stripeError.message);
        paymentIntentId = `pi_mock_${Math.random().toString(36).substring(2, 11)}`;
        clientSecret = `${paymentIntentId}_secret_${Math.random().toString(36).substring(2, 11)}`;
      }
    }

    res.json({
      status: 'success',
      clientSecret,
      paymentIntentId,
      monto: reservacion.total
    });
  } catch (error) {
    console.error('Error al crear intento de pago:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al generar el intento de pago.'
    });
  }
};

// Confirmar Reservación tras pago exitoso
export const confirmarReservaPago = async (req, res) => {
  const { reservacion_id, paymentIntentId, estadoPago } = req.body;

  if (!reservacion_id || !paymentIntentId) {
    return res.status(400).json({
      status: 'error',
      message: 'Los parámetros reservacion_id y paymentIntentId son requeridos.'
    });
  }

  try {
    // 1. Obtener la reservación
    const resResult = await query('SELECT * FROM reservaciones WHERE id = $1', [reservacion_id]);
    if (resResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Reservación no encontrada.'
      });
    }

    const reservacion = resResult.rows[0];

    // 2. Registrar el pago en la base de datos
    await query(
      `INSERT INTO pagos (reservacion_id, stripe_payment_intent_id, monto, estado) 
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (stripe_payment_intent_id) DO NOTHING`,
      [reservacion_id, paymentIntentId, reservacion.total, estadoPago || 'succeeded']
    );

    // 3. Actualizar el estado de la reservación a 'confirmada'
    const updatedRes = await query(
      "UPDATE reservaciones SET estado = 'confirmada' WHERE id = $1 RETURNING *",
      [reservacion_id]
    );

    res.json({
      status: 'success',
      message: 'Pago registrado y reservación confirmada correctamente.',
      reservacion: updatedRes.rows[0]
    });
  } catch (error) {
    console.error('Error al confirmar reserva:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al registrar el pago de la reservación.'
    });
  }
};

// Obtener las reservaciones del usuario autenticado
export const getMisReservas = async (req, res) => {
  const usuario_id = req.user.id;

  const sql = `
    SELECT r.*, v.titulo as viaje_titulo, v.fecha_salida, v.duracion, d.titulo as destino_titulo, d.ubicacion as destino_ubicacion
    FROM reservaciones r
    JOIN viajes v ON r.viaje_id = v.id
    JOIN destinos d ON v.destino_id = d.id
    WHERE r.usuario_id = $1
    ORDER BY r.fecha_reserva DESC
  `;

  try {
    const result = await query(sql, [usuario_id]);
    res.json({
      status: 'success',
      reservaciones: result.rows
    });
  } catch (error) {
    console.error('Error al obtener mis reservas:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al obtener tu historial de reservas.'
    });
  }
};

// Cancelar una reserva propia (solo si está pendiente)
export const cancelarReservaUser = async (req, res) => {
  const { id } = req.params;
  const usuario_id = req.user.id;

  try {
    const result = await query(
      "UPDATE reservaciones SET estado = 'cancelada' WHERE id = $1 AND usuario_id = $2 AND estado = 'pendiente' RETURNING *",
      [id, usuario_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'La reservación no fue encontrada, o ya no se encuentra en estado pendiente.'
      });
    }

    res.json({
      status: 'success',
      message: 'Reservación cancelada con éxito.',
      reservacion: result.rows[0]
    });
  } catch (error) {
    console.error('Error al cancelar reserva por el usuario:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al intentar cancelar tu reserva.'
    });
  }
};

// --- ADMINISTRATIVOS ---

// Obtener todas las reservaciones en el sistema (ADMIN)
export const getTodasReservas = async (req, res) => {
  const sql = `
    SELECT r.*, u.nombre as usuario_nombre, u.email as usuario_email,
           v.titulo as viaje_titulo, v.fecha_salida, d.titulo as destino_titulo
    FROM reservaciones r
    JOIN usuarios u ON r.usuario_id = u.id
    JOIN viajes v ON r.viaje_id = v.id
    JOIN destinos d ON v.destino_id = d.id
    ORDER BY r.fecha_reserva DESC
  `;

  try {
    const result = await query(sql);
    res.json({
      status: 'success',
      reservaciones: result.rows
    });
  } catch (error) {
    console.error('Error al obtener todas las reservas:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error al obtener el listado de reservas.'
    });
  }
};

// Cambiar estado de una reservación (ADMIN)
export const updateEstadoReserva = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  if (!estado || !['pendiente', 'confirmada', 'cancelada'].includes(estado)) {
    return res.status(400).json({
      status: 'error',
      message: "El estado proporcionado es inválido. Debe ser: 'pendiente', 'confirmada' o 'cancelada'."
    });
  }

  try {
    const result = await query(
      'UPDATE reservaciones SET estado = $1 WHERE id = $2 RETURNING *',
      [estado, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'La reservación especificada no existe.'
      });
    }

    res.json({
      status: 'success',
      message: 'Estado de reservación actualizado con éxito.',
      reservacion: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar estado de reserva:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error en el servidor al actualizar el estado.'
    });
  }
};
