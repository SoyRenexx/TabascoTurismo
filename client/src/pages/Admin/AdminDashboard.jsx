import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { 
  Plus, Edit, Trash2, ShieldAlert, Compass, ShoppingBag, 
  CreditCard, Loader, Save, X, Calendar, User, Eye, AlertTriangle 
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Estados de carga de datos
  const [destinos, setDestinos] = useState([]);
  const [artesanias, setArtesanias] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('destinos'); // destinos | artesanias | reservas
  const [demoMode, setDemoMode] = useState(false);

  // Estados de Modales y Formularios
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('destino'); // destino | artesania
  const [editMode, setEditMode] = useState(false); // false = agregar, true = editar
  const [selectedId, setSelectedId] = useState(null);

  // Formulario Destino
  const [destForm, setDestForm] = useState({
    titulo: '', descripcion: '', ubicacion: '', costo_estimado: 0, categoria: 'Ecoturismo', es_destacado: false, url_imagen: ''
  });

  // Formulario Artesanía
  const [artForm, setArtForm] = useState({
    nombre: '', descripcion: '', precio: 0, stock: 10, categoria_id: 1, url_imagen: ''
  });

  // Verificar rol
  useEffect(() => {
    if (!user || user.rol !== 'admin') {
      const timer = setTimeout(() => navigate('/'), 2000);
      return () => clearTimeout(timer);
    }
  }, [user, navigate]);

  // Cargar datos
  const loadData = async () => {
    if (!user || user.rol !== 'admin') return;
    try {
      setLoading(true);
      const destsData = await api.get('/destinos');
      const artsData = await api.get('/artesanias');
      const catsData = await api.get('/artesanias/categorias');
      const resData = await api.get('/reservas/admin');

      setDestinos(destsData.destinos);
      setArtesanias(artsData.artesanias);
      setCategorias(catsData.categorias);
      setReservas(resData.reservaciones);
      setDemoMode(false);
    } catch (error) {
      console.warn('Servidor offline. Usando simulación local en Panel Admin.');
      setDemoMode(true);
      // Cargar mockups locales iniciales si fallan las peticiones
      setDestinos([
        { id: 1, titulo: 'Pantanos de Centla', descripcion: 'Humedales naturales.', ubicacion: 'Centla, Tabasco', costo_estimado: 450.00, categoria: 'Ecoturismo', es_destacado: true, imagenes: [{url_imagen: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80'}] },
        { id: 2, titulo: 'Ruta del Cacao', descripcion: 'Haciendas cacaoteras.', ubicacion: 'Comalcalco, Tabasco', costo_estimado: 600.00, categoria: 'Cultural', es_destacado: true, imagenes: [{url_imagen: 'https://images.unsplash.com/photo-1587132137056-bfbf0166836e?auto=format&fit=crop&w=600&q=80'}] }
      ]);
      setArtesanias([
        { id: 1, nombre: 'Sombrero de Chontalpa', descripcion: 'Fibras naturales.', precio: 280.00, stock: 45, categoria_id: 2, categoria_nombre: 'Fibras Naturales', url_imagen: 'https://images.unsplash.com/photo-1533055640609-24b498dfd74c?auto=format&fit=crop&w=600&q=80' }
      ]);
      setCategorias([
        { id: 1, nombre: 'Alfarería y Barro' },
        { id: 2, nombre: 'Fibras Naturales' }
      ]);
      setReservas([
        { id: 101, usuario_nombre: 'Carlos Mendoza', usuario_email: 'cliente@gmail.com', viaje_titulo: 'Tour Cacao, Chocolate y Ruinas Mayas', fecha_salida: '2026-06-20', total: 2400.00, estado: 'pendiente' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  if (!user || user.rol !== 'admin') {
    return (
      <div className="flex-grow flex items-center justify-center p-8 bg-slate-50">
        <div className="max-w-md w-full glass-card p-8 rounded-3xl text-center space-y-4 border border-red-100">
          <ShieldAlert className="h-12 w-12 text-red-500 mx-auto animate-bounce" />
          <h2 className="text-xl font-bold text-slate-800 font-sans">Acceso Restringido</h2>
          <p className="text-sm text-slate-500 font-light">
            No tienes privilegios de administrador. Serás redirigido a la página de inicio.
          </p>
        </div>
      </div>
    );
  }

  // --- CRUD DESTINO ---
  const handleOpenDestinoModal = (dest = null) => {
    setModalType('destino');
    if (dest) {
      setEditMode(true);
      setSelectedId(dest.id);
      setDestForm({
        titulo: dest.titulo,
        descripcion: dest.descripcion,
        ubicacion: dest.ubicacion,
        costo_estimado: parseFloat(dest.costo_estimado),
        categoria: dest.categoria,
        es_destacado: dest.es_destacado,
        url_imagen: dest.imagenes && dest.imagenes[0] ? dest.imagenes[0].url_imagen : ''
      });
    } else {
      setEditMode(false);
      setDestForm({
        titulo: '', descripcion: '', ubicacion: '', costo_estimado: 0, categoria: 'Ecoturismo', es_destacado: false, url_imagen: ''
      });
    }
    setModalOpen(true);
  };

  const handleSaveDestino = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...destForm,
        imagenes: destForm.url_imagen ? [{ url_imagen: destForm.url_imagen, descripcion_imagen: destForm.titulo }] : []
      };

      if (demoMode) {
        // Simulación CRUD Local
        if (editMode) {
          setDestinos(prev => prev.map(d => d.id === selectedId ? { ...d, ...payload, id: selectedId, imagenes: payload.imagenes } : d));
        } else {
          setDestinos(prev => [...prev, { ...payload, id: Math.floor(Math.random() * 1000) + 1 }]);
        }
      } else {
        if (editMode) {
          await api.put(`/destinos/${selectedId}`, payload);
        } else {
          await api.post('/destinos', payload);
        }
        await loadData();
      }
      setModalOpen(false);
    } catch (err) {
      alert(err.message || 'Error al guardar el destino.');
    }
  };

  const handleDeleteDestino = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este destino turístico?')) return;
    try {
      if (demoMode) {
        setDestinos(prev => prev.filter(d => d.id !== id));
      } else {
        await api.delete(`/destinos/${id}`);
        await loadData();
      }
    } catch (err) {
      alert(err.message || 'Error al eliminar el destino.');
    }
  };

  // --- CRUD ARTESANÍA ---
  const handleOpenArtesaniaModal = (art = null) => {
    setModalType('artesania');
    if (art) {
      setEditMode(true);
      setSelectedId(art.id);
      setArtForm({
        nombre: art.nombre,
        descripcion: art.descripcion,
        precio: parseFloat(art.precio),
        stock: parseInt(art.stock),
        categoria_id: art.categoria_id || 1,
        url_imagen: art.url_imagen || ''
      });
    } else {
      setEditMode(false);
      setArtForm({
        nombre: '', descripcion: '', precio: 0, stock: 10, categoria_id: categorias[0]?.id || 1, url_imagen: ''
      });
    }
    setModalOpen(true);
  };

  const handleSaveArtesania = async (e) => {
    e.preventDefault();
    try {
      const catObj = categorias.find(c => c.id === parseInt(artForm.categoria_id));
      const payload = {
        ...artForm,
        categoria_id: parseInt(artForm.categoria_id),
        categoria_nombre: catObj ? catObj.nombre : ''
      };

      if (demoMode) {
        if (editMode) {
          setArtesanias(prev => prev.map(a => a.id === selectedId ? { ...a, ...payload, id: selectedId } : a));
        } else {
          setArtesanias(prev => [...prev, { ...payload, id: Math.floor(Math.random() * 1000) + 1 }]);
        }
      } else {
        if (editMode) {
          await api.put(`/artesanias/${selectedId}`, payload);
        } else {
          await api.post('/artesanias', payload);
        }
        await loadData();
      }
      setModalOpen(false);
    } catch (err) {
      alert(err.message || 'Error al guardar la artesanía.');
    }
  };

  const handleDeleteArtesania = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto del Marketplace?')) return;
    try {
      if (demoMode) {
        setArtesanias(prev => prev.filter(a => a.id !== id));
      } else {
        await api.delete(`/artesanias/${id}`);
        await loadData();
      }
    } catch (err) {
      alert(err.message || 'Error al eliminar el producto.');
    }
  };

  // --- CAMBIAR ESTADO RESERVA ---
  const handleChangeReservaStatus = async (id, newStatus) => {
    try {
      if (demoMode) {
        setReservas(prev => prev.map(r => r.id === id ? { ...r, estado: newStatus } : r));
      } else {
        await api.patch(`/reservas/${id}/estado`, { estado: newStatus });
        await loadData();
      }
    } catch (err) {
      alert(err.message || 'Error al actualizar estado de la reserva.');
    }
  };

  return (
    <div className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="space-y-8 animate-fadeIn">
        
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 font-sans tracking-tight">Panel Administrativo</h1>
            <p className="text-sm text-slate-500 mt-1">Gestión interna de contenidos, catálogo e historial de compras.</p>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200">
            Rol: Administrador
          </span>
        </div>

        {/* Alerta demo */}
        {demoMode && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl flex items-center gap-2 text-xs">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0" />
            <span><strong>Modo de Demostración:</strong> Base de datos PostgreSQL offline. Habilitada simulación CRUD local interactiva en memoria.</span>
          </div>
        )}

        {/* Tabs de Selección */}
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('destinos')}
            className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold border-b-2 transition-premium focus:outline-none ${
              activeTab === 'destinos'
                ? 'border-eden-600 text-eden-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Compass className="h-4.5 w-4.5" />
            Destinos Turísticos
          </button>
          
          <button
            onClick={() => setActiveTab('artesanias')}
            className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold border-b-2 transition-premium focus:outline-none ${
              activeTab === 'artesanias'
                ? 'border-cacao-600 text-cacao-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            Catálogo Artesanías
          </button>
          
          <button
            onClick={() => setActiveTab('reservas')}
            className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold border-b-2 transition-premium focus:outline-none ${
              activeTab === 'reservas'
                ? 'border-agua-600 text-agua-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <CreditCard className="h-4.5 w-4.5" />
            Reservaciones
          </button>
        </div>

        {/* Tab CONTENT */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="animate-spin h-8 w-8 text-slate-400" />
            <p className="text-sm text-slate-500 mt-4">Actualizando datos del panel...</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* TABS 1: DESTINOS */}
            {activeTab === 'destinos' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-800 font-sans">Listado de Destinos</h3>
                  <button
                    onClick={() => handleOpenDestinoModal(null)}
                    className="bg-eden-600 hover:bg-eden-700 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-md transition-premium flex items-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    Nuevo Destino
                  </button>
                </div>

                <div className="bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-sm">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Destino</th>
                        <th className="px-6 py-4">Ubicación</th>
                        <th className="px-6 py-4">Categoría</th>
                        <th className="px-6 py-4">Costo Estimado</th>
                        <th className="px-6 py-4 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {destinos.map(d => (
                        <tr key={d.id} className="hover:bg-slate-50/50 transition-premium">
                          <td className="px-6 py-4.5 font-bold text-slate-800">{d.titulo}</td>
                          <td className="px-6 py-4.5">{d.ubicacion}</td>
                          <td className="px-6 py-4.5">
                            <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {d.categoria}
                            </span>
                          </td>
                          <td className="px-6 py-4.5">${parseFloat(d.costo_estimado).toFixed(2)}</td>
                          <td className="px-6 py-4.5 text-center">
                            <div className="inline-flex gap-2">
                              <button
                                onClick={() => handleOpenDestinoModal(d)}
                                className="p-1.5 text-slate-400 hover:text-eden-600 hover:bg-slate-100 rounded-lg transition-premium"
                                title="Editar"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteDestino(d.id)}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-premium"
                                title="Eliminar"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TABS 2: ARTESANÍAS */}
            {activeTab === 'artesanias' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-800 font-sans">Catálogo de Artesanías</h3>
                  <button
                    onClick={() => handleOpenArtesaniaModal(null)}
                    className="bg-cacao-600 hover:bg-cacao-700 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-md transition-premium flex items-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    Nueva Artesanía
                  </button>
                </div>

                <div className="bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-sm">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Producto</th>
                        <th className="px-6 py-4">Categoría</th>
                        <th className="px-6 py-4">Precio</th>
                        <th className="px-6 py-4">Stock</th>
                        <th className="px-6 py-4 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {artesanias.map(a => (
                        <tr key={a.id} className="hover:bg-slate-50/50 transition-premium">
                          <td className="px-6 py-4.5 font-bold text-slate-800">{a.nombre}</td>
                          <td className="px-6 py-4.5">
                            <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {a.categoria_nombre}
                            </span>
                          </td>
                          <td className="px-6 py-4.5">${parseFloat(a.precio).toFixed(2)}</td>
                          <td className="px-6 py-4.5">
                            <span className={`font-bold ${a.stock < 5 ? 'text-red-500 animate-pulse' : 'text-slate-700'}`}>
                              {a.stock}
                            </span>
                          </td>
                          <td className="px-6 py-4.5 text-center">
                            <div className="inline-flex gap-2">
                              <button
                                onClick={() => handleOpenArtesaniaModal(a)}
                                className="p-1.5 text-slate-400 hover:text-cacao-600 hover:bg-slate-100 rounded-lg transition-premium"
                                title="Editar"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteArtesania(a.id)}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-premium"
                                title="Eliminar"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TABS 3: RESERVACIONES */}
            {activeTab === 'reservas' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 font-sans">Reservaciones Contratadas</h3>
                
                <div className="bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-sm">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4">ID / Cliente</th>
                        <th className="px-6 py-4">Tour / Salida</th>
                        <th className="px-6 py-4">Total</th>
                        <th className="px-6 py-4">Estado</th>
                        <th className="px-6 py-4 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reservas.map(r => {
                        const dateText = r.fecha_salida ? r.fecha_salida.split('T')[0] : '';
                        
                        return (
                          <tr key={r.id} className="hover:bg-slate-50/50 transition-premium">
                            <td className="px-6 py-4.5">
                              <p className="font-bold text-slate-800">#{r.id}</p>
                              <p className="text-xs text-slate-400 font-light">{r.usuario_nombre} ({r.usuario_email})</p>
                            </td>
                            <td className="px-6 py-4.5">
                              <p className="font-medium text-slate-700">{r.viaje_titulo}</p>
                              <p className="text-xs text-slate-400 font-light">Salida: {dateText}</p>
                            </td>
                            <td className="px-6 py-4.5 font-bold text-slate-800">${parseFloat(r.total).toFixed(2)}</td>
                            <td className="px-6 py-4.5">
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                r.estado === 'confirmada' ? 'bg-green-100 text-green-800' :
                                r.estado === 'cancelada' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {r.estado}
                              </span>
                            </td>
                            <td className="px-6 py-4.5 text-center">
                              <select
                                value={r.estado}
                                onChange={(e) => handleChangeReservaStatus(r.id, e.target.value)}
                                className="text-xs py-1 px-2 border border-slate-200 rounded-lg bg-white focus:outline-none"
                              >
                                <option value="pendiente">Pendiente</option>
                                <option value="confirmada">Confirmada</option>
                                <option value="cancelada">Cancelada</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}

      </div>

      {/* MODAL CRUD (DESTINO / ARTESANIA) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-md w-full max-h-[90vh] flex flex-col border border-slate-100 animate-slideUp">
            
            {/* Cabecera */}
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-slate-900 font-sans text-base">
                {editMode ? 'Editar' : 'Agregar'} {modalType === 'destino' ? 'Destino Turístico' : 'Producto de Tienda'}
              </h3>
              <button 
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-150 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Cuerpo del Formulario */}
            <div className="p-6 overflow-y-auto flex-grow">
              
              {/* Formulario de Destino */}
              {modalType === 'destino' && (
                <form onSubmit={handleSaveDestino} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Título</label>
                    <input
                      type="text"
                      required
                      value={destForm.titulo}
                      onChange={(e) => setDestForm(prev => ({ ...prev, titulo: e.target.value }))}
                      className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      placeholder="Ej: Pantanos de Centla"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Categoría</label>
                      <select
                        value={destForm.categoria}
                        onChange={(e) => setDestForm(prev => ({ ...prev, categoria: e.target.value }))}
                        className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      >
                        <option value="Ecoturismo">Ecoturismo</option>
                        <option value="Aventura">Aventura</option>
                        <option value="Cultural">Cultural</option>
                        <option value="Gastronómico">Gastronómico</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Costo Estimado</label>
                      <input
                        type="number"
                        required
                        value={destForm.costo_estimado}
                        onChange={(e) => setDestForm(prev => ({ ...prev, costo_estimado: e.target.value }))}
                        className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Ubicación</label>
                    <input
                      type="text"
                      required
                      value={destForm.ubicacion}
                      onChange={(e) => setDestForm(prev => ({ ...prev, ubicacion: e.target.value }))}
                      className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      placeholder="Ej: Centla, Tabasco"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">URL de Imagen</label>
                    <input
                      type="text"
                      value={destForm.url_imagen}
                      onChange={(e) => setDestForm(prev => ({ ...prev, url_imagen: e.target.value }))}
                      className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Descripción</label>
                    <textarea
                      required
                      rows={3}
                      value={destForm.descripcion}
                      onChange={(e) => setDestForm(prev => ({ ...prev, descripcion: e.target.value }))}
                      className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm resize-none"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="es_destacado"
                      checked={destForm.es_destacado}
                      onChange={(e) => setDestForm(prev => ({ ...prev, es_destacado: e.target.checked }))}
                      className="rounded border-slate-200 text-eden-600 focus:ring-eden-500"
                    />
                    <label htmlFor="es_destacado" className="text-xs font-semibold text-slate-700">Mostrar como Destacado en Inicio</label>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-eden-600 hover:bg-eden-700 text-white font-semibold py-3 rounded-xl shadow-md transition-premium flex items-center justify-center gap-1.5 mt-4"
                  >
                    <Save className="h-4.5 w-4.5" />
                    Guardar Destino
                  </button>
                </form>
              )}

              {/* Formulario de Artesanía */}
              {modalType === 'artesania' && (
                <form onSubmit={handleSaveArtesania} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nombre de la Artesanía</label>
                    <input
                      type="text"
                      required
                      value={artForm.nombre}
                      onChange={(e) => setArtForm(prev => ({ ...prev, nombre: e.target.value }))}
                      className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      placeholder="Ej: Sombrero de Palma"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Categoría</label>
                      <select
                        value={artForm.categoria_id}
                        onChange={(e) => setArtForm(prev => ({ ...prev, categoria_id: e.target.value }))}
                        className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      >
                        {categorias.map(c => (
                          <option key={c.id} value={c.id}>{c.name || c.nombre}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Precio</label>
                      <input
                        type="number"
                        required
                        value={artForm.precio}
                        onChange={(e) => setArtForm(prev => ({ ...prev, precio: e.target.value }))}
                        className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Inventario (Stock)</label>
                      <input
                        type="number"
                        required
                        value={artForm.stock}
                        onChange={(e) => setArtForm(prev => ({ ...prev, stock: e.target.value }))}
                        className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">URL de Imagen</label>
                      <input
                        type="text"
                        value={artForm.url_imagen}
                        onChange={(e) => setArtForm(prev => ({ ...prev, url_imagen: e.target.value }))}
                        className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm"
                        placeholder="https://images.unsplash.com/..."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Descripción</label>
                    <textarea
                      required
                      rows={3}
                      value={artForm.descripcion}
                      onChange={(e) => setArtForm(prev => ({ ...prev, descripcion: e.target.value }))}
                      className="w-full py-2 px-3 border border-slate-200 rounded-xl bg-white text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-cacao-600 hover:bg-cacao-700 text-white font-semibold py-3 rounded-xl shadow-md transition-premium flex items-center justify-center gap-1.5 mt-4"
                  >
                    <Save className="h-4.5 w-4.5" />
                    Guardar Artesanía
                  </button>
                </form>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
