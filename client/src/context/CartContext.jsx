import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [favsLoading, setFavsLoading] = useState(false);

  // Cargar carrito del servidor
  const fetchCart = async () => {
    if (!user) return;
    try {
      setCartLoading(true);
      const data = await api.get('/usuario/carrito');
      if (data.status === 'success') {
        setCart(data.carrito);
      }
    } catch (error) {
      console.error('Error al cargar el carrito:', error);
    } finally {
      setCartLoading(false);
    }
  };

  // Cargar favoritos del servidor
  const fetchFavorites = async () => {
    if (!user) return;
    try {
      setFavsLoading(true);
      const data = await api.get('/usuario/favoritos');
      if (data.status === 'success') {
        setFavorites(data.favoritos);
      }
    } catch (error) {
      console.error('Error al cargar favoritos:', error);
    } finally {
      setFavsLoading(false);
    }
  };

  // Escuchar cambios de sesión para cargar/limpiar
  useEffect(() => {
    if (user) {
      fetchCart();
      fetchFavorites();
    } else {
      setCart([]);
      setFavorites([]);
    }
  }, [user]);

  // Agregar al carrito
  const addToCart = async (artesania_id, cantidad = 1) => {
    if (!user) throw new Error('Debes iniciar sesión para agregar al carrito.');
    try {
      const data = await api.post('/usuario/carrito', { artesania_id, cantidad });
      await fetchCart();
      return data;
    } catch (error) {
      console.error('Error al agregar al carrito:', error);
      throw error;
    }
  };

  // Actualizar cantidad en carrito
  const updateCartQty = async (itemId, cantidad) => {
    try {
      await api.put(`/usuario/carrito/${itemId}`, { cantidad });
      // Actualizar estado local directamente para mayor fluidez, luego refetch
      setCart(prev => prev.map(item => item.carrito_item_id === itemId ? { ...item, cantidad } : item));
    } catch (error) {
      console.error('Error al actualizar cantidad:', error);
      await fetchCart(); // Revertir en caso de error
      throw error;
    }
  };

  // Remover del carrito
  const removeFromCart = async (itemId) => {
    try {
      await api.delete(`/usuario/carrito/${itemId}`);
      setCart(prev => prev.filter(item => item.carrito_item_id !== itemId));
    } catch (error) {
      console.error('Error al remover del carrito:', error);
      await fetchCart();
    }
  };

  // Limpiar carrito completo (local)
  const clearCartLocal = () => {
    setCart([]);
  };

  // Agregar a favoritos
  const toggleFavorite = async (artesania_id) => {
    if (!user) throw new Error('Debes iniciar sesión para guardar favoritos.');
    const isFav = favorites.some(fav => fav.id === artesania_id);
    
    try {
      if (isFav) {
        await api.delete(`/usuario/favoritos/${artesania_id}`);
        setFavorites(prev => prev.filter(fav => fav.id !== artesania_id));
      } else {
        await api.post('/usuario/favoritos', { artesania_id });
        await fetchFavorites();
      }
    } catch (error) {
      console.error('Error al cambiar favorito:', error);
      await fetchFavorites();
    }
  };

  // Contadores y Subtotales calculados dinámicamente
  const cartCount = cart.reduce((acc, item) => acc + item.cantidad, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + (parseFloat(item.precio) * item.cantidad), 0);

  return (
    <CartContext.Provider value={{
      cart,
      favorites,
      cartLoading,
      favsLoading,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCartLocal,
      toggleFavorite,
      fetchCart,
      fetchFavorites
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe ser utilizado dentro de un CartProvider');
  }
  return context;
};
