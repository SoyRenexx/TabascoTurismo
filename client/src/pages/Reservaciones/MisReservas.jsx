import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Compass, CreditCard, Users, ArrowLeft, Loader, AlertTriangle, X } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StripePaymentForm from '../../components/StripePaymentForm';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_mock_key');

const MOCK_MIS_RESERVAS = [
  {
    id: 101,
    viaje_titulo: 'Tour Cacao, Chocolate y Ruinas Mayas',
    fecha_salida: '2026-06-20',
    duracion: '1 Día (9 horas)',
    destino_titulo: 'Ruta del Cacao',
    destino_ubicacion: 'Comalcalco, Tabasco',
    cantidad_personas: 2,
    total: 2400.00,
    estado: 'confirmada',
    fecha_reserva: '2026-05-30T10:30:00Z'
  }
];

const MisReservas = () => {
  const { user } = useAuth();
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  
  // Estado para el modal de completar pago
  const [payingReserva, setPayingReserva] = useState(null);
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    const fetchReservas = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const data = await api.get('/reservas/mis-reservas');
        if (data.status === 'success') {
          // Filtrar para no mostrar las reservas que fueron canceladas en el pasado
          const reservasActivas = data.reservaciones.filter(r => r.estado !== 'cancelada');
          setReservas(reservasActivas);
          setDemoMode(false);
        } else {
          setReservas(MOCK_MIS_RESERVAS);
          setDemoMode(true);
        }
      } catch (error) {
        console.warn('Servidor local offline. Cargando reservas simuladas.');
        setReservas(MOCK_MIS_RESERVAS);
        setDemoMode(true);
      } finally {
        setLoading(false);
      }
    };

    fetchReservas();
  }, [user]);

  const handleCancel = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas cancelar esta reservación pendiente?')) return;
    try {
      if (demoMode) {
        // En lugar de cambiar el estado, la eliminamos de la vista
        setReservas(reservas.filter(r => r.id !== id));
        return;
      }
      const response = await api.patch(`/reservas/${id}/cancelar`);
      if (response.status === 'success') {
        // Desaparece la reserva de la lista
        setReservas(reservas.filter(r => r.id !== id));
      }
    } catch (error) {
      alert('Error al cancelar: ' + error.message);
    }
  };

  const handleStartPayment = async (reserva) => {
    try {
      if (demoMode) {
        setClientSecret('pi_mock_secret');
      } else {
        const intentData = await api.post('/reservas/crear-intento-pago', { 
          reservacion_id: reserva.id 
        });
        setClientSecret(intentData.clientSecret);
      }
      setPayingReserva(reserva);
    } catch (err) {
      alert('Error al iniciar la pasarela de pago: ' + err.message);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId) => {
    try {
      if (!demoMode) {
        await api.post('/reservas/confirmar-pago', {
          reservacion_id: payingReserva.id,
          paymentIntentId: paymentIntentId,
          estadoPago: 'succeeded'
        });
      }
      
      // Actualizar UI
      setReservas(reservas.map(r => r.id === payingReserva.id ? { ...r, estado: 'confirmada' } : r));
      setPayingReserva(null);
      setClientSecret('');
      alert('¡Pago completado con éxito! Tu reserva está confirmada.');
    } catch (err) {
      alert('Error al confirmar el pago: ' + err.message);
    }
  };

  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center p-8 bg-slate-50">
        <div className="max-w-md w-full glass-card p-8 rounded-3xl text-center space-y-6 border border-slate-200">
          <Compass className="h-12 w-12 text-slate-400 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-800 font-sans">Inicia sesión para ver tus reservas</h2>
          <p className="text-sm text-slate-500 font-light">
            Debes ingresar a tu cuenta para poder consultar tu historial de viajes y estados de pago.
          </p>
          <Link
            to="/login"
            className="block w-full bg-eden-600 hover:bg-eden-700 text-white font-semibold py-3 rounded-xl transition-premium shadow-md"
          >
            Iniciar Sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <div className="space-y-8 animate-fadeIn">
        
        {/* Encabezado */}
        <div className="flex items-center gap-3">
          <Link to="/reservaciones" className="text-slate-500 hover:text-slate-800 transition-premium p-1 hover:bg-slate-100 rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 font-sans">Mis Viajes</h1>
            <p className="text-sm text-slate-500 mt-1">Consulta el historial y estatus de tus reservaciones contratadas.</p>
          </div>
        </div>

        {/* Alerta modo demo */}
        {demoMode && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl flex items-center gap-2 text-xs">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0" />
            <span><strong>Modo de Demostración:</strong> Servidor o base de datos PostgreSQL offline. Cargando historial de reservas simuladas.</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="animate-spin h-8 w-8 text-eden-600" />
            <p className="text-sm text-slate-500 mt-4">Buscando tus reservaciones...</p>
          </div>
        ) : reservas.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl p-8 max-w-xl mx-auto space-y-6 shadow-sm">
            <Compass className="h-16 w-16 text-slate-300 mx-auto" />
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-800 font-sans">Aún no tienes reservaciones</h2>
              <p className="text-sm text-slate-500 max-w-xs mx-auto font-light leading-relaxed">
                ¡El edén te espera! Comienza explorando la lista de tours y viajes guiados que tenemos preparados para ti.
              </p>
            </div>
            <Link
              to="/reservaciones"
              className="inline-block bg-eden-600 hover:bg-eden-700 text-white font-semibold py-2.5 px-6 rounded-full transition-premium shadow-md"
            >
              Explorar Tours
            </Link>
          </div>
        ) : (
          <div className="space-y-6 max-w-4xl">
            {reservas.map((reserva) => {
              const dateSalida = reserva.fecha_salida ? reserva.fecha_salida.split('T')[0] : '';
              
              return (
                <div 
                  key={reserva.id}
                  className="bg-white rounded-3xl border border-slate-200/50 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm hover:shadow-md transition-premium"
                >
                  
                  {/* Detalles Reserva */}
                  <div className="space-y-3 flex-grow">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2.5 py-0.5 rounded-full">
                        Reserva #{reserva.id}
                      </span>
                      
                      {/* Estado */}
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        reserva.estado === 'confirmada' ? 'bg-green-100 text-green-800' :
                        reserva.estado === 'cancelada' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {reserva.estado}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-slate-900 font-sans leading-tight">
                        {reserva.viaje_titulo}
                      </h3>
                      <p className="text-xs text-slate-400 font-light">
                        Destino: {reserva.destino_titulo} — {reserva.destino_ubicacion}
                      </p>
                    </div>

                    {/* Metadatos */}
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 font-light">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        <span>Fecha Salida: <strong>{dateSalida}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-slate-400" />
                        <span>Viajeros: <strong>{reserva.cantidad_personas}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Facturación y Pago */}
                  <div className="text-left md:text-right shrink-0 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0 w-full md:w-auto flex flex-col justify-between items-start md:items-end gap-2">
                    <div>
                      <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Monto Total</p>
                      <span className="text-xl font-extrabold text-slate-800 font-sans">
                        ${parseFloat(reserva.total).toFixed(2)} <span className="text-xs font-normal text-slate-400">MXN</span>
                      </span>
                    </div>

                    {reserva.estado === 'confirmada' ? (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-light mt-1">
                        <CreditCard className="h-4 w-4 text-green-500" />
                        <span>Pago Confirmado</span>
                      </div>
                    ) : reserva.estado === 'pendiente' ? (
                      <div className="flex gap-2 mt-2 w-full md:w-auto">
                        <button 
                          onClick={() => handleCancel(reserva.id)}
                          className="bg-red-50 text-red-600 hover:bg-red-100 font-semibold py-1.5 px-3 rounded-lg text-xs transition-premium border border-red-200"
                        >
                          Cancelar
                        </button>
                        <button 
                          onClick={() => handleStartPayment(reserva)}
                          className="bg-eden-600 hover:bg-eden-700 text-white font-semibold py-1.5 px-3 rounded-lg text-xs shadow-sm transition-premium"
                        >
                          Completar Pago
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-light mt-1">
                        <X className="h-4 w-4 text-red-400" />
                        <span>Cancelado</span>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {/* Modal de Pago para Reservas Pendientes */}
        {payingReserva && clientSecret && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-md w-full flex flex-col border border-slate-100">
              
              <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
                <h3 className="font-extrabold text-slate-900 font-sans text-base">
                  Completar Pago
                </h3>
                <button 
                  onClick={() => {
                    setPayingReserva(null);
                    setClientSecret('');
                  }}
                  className="text-slate-400 hover:text-slate-600 font-semibold text-sm"
                >
                  Cerrar
                </button>
              </div>

              <div className="p-6 bg-white space-y-4">
                <div className="bg-slate-50 rounded-2xl p-4 text-sm text-slate-600 border border-slate-100">
                  <p className="font-bold text-slate-800">{payingReserva.viaje_titulo}</p>
                  <p className="font-light mt-1">Reserva #{payingReserva.id} — {payingReserva.cantidad_personas} Viajero(s)</p>
                </div>
                
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <StripePaymentForm 
                    totalMonto={payingReserva.total}
                    clientSecret={clientSecret}
                    onPaymentSuccess={handlePaymentSuccess}
                  />
                </Elements>
              </div>
              
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MisReservas;
