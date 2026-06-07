import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ShoppingCart, Heart, Search, Loader, AlertTriangle, Check } from 'lucide-react';

const MOCK_CATEGORIAS = [
  { id: 1, nombre: 'Alfarería y Barro' },
  { id: 2, nombre: 'Fibras Naturales' },
  { id: 3, nombre: 'Madera y Labrado' },
  { id: 4, nombre: 'Dulces y Alimentos' }
];

const MOCK_ARTESANIAS = [
  { id: 1, nombre: 'Sombrero de Chontalpa (Palma)', descripcion: 'Sombrero artesanal tejido a mano con fibras de palma natural por artesanos de la región chontal de Nacajuca. Fresco y tradicional.', precio: 280.00, stock: 45, categoria_id: 2, categoria_nombre: 'Fibras Naturales', url_imagen: 'https://images.unsplash.com/photo-1533055640609-24b498dfd74c?auto=format&fit=crop&w=600&q=80' },
  { id: 2, nombre: 'Jícara Labrada Tradicional', descripcion: 'Jícara obtenida del fruto del árbol de jícaro, secada y grabada meticulosamente a mano con diseños florales, animales y escenas de la vida de Tabasco.', precio: 150.00, stock: 30, categoria_id: 3, categoria_nombre: 'Madera y Labrado', url_imagen: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=600&q=80' },
  { id: 3, nombre: 'Cesta de Mutusay / Mimbre', descripcion: 'Hermosa canasta decorativa tejida a mano con raíces de la planta mutusay por artesanos del Pueblo Mágico de Tapijulapa.', precio: 350.00, stock: 15, categoria_id: 2, categoria_nombre: 'Fibras Naturales', url_imagen: 'https://images.unsplash.com/photo-1591081658714-f576fb7ea3ed?auto=format&fit=crop&w=600&q=80' },
  { id: 4, nombre: 'Chocolate de Comalcalco 70% Cacao', descripcion: 'Barra de chocolate gourmet (100g) elaborado con cacao criollo orgánico cultivado y procesado de forma ancestral en las haciendas de Comalcalco.', precio: 75.00, stock: 120, categoria_id: 4, categoria_nombre: 'Dulces y Alimentos', url_imagen: 'https://images.unsplash.com/photo-1548907040-4d42b52145ea?auto=format&fit=crop&w=600&q=80' },
  { id: 5, nombre: 'Cabeza Olmeca de Barro', descripcion: 'Réplica detallada de la cabeza colosal olmeca elaborada a mano con barro rojo de la zona de Jalpa de Méndez. Ideal para decoración.', precio: 190.00, stock: 20, categoria_id: 1, categoria_nombre: 'Alfarería y Barro', url_imagen: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=600&q=80' },
  { id: 6, font: 'Salsa de Chile Amashito', nombre: 'Salsa de Chile Amashito', descripcion: 'Deliciosa salsa picante elaborada con chile amashito silvestre, típico de Tabasco, y un toque de limón. Acompañamiento perfecto para mariscos.', precio: 65.00, stock: 0, categoria_id: 4, categoria_nombre: 'Dulces y Alimentos', url_imagen: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80' }
];

const Marketplace = () => {
  const { user } = useAuth();
  const { addToCart, toggleFavorite, favorites } = useCart();
  const [artesanias, setArtesanias] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtros
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('');

  // UI Toast para indicar agregado exitoso
  const [toastMessage, setToastMessage] = useState('');
  const [demoMode, setDemoMode] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  useEffect(() => {
    const loadMarketplace = async () => {
      try {
        setLoading(true);
        // Construir endpoint con query parameters
        let endpoint = '/artesanias';
        const queryParams = [];
        if (selectedCategory) queryParams.push(`categoria_id=${selectedCategory}`);
        if (search) queryParams.push(`buscar=${search}`);
        if (sortBy) queryParams.push(`ordenar=${sortBy}`);
        
        if (queryParams.length > 0) {
          endpoint += `?${queryParams.join('&')}`;
        }

        const data = await api.get(endpoint);
        const catData = await api.get('/artesanias/categorias');
        
        if (data.status === 'success' && data.artesanias.length > 0) {
          setArtesanias(data.artesanias);
          setCategorias(catData.categorias || MOCK_CATEGORIAS);
          setDemoMode(false);
        } else {
          setArtesanias(MOCK_ARTESANIAS);
          setCategorias(MOCK_CATEGORIAS);
          setDemoMode(true);
        }
      } catch (error) {
        console.warn('Servidor local offline. Cargando mockup para tienda.');
        setArtesanias(MOCK_ARTESANIAS);
        setCategorias(MOCK_CATEGORIAS);
        setDemoMode(true);
      } finally {
        setLoading(false);
      }
    };

    loadMarketplace();
  }, [selectedCategory, search, sortBy]);

  const handleAddToCart = async (product) => {
    if (!user) {
      showToast('⚠️ Debes iniciar sesión para agregar productos.');
      return;
    }

    try {
      await addToCart(product.id, 1);
      showToast(`🛒 ¡${product.nombre} agregado al carrito!`);
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  };

  const handleFavoriteClick = async (product) => {
    if (!user) {
      showToast('⚠️ Debes iniciar sesión para guardar favoritos.');
      return;
    }

    try {
      await toggleFavorite(product.id);
      const isFav = favorites.some(fav => fav.id === product.id);
      showToast(isFav ? `💔 Removido de favoritos.` : `💖 Guardado en favoritos.`);
    } catch (err) {
      console.error(err);
    }
  };

  const isFavorite = (productId) => favorites.some(fav => fav.id === productId);

  return (
    <div className="flex-grow pb-20">
      
      {/* Banner de Presentación */}
      <section className="relative bg-gradient-to-r from-cacao-900 to-cacao-950 text-white py-16 px-4">
        {/* Gráfico decorativo de fondo */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e7d2ca_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative z-10 max-w-7xl mx-auto text-center space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-sans">
            El Edén del Artesano
          </h1>
          <p className="text-sm sm:text-base text-cacao-200 max-w-2xl mx-auto font-light">
            Adquiere piezas únicas talladas a mano, textiles tradicionales y el chocolate más fino de la región de Tabasco.
          </p>
        </div>
      </section>

      {/* Banner de Modo Demostración */}
      {demoMode && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 py-3 px-4">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs font-medium">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0" />
            <span><strong>Modo de Demostración:</strong> Servidor o base de datos PostgreSQL offline. Cargando catálogo e inventario local.</span>
          </div>
        </div>
      )}

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 animate-slideUp border border-slate-800">
          <Check className="h-4 w-4 text-eden-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Filtros e Inventario */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Barra Lateral de Filtros */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-200/50 space-y-6">
            
            {/* Buscador */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Buscar Producto</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ej: sombrero, jícara..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eden-500 bg-white text-sm"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            {/* Categorías */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Categoría</label>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`w-full text-left py-1.5 px-3 rounded-lg text-sm font-medium transition-premium ${
                    selectedCategory === '' 
                      ? 'bg-cacao-100 text-cacao-800' 
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Todas las categorías
                </button>
                {categorias.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full text-left py-1.5 px-3 rounded-lg text-sm font-medium transition-premium ${
                      selectedCategory === cat.id 
                        ? 'bg-cacao-100 text-cacao-800' 
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </div>
            </div>

            {/* Ordenar */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Ordenar Por</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-eden-500"
              >
                <option value="">Recientes</option>
                <option value="precio_asc">Precio: Menor a Mayor</option>
                <option value="precio_desc">Precio: Mayor a Menor</option>
              </select>
            </div>

          </div>
        </aside>

        {/* Listado de Artículos */}
        <section className="lg:col-span-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader className="animate-spin h-8 w-8 text-cacao-600" />
              <p className="text-sm text-slate-500 mt-4">Cargando el edén del artesano...</p>
            </div>
          ) : artesanias.length === 0 ? (
            <div className="text-center py-20 text-slate-500 glass-card rounded-3xl p-8 border border-dashed border-slate-200">
              <Search className="h-10 w-10 mx-auto mb-3 opacity-30 text-cacao-500" />
              <p className="font-semibold">No se encontraron artesanías.</p>
              <p className="text-xs mt-1">Prueba reajustando tus filtros de búsqueda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {artesanias.map((art) => {
                const hasStock = art.stock > 0;
                
                return (
                  <div 
                    key={art.id}
                    className="group bg-white rounded-3xl overflow-hidden border border-slate-200/50 shadow-sm hover:shadow-xl transition-premium flex flex-col justify-between"
                  >
                    
                    {/* Imagen superior */}
                    <div className="relative aspect-square overflow-hidden bg-slate-100">
                      <img 
                        src={art.url_imagen || 'https://images.unsplash.com/photo-1591081658714-f576fb7ea3ed?auto=format&fit=crop&w=600&q=80'} 
                        alt={art.nombre}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      
                      {/* Corazón favoritos */}
                      <button
                        onClick={() => handleFavoriteClick(art)}
                        className="absolute top-3 right-3 bg-white/90 p-2 rounded-full hover:bg-white transition-premium shadow-md border border-slate-100"
                      >
                        <Heart 
                          className={`h-4.5 w-4.5 transition-colors ${
                            isFavorite(art.id) 
                              ? 'fill-rose-500 text-rose-500' 
                              : 'text-slate-400 hover:text-rose-500'
                          }`} 
                        />
                      </button>

                      {/* Insignia de Stock Agotado */}
                      {!hasStock && (
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center">
                          <span className="bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                            Agotado
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Contenido descriptivo */}
                    <div className="p-5 flex-grow flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-cacao-600 uppercase tracking-widest block">
                          {art.categoria_nombre}
                        </span>
                        <h3 className="font-bold text-slate-800 group-hover:text-cacao-700 transition-premium line-clamp-1 text-base font-sans">
                          {art.nombre}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-light">
                          {art.descripcion}
                        </p>
                      </div>

                      {/* Botón y Precio */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <div>
                          <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Precio</p>
                          <span className="text-lg font-extrabold text-slate-900 font-sans">
                            ${parseFloat(art.price || art.precio).toFixed(2)}
                          </span>
                        </div>

                        <button
                          onClick={() => handleAddToCart(art)}
                          disabled={!hasStock}
                          className={`p-2.5 rounded-full shadow-sm transition-premium focus:outline-none flex items-center justify-center ${
                            hasStock 
                              ? 'bg-eden-600 hover:bg-eden-700 text-white hover:scale-105 hover:shadow-lg' 
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                          title={hasStock ? 'Añadir al carrito' : 'Sin existencias'}
                        >
                          <ShoppingCart className="h-4.5 w-4.5" />
                        </button>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </section>

      </main>
    </div>
  );
};

export default Marketplace;
