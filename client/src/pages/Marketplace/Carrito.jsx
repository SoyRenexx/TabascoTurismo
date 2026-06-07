import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Trash2, ShoppingBag, Plus, Minus, CreditCard, ArrowLeft, Loader } from 'lucide-react';

const Carrito = () => {
  const { user } = useAuth();
  const { 
    cart, 
    cartLoading, 
    cartSubtotal, 
    cartCount, 
    updateCartQty, 
    removeFromCart 
  } = useCart();
  const navigate = useNavigate();

  const handleQtyChange = async (item, newQty) => {
    if (newQty < 1) return;
    if (newQty > item.stock) {
      alert(`Lo sentimos, el stock máximo disponible para este artículo es ${item.stock} unidades.`);
      return;
    }
    try {
      await updateCartQty(item.carrito_item_id, newQty);
    } catch (err) {
      alert(err.message || 'Error al actualizar cantidad.');
    }
  };

  const shippingCost = cartCount > 0 ? 120.00 : 0.00; // Costo fijo simulado de envío en Tabasco
  const total = cartSubtotal + shippingCost;

  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center p-8 bg-slate-50">
        <div className="max-w-md w-full glass-card p-8 rounded-3xl text-center space-y-6 border border-slate-200">
          <ShoppingBag className="h-12 w-12 text-slate-400 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-800 font-sans">Inicia sesión para ver tu carrito</h2>
          <p className="text-sm text-slate-500 font-light">
            Debes ingresar a tu cuenta para poder gestionar tus compras y seleccionar artesanías.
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
      <div className="space-y-6">
        
        {/* Encabezado */}
        <div className="flex items-center gap-3">
          <Link to="/marketplace" className="text-slate-500 hover:text-slate-800 transition-premium p-1 hover:bg-slate-100 rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 font-sans">Tu Carrito</h1>
        </div>

        {cartLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="animate-spin h-8 w-8 text-eden-600" />
            <p className="text-sm text-slate-500 mt-4">Actualizando carrito...</p>
          </div>
        ) : cart.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl p-8 max-w-2xl mx-auto space-y-6 shadow-sm">
            <ShoppingBag className="h-16 w-16 text-slate-300 mx-auto" />
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-800 font-sans">Tu carrito está vacío</h2>
              <p className="text-sm text-slate-500 max-w-sm mx-auto font-light leading-relaxed">
                Parece que aún no has agregado ninguna artesanía típica del edén. ¡Explora y llévate algo hermoso a casa!
              </p>
            </div>
            <Link
              to="/marketplace"
              className="inline-block bg-eden-600 hover:bg-eden-700 text-white font-semibold py-2.5 px-6 rounded-full transition-premium shadow-md"
            >
              Explorar Tienda
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Listado de ítems */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <div 
                  key={item.carrito_item_id}
                  className="bg-white p-4.5 rounded-3xl border border-slate-200/50 shadow-sm hover:shadow-md transition-premium flex gap-4 items-center flex-col sm:flex-row"
                >
                  {/* Imagen */}
                  <div className="h-20 w-20 shrink-0 rounded-2xl overflow-hidden bg-slate-100">
                    <img 
                      src={item.url_imagen} 
                      alt={item.nombre} 
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Detalles */}
                  <div className="flex-grow text-center sm:text-left space-y-1">
                    <span className="text-[9px] font-bold text-cacao-600 uppercase tracking-widest block">
                      {item.categoria_nombre}
                    </span>
                    <h3 className="font-bold text-slate-800 font-sans text-sm">{item.nombre}</h3>
                    <p className="text-xs text-slate-400 font-light truncate max-w-[280px]">{item.descripcion}</p>
                  </div>

                  {/* Cantidad e Interactivos */}
                  <div className="flex items-center gap-6 shrink-0 justify-between w-full sm:w-auto">
                    
                    {/* Controles de cantidad */}
                    <div className="flex items-center gap-2 border border-slate-200 rounded-full p-1 bg-slate-50">
                      <button
                        onClick={() => handleQtyChange(item, item.cantidad - 1)}
                        disabled={item.cantidad <= 1}
                        className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 rounded-full hover:bg-white transition-premium"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-bold w-6 text-center text-slate-800">
                        {item.cantidad}
                      </span>
                      <button
                        onClick={() => handleQtyChange(item, item.cantidad + 1)}
                        className="p-1 text-slate-500 hover:text-slate-800 rounded-full hover:bg-white transition-premium"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Precios */}
                    <div className="text-right">
                      <span className="text-sm font-extrabold text-slate-800 font-sans">
                        ${(parseFloat(item.precio) * item.cantidad).toFixed(2)}
                      </span>
                      <p className="text-[10px] text-slate-400 font-light">
                        ${parseFloat(item.precio).toFixed(2)} c/u
                      </p>
                    </div>

                    {/* Eliminar */}
                    <button
                      onClick={() => removeFromCart(item.carrito_item_id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-premium rounded-full"
                      title="Eliminar producto"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>

                  </div>

                </div>
              ))}
            </div>

            {/* Resumen de compra */}
            <div className="lg:col-span-1">
              <div className="glass-card p-6.5 rounded-3xl border border-slate-200/50 space-y-6">
                <h3 className="font-extrabold text-lg text-slate-800 font-sans border-b border-slate-100 pb-3">
                  Resumen del Pedido
                </h3>

                <div className="space-y-3 text-sm text-slate-600">
                  <div className="flex justify-between">
                    <span className="font-light">Subtotal ({cartCount} artículos)</span>
                    <span className="font-bold text-slate-800">${cartSubtotal.toFixed(2)} MXN</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-light">Envío local (Tabasco)</span>
                    <span className="font-bold text-slate-800">${shippingCost.toFixed(2)} MXN</span>
                  </div>
                  
                  <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-extrabold text-slate-900 font-sans">
                    <span>Total estimado</span>
                    <span>${total.toFixed(2)} MXN</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      alert('🎉 Simulación de Compra de Artesanías finalizada con éxito. ¡Gracias por apoyar al comercio local de Tabasco!');
                      // Podemos limpiar el carrito localmente
                      // clearCartLocal(); // No implementado explícitamente para permitir múltiples testeos
                    }}
                    className="w-full bg-cacao-600 hover:bg-cacao-700 text-white font-semibold py-3 rounded-xl transition-premium shadow-md hover:shadow-lg flex items-center justify-center gap-2 focus:outline-none"
                  >
                    <CreditCard className="h-4.5 w-4.5" />
                    Proceder al Pago
                  </button>
                  <p className="text-[10px] text-center text-slate-400 mt-3 font-light">
                    Transacción de compra simulada. Entrega estimada en 3-5 días hábiles en toda la república.
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Carrito;
