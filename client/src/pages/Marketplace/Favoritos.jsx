import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Heart, ShoppingCart, Trash2, HeartOff, ArrowLeft, AlertTriangle } from 'lucide-react';

const Favoritos = () => {
  const { user } = useAuth();
  const { favorites, favsLoading, toggleFavorite, addToCart } = useCart();

  const handleRemoveFavorite = async (artesaniaId) => {
    try {
      await toggleFavorite(artesaniaId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = async (artesania) => {
    try {
      await addToCart(artesania.id, 1);
      alert(`🛒 ¡${artesania.nombre} agregado al carrito!`);
    } catch (err) {
      alert(err.message || 'Error al agregar al carrito.');
    }
  };

  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center p-8 bg-slate-50">
        <div className="max-w-md w-full glass-card p-8 rounded-3xl text-center space-y-6 border border-slate-200">
          <Heart className="h-12 w-12 text-slate-400 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-800 font-sans">Inicia sesión para ver tus favoritos</h2>
          <p className="text-sm text-slate-500 font-light">
            Debes ingresar a tu cuenta para poder guardar y gestionar tus artesanías favoritas.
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
      <div className="space-y-8">
        
        {/* Encabezado */}
        <div className="flex items-center gap-3">
          <Link to="/marketplace" className="text-slate-500 hover:text-slate-800 transition-premium p-1 hover:bg-slate-100 rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 font-sans">Mis Favoritos</h1>
            <p className="text-sm text-slate-500 mt-1">Colección de artesanías de Tabasco que te han encantado.</p>
          </div>
        </div>

        {favsLoading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-eden-600 mx-auto"></div>
            <p className="text-sm text-slate-500 mt-4">Actualizando tus favoritos...</p>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl p-8 max-w-2xl mx-auto space-y-6 shadow-sm">
            <HeartOff className="h-16 w-16 text-slate-300 mx-auto" />
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-800 font-sans">Sin favoritos guardados</h2>
              <p className="text-sm text-slate-500 max-w-sm mx-auto font-light leading-relaxed">
                Navega por nuestro Marketplace de artesanías y haz clic en el ícono de corazón para guardar tus artículos preferidos aquí.
              </p>
            </div>
            <Link
              to="/marketplace"
              className="inline-block bg-eden-600 hover:bg-eden-700 text-white font-semibold py-2.5 px-6 rounded-full transition-premium shadow-md"
            >
              Explorar Marketplace
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {favorites.map((art) => {
              const hasStock = art.stock > 0;
              return (
                <div 
                  key={art.id}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200/50 shadow-sm hover:shadow-lg transition-premium flex flex-col justify-between"
                >
                  {/* Imagen */}
                  <div className="relative aspect-square overflow-hidden bg-slate-100">
                    <img 
                      src={art.url_imagen} 
                      alt={art.nombre} 
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Botón de Remover */}
                    <button
                      onClick={() => handleRemoveFavorite(art.id)}
                      className="absolute top-3 right-3 bg-red-50 p-2 rounded-full hover:bg-red-100 transition-premium shadow-sm border border-red-100 text-red-500"
                      title="Eliminar de favoritos"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>

                    {!hasStock && (
                      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                          Agotado
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Detalles */}
                  <div className="p-5 space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-cacao-600 uppercase tracking-widest block">
                        {art.categoria_nombre}
                      </span>
                      <h3 className="font-bold text-slate-800 font-sans text-sm line-clamp-1">{art.nombre}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-light">{art.descripcion}</p>
                    </div>

                    {/* Precios e interacción */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-base font-extrabold text-slate-900 font-sans">
                        ${parseFloat(art.precio).toFixed(2)}
                      </span>

                      <button
                        onClick={() => handleAddToCart(art)}
                        disabled={!hasStock}
                        className={`flex items-center gap-1.5 py-2 px-4.5 rounded-full text-xs font-semibold shadow-sm transition-premium focus:outline-none ${
                          hasStock
                            ? 'bg-eden-600 hover:bg-eden-700 text-white hover:scale-105'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Carrito
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default Favoritos;
