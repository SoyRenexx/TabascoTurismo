import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Páginas
import Portal from './pages/Portal/Portal';
import Marketplace from './pages/Marketplace/Marketplace';
import Carrito from './pages/Marketplace/Carrito';
import Favoritos from './pages/Marketplace/Favoritos';
import Reservaciones from './pages/Reservaciones/Reservaciones';
import MisReservas from './pages/Reservaciones/MisReservas';
import AdminDashboard from './pages/Admin/AdminDashboard';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen flex flex-col bg-slate-50">
            {/* Barra de navegación global */}
            <Navbar />
            
            {/* Contenido principal de la página */}
            <main className="flex-grow flex flex-col">
              <Routes>
                {/* Rutas Públicas */}
                <Route path="/" element={<Portal />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/reservaciones" element={<Reservaciones />} />
                
                {/* Rutas de Autenticación */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Rutas Privadas / Clientes */}
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/favoritos" element={<Favoritos />} />
                <Route path="/mis-reservas" element={<MisReservas />} />
                
                {/* Rutas Administrativas */}
                <Route path="/admin" element={<AdminDashboard />} />
              </Routes>
            </main>
            
            {/* Pie de página global */}
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
