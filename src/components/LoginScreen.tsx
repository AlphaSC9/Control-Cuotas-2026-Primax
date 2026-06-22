/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Key, ChevronRight, Fuel, LogIn } from 'lucide-react';
import { User } from '../types';

interface LoginScreenProps {
  users: User[];
  onLogin: (user: User) => void;
}

export default function LoginScreen({ users, onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123'); // Default simple password
  const [error, setError] = useState('');

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedUser = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (matchedUser) {
      const requiredPassword = matchedUser.password || '123';
      if (password === requiredPassword) {
        setError('');
        onLogin(matchedUser);
      } else {
        setError('Contraseña incorrecta. Por favor verifique.');
      }
    } else {
      setError('Usuario no registrado. Pruebe "admin", "vendedor" o "terminal".');
    }
  };

  const handleQuickLogin = (user: User) => {
    onLogin(user);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden" id="login-container">
      {/* Decorative Brand Circles */}
      <div className="absolute top-[-10%] right-[-10%] w-[40rem] h-[40rem] rounded-full bg-[#FF6B00]/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40rem] h-[40rem] rounded-full bg-blue-900/20 blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-4xl bg-slate-900/80 border border-slate-800 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row z-10" id="login-card">
        {/* Left Brand Panel */}
        <div className="md:w-1/2 bg-gradient-to-br from-[#FF6B00] via-[#E65A00] to-orange-850 p-8 flex flex-col justify-between text-white relative">
          <div className="absolute inset-0 bg-black/10 mix-blend-overlay" />
          
          <div className="relative z-10">
            {/* Primax Style Logo representation */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-lg transform rotate-6">
                <Fuel className="w-7 h-7 text-[#FF6B00]" strokeWidth={2.5} />
              </div>
              <div>
                <span className="font-sans font-extrabold text-2xl tracking-tighter block leading-none">PRIMAX</span>
                <span className="text-xs uppercase font-semibold tracking-widest text-[#FFF2CC] opacity-90">Corporación</span>
              </div>
            </div>

            <h1 className="text-3xl font-bold tracking-tight mb-4">
              Sistema de Gestión de Cuotas
            </h1>
            <p className="text-orange-50 font-light leading-relaxed text-sm">
              Optimice la distribución de combustibles, el despacho por zonas y la priorización de colas en terminales en tiempo real.
            </p>
          </div>

          <div className="mt-8 relative z-10 border-t border-white/20 pt-6">
            <p className="text-xs text-orange-200 uppercase font-bold tracking-wider">Desarrollado para</p>
            <p className="text-sm font-semibold text-white">Planta de Despacho & Terminales Callao</p>
          </div>
        </div>

        {/* Right Authentication Panel */}
        <div className="md:w-1/2 p-8 flex flex-col justify-center bg-slate-900 text-slate-100">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white tracking-tight">Iniciar Sesión</h2>
            <p className="text-xs text-slate-400 mt-1">Ingrese sus credenciales de Corporación Primax o use el Acceso Rápido.</p>
          </div>

          {/* Quick Demotabs */}
          <div className="mb-6">
            <label className="block text-xs uppercase font-semibold tracking-wider text-slate-400 mb-3">
              Seleccione un Rol para probar la App:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {users.map((u) => {
                let roleColor = "";
                let roleLabel = "";
                if (u.role === 'ADMIN') {
                  roleColor = "border-red-500/30 hover:border-red-500 text-red-400 bg-red-950/20";
                  roleLabel = "Administrador";
                } else if (u.role === 'VENDEDOR') {
                  roleColor = "border-amber-500/30 hover:border-amber-500 text-amber-400 bg-amber-950/20";
                  roleLabel = "Vendedor";
                } else {
                  roleColor = "border-cyan-500/30 hover:border-cyan-500 text-cyan-400 bg-cyan-950/20";
                  roleLabel = "Terminal";
                }

                return (
                  <button
                    key={u.id}
                    onClick={() => handleQuickLogin(u)}
                    className={`flex flex-col items-center justify-between p-3 rounded-xl border text-center transition-all cursor-pointer transform hover:-translate-y-1 hover:shadow-md ${roleColor}`}
                    title={`Ingresar como ${u.name}`}
                    type="button"
                    id={`quick-login-${u.role.toLowerCase()}`}
                  >
                    <span className="text-xs font-bold leading-tight block truncate w-full">{u.name.split(' ')[0]}</span>
                    <span className="text-[9px] uppercase tracking-wider block font-semibold opacity-75 mt-1">{roleLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center my-4">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="px-3 text-xs text-slate-500 uppercase font-medium">o ingrese manualmente</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <form onSubmit={handleManualLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase" htmlFor="username">
                Usuario Académico/Correo
              </label>
              <div className="relative">
                <Shield className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  id="username"
                  type="text"
                  placeholder="ej. admin, vendedor, terminal"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-850 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-[#FF6B00] transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase" htmlFor="password">
                Contraseña
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-850 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:border-[#FF6B00] transition-colors"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-950/40 border border-red-900/50 p-2.5 rounded-lg text-center" id="error-alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2 bg-[#FF6B00] text-white hover:bg-[#E65A00] transition-all rounded-lg font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-950/20 cursor-pointer"
              id="login-button"
            >
              <LogIn className="w-4 h-4" />
              Ingresar al Sistema
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-mono">
              Corporacion Primax S.A. &copy; 2026. Todos los derechos reservados.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
