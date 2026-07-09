import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Users, Clock, Compass, CheckCircle2, ShieldCheck, Loader, AlertTriangle, CreditCard } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StripePaymentForm from '../../components/StripePaymentForm';

// Inicializar Stripe fuera del componente para evitar recreaciones
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_mock_key');
const MOCK_VIAJES = [
  { id: 1, destino_id: 1, titulo: 'Aventura Ecoturística en Pantanos de Centla', descripcion: 'Disfruta de un día completo explorando la reserva de biosfera. Incluye transportación, paseo guiado en lancha por Tres Brazos, entrada al museo del agua y comida típica a la orilla del río.', precio: 950.00, capacidad_maxima: 15, cupo_disponible: 15, duracion: '1 Día (8 horas)', fecha_salida: '2026-06-15', destino_titulo: 'Pantanos de Centla', destino_ubicacion: 'Centla, Tabasco', destino_imagen: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80' },
  { id: 2, destino_id: 2, titulo: 'Tour Cacao, Chocolate y Ruinas Mayas', descripcion: 'Visita la majestuosa zona arqueológica de Comalcalco y luego adéntrate en una hacienda cacaotera para cosechar y preparar tu propio chocolate artesanal. Incluye cata guiada e almuerzo típico.', precio: 1200.00, capacidad_maxima: 20, cupo_disponible: 18, duracion: '1 Día (9 horas)', fecha_salida: '2026-06-20', destino_titulo: 'Ruta del Cacao', destino_ubicacion: 'Comalcalco, Tabasco', destino_imagen: 'https://images.unsplash.com/photo-1587132137056-bfbf0166836e?auto=format&fit=crop&w=600&q=80' },
  { id: 3, destino_id: 3, titulo: 'Fin de Semana Mágico en Tapijulapa y Villa Luz', descripcion: 'Escápate a la sierra. Incluye hospedaje en cabañas rústicas, caminata guiada por el pueblo, visita a la casa museo de Tomás Garrido en Villa Luz, baño en pozas sulfurosas y descenso en lancha.', precio: 2500.00, capacidad_maxima: 10, cupo_disponible: 8, duracion: '2 Días / 1 Noche', fecha_salida: '2026-06-27', destino_titulo: 'Tapijulapa Pueblo Mágico', destino_ubicacion: 'Tacotalpa, Tabasco', destino_imagen: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=600&q=80' },
  { id: 4, destino_id: 5, titulo: 'Ecoturismo Extremo en Agua Selva', descripcion: 'Para los amantes de la aventura. Senderismo guiado por la selva alta, rappel al lado de la imponente cascada de Las Flores, y exploración de vestigios arqueológicos prehispánicos de Malpasito.', precio: 1600.00, capacidad_maxima: 8, cupo_disponible: 5, duracion: '1 Día (10 horas)', fecha_salida: '2026-07-04', destino_titulo: 'Agua Selva', destino_ubicacion: 'Huimanguillo, Tabasco', destino_imagen: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=600&q=80' }
];

const Reservaciones = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  // Estados del Flujo de Reserva
  const [selectedViaje, setSelectedViaje] = useState(null);
  const [personas, setPersonas] = useState(1);
  const [bookingStep, setBookingStep] = useState('detalle'); // detalle -> pago -> completado
  const [reservaId, setReservaId] = useState(null);
  const [clientSecret, setClientSecret] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const loadViajes = async () => {
      try {
        setLoading(true);
        const data = await api.get('/reservas/viajes');
        if (data.status === 'success' && data.viajes.length > 0) {
          setViajes(data.viajes);
          setDemoMode(false);
        } else {
          setViajes(MOCK_VIAJES);
          setDemoMode(true);
        }
      } catch (error) {
        console.warn('Servidor local offline. Cargando mockup de tours.');
        setViajes(MOCK_VIAJES);
        setDemoMode(true);
      } finally {
        setLoading(false);
      }
    };

    loadViajes();
  }, []);

  // Leer Deep Link y auto-abrir modal
  useEffect(() => {
    if (viajes.length > 0) {
      const searchParams = new URLSearchParams(location.search);
      const targetDestinoId = searchParams.get('destinoId');
      
      if (targetDestinoId) {
        const viajeToBook = viajes.find(v => v.destino_id === Number(targetDestinoId));
        if (viajeToBook && !selectedViaje) {
          if (!user) {
            alert('Debes iniciar sesión para realizar una reservación.');
            navigate('/login');
          } else {
            setSelectedViaje(viajeToBook);
            setPersonas(1);
            setBookingStep('detalle');
          }
          // Limpiar la URL para evitar loop
          navigate('/reservaciones', { replace: true });
        }
      }
    }
  }, [viajes, location.search, user, navigate, selectedViaje]);

  const handleStartBooking = (viaje) => {
    if (!user) {
      alert('Debes iniciar sesión para realizar una reservación.');
      navigate('/login');
      return;
    }
    setSelectedViaje(viaje);
    setPersonas(1);
    setBookingStep('detalle');
  };

  // Confirmar detalles y crear reserva pendiente
  const handleProceedToPayment = async () => {
    if (personas < 1) return;
    if (personas > selectedViaje.cupo_disponible) {
      alert(`Cupo excedido. Solo quedan ${selectedViaje.cupo_disponible} lugares disponibles.`);
      return;
    }

    try {
      setPaying(true);
      
      let rId = null;
      let totalMonto = selectedViaje.precio * personas;
      let cSecret = '';

      if (demoMode) {
        // Simular ID de reserva e intento
        rId = Math.floor(Math.random() * 1000) + 1;
        cSecret = 'pi_mock_secret';
      } else {
        const data = await api.post('/reservas', { 
          viaje_id: selectedViaje.id, 
          cantidad_personas: personas 
        });
        if (data.status === 'success') {
          rId = data.reservacion.id;
          totalMonto = data.reservacion.total;

          // Crear Intento de Pago en Stripe (Backend)
          const intentData = await api.post('/reservas/crear-intento-pago', { 
            reservacion_id: rId 
          });
          cSecret = intentData.clientSecret;
        }
      }

      setReservaId(rId);
      setClientSecret(cSecret);
      setBookingStep('pago');
    } catch (err) {
      alert(err.message || 'Error al procesar la reserva.');
    } finally {
      setPaying(false);
    }
  };

  // Procesar éxito del pago de Stripe
  const handlePaymentSuccess = async (paymentIntentId) => {
    try {
      setPaying(true);

      if (demoMode) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        // Confirmar en backend
        await api.post('/reservas/confirmar-pago', {
          reservacion_id: reservaId,
          paymentIntentId: paymentIntentId,
          estadoPago: 'succeeded'
        });
      }

      setBookingStep('completado');
    } catch (err) {
      alert(err.message || 'Error al confirmar el pago en el servidor.');
    } finally {
      setPaying(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedViaje(null);
    setReservaId(null);
    setClientSecret('');
    setBookingStep('detalle');
  };

  return (
    <div className="flex-grow pb-20">
      
      {/* Banner de Presentación */}
      <section className="relative bg-gradient-to-r from-agua-800 to-agua-950 text-white py-16 px-4">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="relative z-10 max-w-7xl mx-auto text-center space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-sans">
            Reserva de Experiencias
          </h1>
          <p className="text-sm sm:text-base text-agua-200 max-w-2xl mx-auto font-light">
            Planifica tus viajes guiados con total seguridad. Descubre la selva, ríos y la calidez de Tabasco con expertos locales.
          </p>
        </div>
      </section>

      {/* Banner de Modo Demostración */}
      {demoMode && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 py-3 px-4">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs font-medium">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0" />
            <span><strong>Modo de Demostración:</strong> Servidor o base de datos PostgreSQL offline. Ejecutando pasarela de reservas y pagos en local.</span>
          </div>
        </div>
      )}

      {/* Listado de Tours */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="animate-spin h-8 w-8 text-agua-600" />
            <p className="text-sm text-slate-500 mt-4">Cargando tours disponibles...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {viajes.map((viaje) => {
              const isAgotado = viaje.cupo_disponible <= 0;
              
              return (
                <div 
                  key={viaje.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200/50 shadow-sm hover:shadow-xl transition-premium flex flex-col justify-between group"
                >
                  {/* Encabezado con Imagen */}
                  <div className="relative h-48 sm:h-56 w-full shrink-0 overflow-hidden">
                    <img 
                      src={viaje.destino_imagen || 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&q=80'} 
                      alt={viaje.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
                    
                    {/* Etiqueta de Disponibilidad */}
                    <div className="absolute top-4 right-4">
                      <span className={`text-[10px] font-bold px-3 py-1.5 rounded-full shadow-sm backdrop-blur-sm ${
                        isAgotado ? 'bg-red-500/90 text-white' : 'bg-green-500/90 text-white'
                      }`}>
                        {isAgotado ? 'Agotado' : `${viaje.cupo_disponible} Lugares libres`}
                      </span>
                    </div>

                    {/* Título sobre la imagen */}
                    <div className="absolute bottom-5 left-5 right-5 space-y-1">
                      <span className="text-[10px] font-bold text-agua-300 uppercase tracking-widest drop-shadow-md">
                        {viaje.destino_titulo}
                      </span>
                      <h3 className="text-xl font-extrabold text-white font-sans leading-tight drop-shadow-md">
                        {viaje.titulo}
                      </h3>
                    </div>
                  </div>

                  <div className="p-6 sm:px-8 sm:py-6 space-y-5 flex-grow bg-white">


                    {/* Descripción */}
                    <p className="text-sm text-slate-500 leading-relaxed font-light line-clamp-3">
                      {viaje.descripcion}
                    </p>

                    {/* Metadatos */}
                    <div className="grid grid-cols-2 gap-4 border-y border-slate-100 py-3.5 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4.5 w-4.5 text-slate-400" />
                        <span>Salida: {viaje.fecha_salida.split('T')[0]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4.5 w-4.5 text-slate-400" />
                        <span>Duración: {viaje.duracion}</span>
                      </div>
                    </div>

                  </div>

                  {/* Footer e interacción */}
                  <div className="bg-slate-50 px-6 py-5.5 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Costo por Persona</p>
                      <span className="text-xl font-extrabold text-slate-900 font-sans">
                        ${parseFloat(viaje.precio).toFixed(2)} <span className="text-xs font-normal text-slate-400">MXN</span>
                      </span>
                    </div>

                    <button
                      onClick={() => handleStartBooking(viaje)}
                      disabled={isAgotado}
                      className={`font-semibold text-sm py-2.5 px-6 rounded-full shadow-sm transition-premium focus:outline-none ${
                        isAgotado
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-eden-600 hover:bg-eden-700 text-white hover:scale-105 hover:shadow-lg'
                      }`}
                    >
                      Reservar Ahora
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal checkout - Simulación Stripe */}
      {selectedViaje && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-md w-full max-h-[90vh] flex flex-col border border-slate-100 animate-slideUp">
            
            {/* Cabecera */}
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-slate-900 font-sans text-base">
                {bookingStep === 'detalle' && 'Confirmar Tour'}
                {bookingStep === 'pago' && 'Información de Pago'}
                {bookingStep === 'completado' && '¡Reserva Completada!'}
              </h3>
              {bookingStep !== 'completado' && (
                <button 
                  onClick={handleCloseModal}
                  className="text-slate-400 hover:text-slate-600 font-semibold text-sm"
                >
                  Cancelar
                </button>
              )}
            </div>

            {/* Paso 1: Configurar personas y ver totales */}
            {bookingStep === 'detalle' && (
              <div className="p-6 overflow-y-auto space-y-6 flex-grow">
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 font-sans">{selectedViaje.titulo}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-light">{selectedViaje.descripcion}</p>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">Cantidad de Viajeros</span>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setPersonas(prev => Math.max(1, prev - 1))}
                        className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-slate-600 font-bold"
                      >
                        -
                      </button>
                      <span className="text-base font-bold text-slate-800 w-6 text-center">{personas}</span>
                      <button
                        onClick={() => setPersonas(prev => Math.min(selectedViaje.cupo_disponible, prev + 1))}
                        className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-slate-600 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-4 space-y-2.5 text-sm text-slate-600 border border-slate-100">
                    <div className="flex justify-between">
                      <span className="font-light">Costo Individual</span>
                      <span className="font-semibold text-slate-800">${parseFloat(selectedViaje.precio).toFixed(2)} MXN</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-light">Cantidad de personas</span>
                      <span className="font-semibold text-slate-800">x{personas}</span>
                    </div>
                    <div className="border-t border-slate-200/60 pt-2.5 flex justify-between font-extrabold text-slate-900 font-sans text-base">
                      <span>Total a pagar</span>
                      <span>${(selectedViaje.precio * personas).toFixed(2)} MXN</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleProceedToPayment}
                  disabled={paying}
                  className="w-full bg-eden-600 hover:bg-eden-700 text-white font-semibold py-3 rounded-xl shadow-md transition-premium mt-6 flex items-center justify-center"
                >
                  {paying ? <Loader className="animate-spin h-5 w-5" /> : 'Proceder al Pago'}
                </button>
              </div>
            )}

            {/* Paso 2: Introducir datos tarjeta (Stripe) */}
            {bookingStep === 'pago' && clientSecret && (
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <StripePaymentForm 
                  totalMonto={selectedViaje.precio * personas}
                  clientSecret={clientSecret}
                  onPaymentSuccess={handlePaymentSuccess}
                />
              </Elements>
            )}
            
            {bookingStep === 'pago' && !clientSecret && (
              <div className="p-16 flex flex-col items-center justify-center space-y-4 flex-grow">
                 <Loader className="animate-spin h-10 w-10 text-eden-600" />
                 <p className="text-sm text-slate-500 font-light">Iniciando pasarela de pago segura...</p>
              </div>
            )}

            {/* Paso 3: Éxito */}
            {bookingStep === 'completado' && (
              <div className="p-8 text-center space-y-6 flex-grow">
                <div className="mx-auto h-16 w-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center border border-green-200 shadow-inner">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                
                <div className="space-y-2">
                  <h4 className="text-xl font-extrabold text-slate-900 font-sans">¡Reservación Confirmada!</h4>
                  <p className="text-sm text-slate-500 max-w-xs mx-auto font-light leading-relaxed">
                    Tu pago por el tour <strong>{selectedViaje.titulo}</strong> ha sido aprobado. Recibirás el boleto digital en tu correo electrónico.
                  </p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 text-xs text-slate-600 space-y-2 text-left border border-slate-100">
                  <p>• <strong>Reserva ID:</strong> #{reservaId}</p>
                  <p>• <strong>Viajeros:</strong> {personas} Persona(s)</p>
                  <p>• <strong>Fecha de salida:</strong> {selectedViaje.fecha_salida.split('T')[0]}</p>
                  <p>• <strong>Estado del Pago:</strong> Aprobado (Stripe)</p>
                </div>

                <button
                  onClick={() => {
                    handleCloseModal();
                    navigate('/mis-reservas');
                  }}
                  className="w-full bg-eden-600 hover:bg-eden-700 text-white font-semibold py-3 rounded-xl shadow-md transition-premium"
                >
                  Ver Mis Reservaciones
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default Reservaciones;
