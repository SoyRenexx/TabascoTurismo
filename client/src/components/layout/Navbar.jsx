import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Menu, X, ShoppingBag, Heart, User, Compass, LogOut, Settings } from 'lucide-react';
import logo from '../../assets/logo.svg';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount, favorites } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
  const toggleUserDropdown = () => setUserDropdownOpen(!userDropdownOpen);

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) => `
    text-sm font-medium transition-premium py-2 px-3 rounded-full
    ${isActive(path) 
      ? 'bg-eden-50 text-eden-700 shadow-sm border border-eden-100/50' 
      : 'text-slate-600 hover:text-eden-600 hover:bg-slate-50'}
  `;

  return (
    <header className="sticky top-0 z-50 w-full glass-card border-b border-slate-200/50 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo y Nombre de Marca */}
          <Link to="/" className="flex items-center gap-3 group">
            <img 
              src={logo} 
              alt="TabascoTurismo Logo" 
              className="h-10 w-10 transition-premium group-hover:rotate-6"
            />
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-eden-700 to-agua-700 bg-clip-text text-transparent font-sans">
              Tabasco<span className="text-cacao-600">Turismo</span>
            </span>
          </Link>

          {/* Menú de Navegación Principal (Escritorio) */}
          <nav className="hidden md:flex space-x-2">
            <Link to="/" className={linkClass('/')}>
              Portal Turístico
            </Link>
            <Link to="/marketplace" className={linkClass('/marketplace')}>
              Marketplace
            </Link>
            <Link to="/reservaciones" className={linkClass('/reservaciones')}>
              Reservas
            </Link>
          </nav>

          {/* Botones de Acción Derecho (Escritorio) */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Favoritos */}
            <Link 
              to="/favoritos" 
              className="relative p-2 text-slate-500 hover:text-rose-500 transition-premium rounded-full hover:bg-slate-100"
              title="Favoritos"
            >
              <Heart className={`h-5 w-5 ${favorites.length > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
              {favorites.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold animate-pulse">
                  {favorites.length}
                </span>
              )}
            </Link>

            {/* Carrito */}
            <Link 
              to="/carrito" 
              className="relative p-2 text-slate-500 hover:text-eden-600 transition-premium rounded-full hover:bg-slate-100"
              title="Carrito de compras"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-eden-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Usuario / Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={toggleUserDropdown}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 transition-premium text-slate-700"
                >
                  <div className="bg-eden-100 text-eden-800 font-semibold w-8 h-8 rounded-full flex items-center justify-center text-sm border border-eden-200">
                    {user.nombre.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium max-w-[120px] truncate">{user.nombre}</span>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-slate-100 py-1.5 focus:outline-none animate-fadeIn">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs text-slate-400">Iniciaste sesión como</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">{user.email}</p>
                      <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${user.rol === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                        {user.rol === 'admin' ? 'Administrador' : 'Cliente'}
                      </span>
                    </div>

                    {user.rol === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-premium"
                      >
                        <Settings className="h-4 w-4 text-slate-400" />
                        Panel Admin
                      </Link>
                    )}

                    <Link
                      to="/mis-reservas"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-premium"
                    >
                      <Compass className="h-4 w-4 text-slate-400" />
                      Mis Reservaciones
                    </Link>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-premium border-t border-slate-100 mt-1"
                    >
                      <LogOut className="h-4 w-4" />
                      Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-eden-600 hover:bg-eden-700 text-white font-medium text-sm py-2 px-5 rounded-full shadow-md hover:shadow-lg transition-premium flex items-center gap-2"
              >
                <User className="h-4 w-4" />
                Iniciar Sesión
              </Link>
            )}
          </div>

          {/* Botón de Menú Móvil */}
          <div className="md:hidden flex items-center gap-2">
            <Link to="/carrito" className="relative p-2 text-slate-500 rounded-full hover:bg-slate-100">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-eden-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              onClick={toggleMobileMenu}
              className="p-2 text-slate-500 rounded-full hover:bg-slate-100 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Menú de Navegación Móvil */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-card border-t border-slate-200/50 px-4 pt-2 pb-4 space-y-1 animate-slideDown">
          <Link
            to="/"
            onClick={toggleMobileMenu}
            className={`block px-4 py-2 rounded-xl text-base font-medium ${isActive('/') ? 'bg-eden-50 text-eden-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Portal Turístico
          </Link>
          <Link
            to="/marketplace"
            onClick={toggleMobileMenu}
            className={`block px-4 py-2 rounded-xl text-base font-medium ${isActive('/marketplace') ? 'bg-eden-50 text-eden-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Marketplace
          </Link>
          <Link
            to="/reservaciones"
            onClick={toggleMobileMenu}
            className={`block px-4 py-2 rounded-xl text-base font-medium ${isActive('/reservaciones') ? 'bg-eden-50 text-eden-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Reservas
          </Link>
          <Link
            to="/favoritos"
            onClick={toggleMobileMenu}
            className={`block px-4 py-2 rounded-xl text-base font-medium ${isActive('/favoritos') ? 'bg-eden-50 text-eden-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Favoritos ({favorites.length})
          </Link>
          
          <div className="border-t border-slate-100 pt-2 mt-2">
            {user ? (
              <>
                <div className="px-4 py-2">
                  <p className="text-xs text-slate-400">Iniciado como</p>
                  <p className="text-sm font-semibold text-slate-800">{user.nombre}</p>
                </div>
                
                {user.rol === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={toggleMobileMenu}
                    className="block px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Panel Admin
                  </Link>
                )}
                
                <Link
                  to="/mis-reservas"
                  onClick={toggleMobileMenu}
                  className="block px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Mis Reservaciones
                </Link>
                
                <button
                  onClick={() => {
                    toggleMobileMenu();
                    logout();
                  }}
                  className="w-full text-left block px-4 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 mt-1"
                >
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={toggleMobileMenu}
                className="block text-center bg-eden-600 text-white font-medium py-2.5 px-4 rounded-xl shadow-md"
              >
                Iniciar Sesión
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
