import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.svg';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo y Eslogan */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img src={logo} alt="TabascoTurismo Logo" className="h-9 w-9 brightness-125" />
              <span className="text-xl font-bold tracking-tight text-white">
                Tabasco<span className="text-eden-400">Turismo</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm">
              Tu portal integral para explorar el "Edén de México". Encuentra las mejores rutas ecoturísticas, adquiere artesanías hechas por manos tabasqueñas y reserva experiencias inolvidables.
            </p>
          </div>

          {/* Enlaces de Navegación */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">Plataforma</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-eden-400 transition-premium">
                  Portal Turístico
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="hover:text-eden-400 transition-premium">
                  Marketplace de Artesanías
                </Link>
              </li>
              <li>
                <Link to="/reservaciones" className="hover:text-eden-400 transition-premium">
                  Reserva de Viajes
                </Link>
              </li>
            </ul>
          </div>

          {/* Contacto & Información de Región */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">Rutas de Tabasco</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>• Ruta del Cacao al Chocolate</li>
              <li>• Ruta Aventura en la Sierra</li>
              <li>• Ruta Pantanos y Biosfera</li>
              <li>• Villahermosa Metropolitana</li>
            </ul>
          </div>

        </div>

        {/* Separador e Información de Copyright */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} TabascoTurismo. Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-300 transition-premium">Términos de Servicio</a>
            <a href="#" className="hover:text-slate-300 transition-premium">Política de Privacidad</a>
            <a href="#" className="hover:text-slate-300 transition-premium">Contacto</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
