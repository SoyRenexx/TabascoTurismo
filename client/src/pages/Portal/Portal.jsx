import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { MapPin, DollarSign, Compass, Info, X, Loader, AlertTriangle } from 'lucide-react';

// Datos de fallback en caso de que la BD esté offline para garantizar el funcionamiento visual
const MOCK_DESTINOS = [
  {
    id: 1,
    titulo: 'Pantanos de Centla',
    descripcion: 'La reserva de humedales más grande de Norteamérica. Un ecosistema impresionante cubierto de manglares, ríos y lagunas, hogar de más de 500 especies de flora y fauna. Ideal para el avistamiento de aves y paseos en lancha por sus canales.',
    ubicacion: 'Centla, Tabasco',
    costo_estimado: 450.00,
    categoria: 'Ecoturismo',
    es_destacado: true,
    imagenes: [
      { url_imagen: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Lancha en los manglares de Centla' },
      { url_imagen: 'https://images.unsplash.com/photo-1500627869374-13ad993b0116?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Aves volando sobre el humedal' }
    ]
  },
  {
    id: 2,
    titulo: 'Ruta del Cacao al Chocolate',
    descripcion: 'Recorrido histórico y sensorial por las haciendas cacaoteras más emblemáticas del estado en Comalcalco. Conoce el proceso de cultivo del cacao orgánico y la elaboración de chocolates finos, además de visitar la zona arqueológica de ladrillos cocidos.',
    ubicacion: 'Comalcalco, Tabasco',
    costo_estimado: 600.00,
    categoria: 'Cultural y Gastronómico',
    es_destacado: true,
    imagenes: [
      { url_imagen: 'https://images.unsplash.com/photo-1587132137056-bfbf0166836e?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Frutos de cacao en el árbol' },
      { url_imagen: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Chocolate artesanal de Comalcalco' }
    ]
  },
  {
    id: 3,
    titulo: 'Tapijulapa Pueblo Mágico',
    descripcion: 'Pintoresco pueblo enclavado en la sierra tabasqueña, característico por sus casas blancas con techos de teja roja. Famoso por su artesanía tejida en mimbre y mutusay, así como por albergar la cascada de Villa Luz y las pozas de azufre.',
    ubicacion: 'Tacotalpa, Tabasco',
    costo_estimado: 750.00,
    categoria: 'Aventura',
    es_destacado: true,
    imagenes: [
      { url_imagen: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Calles empedradas de Tapijulapa' },
      { url_imagen: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Cascada de Villa Luz' }
    ]
  },
  {
    id: 4,
    titulo: 'Parque Museo La Venta',
    descripcion: 'Impresionante museo al aire libre diseñado por el poeta Carlos Pellicer Cámara. Alberga majestuosas cabezas colosales y otras esculturas monumentales de la cultura Olmeca, dispuestas en una atmósfera de selva tropical a orillas de la Laguna de las Ilusiones.',
    ubicacion: 'Villahermosa, Tabasco',
    costo_estimado: 150.00,
    categoria: 'Cultural',
    es_destacado: false,
    imagenes: [
      { url_imagen: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Cabeza Olmeca Colosal' }
    ]
  },
  {
    id: 5,
    titulo: 'Agua Selva',
    descripcion: 'Espectacular complejo ecoturístico en la sierra de Huimanguillo. Ofrece selva alta, arroyos cristalinos, y más de 10 cascadas impresionantes (como Las Flores y La Pava). Perfecto para senderismo, rappel, observación de aves y misticismo natural.',
    ubicacion: 'Huimanguillo, Tabasco',
    costo_estimado: 900.00,
    categoria: 'Aventura',
    es_destacado: false,
    imagenes: [
      { url_imagen: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Cascadas en la selva' }
    ]
  },
  {
    id: 6,
    titulo: 'Grutas de Coconá',
    descripcion: 'Monumento natural subterráneo con un recorrido de 500 metros iluminados de forma espectacular. Admira estalactitas y estalagmitas que forman figuras caprichosas como "La Catedral" o "El Monje", y el cenote interior con especies ciegas.',
    ubicacion: 'Teapa, Tabasco',
    costo_estimado: 120.00,
    categoria: 'Aventura',
    es_destacado: false,
    imagenes: [
      { url_imagen: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', descripcion_imagen: 'Interior iluminado de las grutas' }
    ]
  }
];

const Portal = () => {
  const navigate = useNavigate();
  const [destinos, setDestinos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [selectedDestino, setSelectedDestino] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  // Cargar destinos
  useEffect(() => {
    const loadDestinos = async () => {
      try {
        setLoading(true);
        const data = await api.get('/destinos');
        if (data.status === 'success' && data.destinos.length > 0) {
          setDestinos(data.destinos);
          setDemoMode(false);
        } else {
          // Si no hay destinos cargados en la BD (o vacía)
          setDestinos(MOCK_DESTINOS);
          setDemoMode(true);
        }
      } catch (error) {
        console.warn('Servidor local offline. Activando datos de demostración.');
        setDestinos(MOCK_DESTINOS);
        setDemoMode(true);
      } finally {
        setLoading(false);
      }
    };

    loadDestinos();
  }, []);

  // Filtrar destinos por categoría
  const filteredDestinos = categoryFilter === 'Todos'
    ? destinos
    : destinos.filter(d => d.categoria.toLowerCase().includes(categoryFilter.toLowerCase()) || categoryFilter.toLowerCase().includes(d.categoria.toLowerCase()));

  const categories = ['Todos', 'Ecoturismo', 'Aventura', 'Cultural', 'Gastronómico'];

  return (
    <div className="flex-grow pb-16">
      
      {/* Hero Banner Section */}
      <section className="relative h-[65vh] flex items-center justify-center text-white overflow-hidden">
        {/* Imagen de fondo del Hero */}
        <div 
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 transform scale-105" 
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80')` }}
        />
        {/* Overlay degradado verde oscuro/azul */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-slate-900/60 to-slate-950" />
        
        {/* Contenido del Hero */}
        <div className="relative z-10 max-w-4xl text-center px-4 sm:px-6 space-y-6">
          <span className="inline-block bg-eden-500/30 text-eden-300 border border-eden-400/30 text-xs font-bold uppercase tracking-widest px-4.5 py-1.5 rounded-full backdrop-blur-sm animate-pulse">
            El Edén de México te espera
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-sans bg-gradient-to-r from-white via-slate-100 to-eden-200 bg-clip-text text-transparent">
            Explora la Magia de Tabasco
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed font-light">
            Sumérgete en la selva del edén, navega por los humedales infinitos, saborea el cacao ancestral y descubre la herencia de manos artesanas.
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                const element = document.getElementById('galeria');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-eden-500 hover:bg-eden-600 text-white font-semibold py-3 px-8 rounded-full shadow-lg hover:shadow-eden-500/25 transition-premium"
            >
              Comenzar Aventura
            </button>
          </div>
        </div>
      </section>

      {/* Banner de Modo Demostración */}
      {demoMode && (
        <div className="bg-amber-50 border-y border-amber-200 text-amber-800 py-3.5 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2 text-sm font-medium">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
              <span><strong>Modo de Demostración:</strong> El servidor local o la base de datos PostgreSQL no están disponibles temporalmente. Se están utilizando datos locales ilustrativos.</span>
            </div>
          </div>
        </div>
      )}

      {/* Sección Galería */}
      <section id="galeria" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 scroll-mt-20">
        
        {/* Barra de Filtros */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 border-b border-slate-200/60 pb-6 mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
              Galería de Destinos
            </h2>
            <p className="text-sm text-slate-500 mt-1">Descubre parajes naturales y tesoros arqueológicos.</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`text-xs font-semibold py-2 px-4 rounded-full transition-premium ${
                  categoryFilter === cat
                    ? 'bg-eden-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Galería Tipo Pinterest */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="animate-spin h-10 w-10 text-eden-600" />
            <p className="text-sm text-slate-500 mt-4">Cargando destinos del Edén...</p>
          </div>
        ) : filteredDestinos.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <Compass className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p className="text-base font-semibold">No se encontraron destinos en esta categoría.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-5 space-y-5">
            {filteredDestinos.map((destino) => {
              // Buscar la primera imagen o usar una genérica
              const imgUrl = (destino.imagenes && destino.imagenes[0]?.url_imagen) || 
                             'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&q=80';
              
              return (
                <div 
                  key={destino.id}
                  onClick={() => setSelectedDestino(destino)}
                  className="pinterest-item group cursor-pointer bg-white"
                >
                  <div className="relative overflow-hidden">
                    <img 
                      src={imgUrl} 
                      alt={destino.titulo} 
                      className="w-full object-cover rounded-t-2xl transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    
                    {/* Etiqueta de Categoría */}
                    <span className="absolute top-3 left-3 bg-white/95 text-slate-800 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm">
                      {destino.categoria}
                    </span>
                  </div>

                  {/* Detalle inferior */}
                  <div className="p-4.5 space-y-1.5">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-eden-600 transition-premium font-sans leading-tight">
                      {destino.titulo}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{destino.ubicacion}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Interactivo de Detalle de Destino */}
      {selectedDestino && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-slate-100 animate-slideUp">
            
            {/* Header del Modal */}
            <div className="relative h-64 sm:h-80 shrink-0">
              <img 
                src={(selectedDestino.imagenes && selectedDestino.imagenes[0]?.url_imagen) || 
                     'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&q=80'} 
                alt={selectedDestino.titulo}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              
              {/* Botón de Cerrar */}
              <button 
                onClick={() => setSelectedDestino(null)}
                className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full backdrop-blur-sm transition-premium focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Título en Imagen */}
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                <span className="bg-eden-500 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                  {selectedDestino.categoria}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-sans leading-tight">
                  {selectedDestino.titulo}
                </h2>
              </div>
            </div>

            {/* Contenido del Modal (Scrollable) */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-grow">
              
              {/* Ubicación y Costo */}
              <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <div className="bg-slate-100 text-slate-600 p-2 rounded-xl">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Ubicación</p>
                    <p className="text-sm font-medium text-slate-800">{selectedDestino.ubicacion}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="bg-slate-100 text-slate-600 p-2 rounded-xl">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Costo Estimado</p>
                    <p className="text-sm font-medium text-slate-800">${parseFloat(selectedDestino.costo_estimado).toFixed(2)} MXN</p>
                  </div>
                </div>
              </div>

              {/* Descripción */}
              <div className="space-y-2">
                <h3 className="text-slate-900 font-bold text-base flex items-center gap-1.5 font-sans">
                  <Info className="h-4.5 w-4.5 text-eden-600" />
                  Sobre el destino
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-light">
                  {selectedDestino.descripcion}
                </p>
              </div>

              {/* Sub-galería de Imágenes */}
              {selectedDestino.imagenes && selectedDestino.imagenes.length > 1 && (
                <div className="space-y-2">
                  <h3 className="text-slate-900 font-bold text-sm font-sans">Vistas del lugar</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {selectedDestino.imagenes.slice(1).map((img, index) => (
                      <div key={index} className="h-24 sm:h-28 rounded-2xl overflow-hidden shadow-sm">
                        <img 
                          src={img.url_imagen} 
                          alt="Detalle" 
                          className="w-full h-full object-cover hover:scale-105 transition-premium" 
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Footer del Modal */}
            <div className="bg-slate-50 p-6 border-t border-slate-100 flex items-center justify-between shrink-0">
              <button
                onClick={() => setSelectedDestino(null)}
                className="text-slate-500 hover:text-slate-700 text-sm font-medium px-4 py-2"
              >
                Cerrar
              </button>
              
              <button
                onClick={() => {
                  const destId = selectedDestino.id;
                  setSelectedDestino(null);
                  navigate(`/reservaciones?destinoId=${destId}`);
                }}
                className="bg-eden-600 hover:bg-eden-700 text-white font-semibold text-sm py-2.5 px-6 rounded-full shadow-md transition-premium"
              >
                Reservar Tour
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Portal;
