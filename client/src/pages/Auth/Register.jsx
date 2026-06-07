import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Compass, User, Mail, Lock, AlertCircle, Loader } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre || !email || !password || !confirmPassword) {
      setError('Por favor llena todos los campos.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      setError('');
      setSubmitting(true);
      await register(nombre, email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Error al crear la cuenta. Intenta con otro correo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-tr from-eden-50 via-slate-50 to-agua-50 relative overflow-hidden">
      
      {/* Decoraciones */}
      <div className="absolute top-12 left-12 w-64 h-64 bg-eden-200/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-12 right-12 w-80 h-80 bg-agua-200/20 rounded-full blur-3xl"></div>

      <div className="max-w-md w-full space-y-8 glass-card p-8 rounded-3xl shadow-xl border border-white/50 relative z-10">
        
        {/* Encabezado */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-eden-100 text-eden-600 flex items-center justify-center border border-eden-200 shadow-inner">
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-900 tracking-tight font-sans">
            Crea tu cuenta
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Regístrate para reservar viajes y comprar artesanías locales.
          </p>
        </div>

        {/* Formulario */}
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-sm text-red-800 animate-shake">
              <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            
            {/* Nombre */}
            <div>
              <label htmlFor="nombre" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Nombre Completo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="h-5 w-5" />
                </div>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eden-500 focus:border-eden-500 bg-white/80 transition-premium text-sm text-slate-800"
                  placeholder="Juan Pérez"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eden-500 focus:border-eden-500 bg-white/80 transition-premium text-sm text-slate-800"
                  placeholder="ejemplo@correo.com"
                />
              </div>
            </div>

            {/* Contraseña */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eden-500 focus:border-eden-500 bg-white/80 transition-premium text-sm text-slate-800"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
            </div>

            {/* Confirmar Contraseña */}
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Confirmar Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eden-500 focus:border-eden-500 bg-white/80 transition-premium text-sm text-slate-800"
                  placeholder="Repite tu contraseña"
                />
              </div>
            </div>

          </div>

          <div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-eden-600 hover:bg-eden-700 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eden-500 transition-premium disabled:opacity-50"
            >
              {submitting ? (
                <Loader className="animate-spin h-5 w-5 text-white" />
              ) : (
                'Registrarse'
              )}
            </button>
          </div>
        </form>

        {/* Link a Login */}
        <div className="text-center text-sm text-slate-500 pt-4 border-t border-slate-100">
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login" className="font-semibold text-eden-600 hover:text-eden-700 transition-premium">
            Inicia sesión aquí
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Register;
