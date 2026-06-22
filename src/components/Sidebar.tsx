/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Fuel, 
  Users, 
  MapPin, 
  TrendingUp, 
  History, 
  ArrowLeftRight, 
  LogOut, 
  User as UserIcon,
  Layers,
  ClipboardList
} from 'lucide-react';
import { User, Role } from '../types';

interface SidebarProps {
  currentUser: User;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onQuickRoleSwitch: (role: Role) => void;
}

export default function Sidebar({ 
  currentUser, 
  onLogout, 
  activeTab, 
  setActiveTab,
  onQuickRoleSwitch
}: SidebarProps) {

  // Define tabs with permission limits
  const allTabs = [
    {
      id: 'dashboard',
      label: 'Dashboard Ejecutivo',
      icon: TrendingUp,
      roles: ['ADMIN']
    },
    {
      id: 'cuotas',
      label: 'Distribución de Cuotas',
      icon: Layers,
      roles: ['ADMIN']
    },
    {
      id: 'jefes_zona',
      label: 'Reparto por Jefes de Zona',
      icon: MapPin,
      roles: ['ADMIN']
    },
    {
      id: 'pedidos',
      label: 'Ingreso de Pedidos',
      icon: ArrowLeftRight,
      roles: ['ADMIN', 'VENDEDOR']
    },
    {
      id: 'lista_atender',
      label: 'Lista a Atender',
      icon: ClipboardList,
      roles: ['ADMIN', 'TERMINAL']
    },
    {
      id: 'saldos',
      label: 'Saldos Disponibles',
      icon: Fuel,
      roles: ['ADMIN', 'VENDEDOR', 'TERMINAL']
    },
    {
      id: 'historial',
      label: 'Historial',
      icon: History,
      roles: ['ADMIN']
    },
    {
      id: 'usuarios',
      label: 'Gestión de Usuarios',
      icon: Users,
      roles: ['ADMIN']
    }
  ];

  const visibleTabs = allTabs.filter(tab => tab.roles.includes(currentUser.role));

  return (
    <aside className="w-[280px] bg-slate-950 text-slate-100 flex flex-col border-r border-slate-800 h-screen fixed left-0 top-0 z-30" id="sidebar">
      {/* Header Logotipo */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6B00] to-[#E65A00] flex items-center justify-center shadow-md">
            <Fuel className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl font-sans tracking-tight text-white block leading-none">PRIMAX</h1>
            <p className="text-[10px] text-orange-500 uppercase tracking-widest font-semibold mt-1">Gestión de Cuotas</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1" id="sidebar-nav">
        <span className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">
          Módulos del Sistema
        </span>
        
        {visibleTabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-all font-medium cursor-pointer ${
                isActive 
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-orange-950/20 font-semibold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
              }`}
              id={`sidebar-tab-${tab.id}`}
            >
              <IconComponent className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Role Simulating Trigger inside Sidebar for quick testing */}
      <div className="p-4 bg-slate-900/40 border-t border-slate-800/80 mx-2 mb-2 rounded-xl" id="role-switcher-widget">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Prueba de Roles</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>
        <div className="flex gap-1.5 justify-between">
          <button 
            type="button"
            onClick={() => onQuickRoleSwitch('ADMIN')}
            className={`flex-1 text-[9px] font-bold py-1 px-1 rounded border text-center transition-all ${
              currentUser.role === 'ADMIN' 
                ? 'bg-red-950/40 text-red-400 border-red-500/50' 
                : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-400'
            }`}
            title="Cambiar vista a Administrador"
          >
            ADMIN
          </button>
          <button 
            type="button"
            onClick={() => onQuickRoleSwitch('VENDEDOR')}
            className={`flex-1 text-[9px] font-bold py-1 px-1 rounded border text-center transition-all ${
              currentUser.role === 'VENDEDOR' 
                ? 'bg-amber-950/40 text-amber-400 border-amber-500/50' 
                : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-400'
            }`}
            title="Cambiar vista a Vendedor"
          >
            VENDEDOR
          </button>
          <button 
            type="button"
            onClick={() => onQuickRoleSwitch('TERMINAL')}
            className={`flex-1 text-[9px] font-bold py-1 px-1 rounded border text-center transition-all ${
              currentUser.role === 'TERMINAL' 
                ? 'bg-cyan-950/40 text-cyan-400 border-cyan-500/50' 
                : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-400'
            }`}
            title="Cambiar vista a Terminal"
          >
            TERMINAL
          </button>
        </div>
      </div>

      {/* Footer User Info */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex flex-col gap-3" id="sidebar-footer">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-slate-800 overflow-hidden flex-shrink-0 bg-slate-800 text-slate-400 flex items-center justify-center">
            {currentUser.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="w-5 h-5 text-slate-400" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-white truncate">{currentUser.name}</h4>
            <div className="flex items-center gap-1 mt-0.5">
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                currentUser.role === 'ADMIN' ? 'bg-red-500' : currentUser.role === 'VENDEDOR' ? 'bg-amber-500' : 'bg-cyan-500'
              }`} />
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block truncate">
                {currentUser.role === 'ADMIN' ? 'Administrador' : currentUser.role === 'VENDEDOR' ? 'Vendedor' : 'Terminal'}
              </span>
            </div>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="w-full py-1.5 bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white transition-all rounded-lg text-xs flex items-center justify-center gap-2 font-medium cursor-pointer"
          id="logout-button"
        >
          <LogOut className="w-3.5 h-3.5" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
