/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  TrendingUp, 
  Layers, 
  ShieldAlert, 
  CheckSquare, 
  Clock, 
  HelpCircle, 
  Sparkles,
  BarChart4,
  MapPin,
  Flame,
  ArrowUpRight,
  Download
} from 'lucide-react';
import { FuelQuota, Order, ZoneAllocation } from '../types';

interface DashboardViewProps {
  orders: Order[];
  quotas: FuelQuota[];
  zones: ZoneAllocation[];
}

export default function DashboardView({ orders, quotas, zones }: DashboardViewProps) {
  
  // DYNAMIC COMPUTATIONS FOR CORPORATE INTEGRITY
  const totalCuotaVal = quotas.reduce((sum, q) => sum + q.totalQuota, 0); // Consolidado
  
  // Assigned: sum of quantities in all orders
  const assignedVal = orders.reduce((sum, o) => {
    return sum + o.dieselQuantity + o.regularQuantity + o.premiumQuantity;
  }, 0);

  // Disponible
  const disponibleVal = Math.max(0, totalCuotaVal - assignedVal);

  // Billing (Facturado Status)
  const billedVal = orders
    .filter(o => o.status === 'Facturado' || o.status === 'Atendido')
    .reduce((sum, o) => sum + o.dieselQuantity + o.regularQuantity + o.premiumQuantity, 0);

  // Pending (Pendiente)
  const pendingVal = orders
    .filter(o => o.status === 'Pendiente')
    .reduce((sum, o) => sum + o.dieselQuantity + o.regularQuantity + o.premiumQuantity, 0);

  // Por Confirmar
  const confirmarVal = orders
    .filter(o => o.status === 'Por Confirmar')
    .reduce((sum, o) => sum + o.dieselQuantity + o.regularQuantity + o.premiumQuantity, 0);

  // Product aggregations for graph
  const productTotals = {
    diesel: orders.reduce((sum, o) => sum + o.dieselQuantity, 0),
    regular: orders.reduce((sum, o) => sum + o.regularQuantity, 0),
    premium: orders.reduce((sum, o) => sum + o.premiumQuantity, 0)
  };

  const maxProductVal = Math.max(productTotals.diesel, productTotals.regular, productTotals.premium, 1000);

  return (
    <div className="space-y-6" id="dashboard-view-wrapper">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Resumen Operativo</h2>
          <p className="text-slate-500 text-sm mt-1">Visualización de alto nivel del estado de cuotas virtuales de combustible y distribución nacional.</p>
        </div>
        <div className="flex items-center gap-2">
          <select 
            aria-label="Periodo"
            className="bg-white border border-slate-205 rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 outline-none focus:ring-1 focus:ring-[#FF6B00]"
          >
            <option>Mes Actual (Junio 2026)</option>
            <option>Mes Anterior (Mayo 2026)</option>
          </select>
          <button 
            type="button"
            className="bg-white border border-slate-205 rounded-xl p-2.5 text-slate-550 hover:bg-slate-55 hover:text-[#003366] transition-colors shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Bento Grid (Replicating Image 3 top banner) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        
        {/* Card 1: Cuota Total */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#003366]" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Cuota Total</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-[#003366] font-mono tracking-tight">
              {(totalCuotaVal / 1000).toFixed(1)}k
            </span>
            <span className="text-[10px] text-slate-400 font-bold font-mono">GLS</span>
          </div>
        </div>

        {/* Card 2: Cuota Asignada */}
        <div className="bg-white rounded-2xl border border-slate-105 p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Asignado</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-slate-800 font-mono tracking-tight">
              {(assignedVal / 1000).toFixed(1)}k
            </span>
            <span className="text-[10px] text-slate-400 font-bold font-mono">GLS</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-[#003366] font-bold">
            <ArrowUpRight className="w-3.5 h-3.5 text-[#003366]" /> 
            {Math.round((assignedVal / (totalCuotaVal || 1)) * 100)}% de Límite
          </div>
        </div>

        {/* Card 3: Disponible */}
        <div className="bg-white rounded-2xl border border-slate-105 p-5 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#FF6B00]" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Disponible</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-[#FF6B00] font-mono tracking-tight">
              {(disponibleVal / 1000).toFixed(1)}k
            </span>
            <span className="text-[10px] text-slate-400 font-bold font-mono">GLS</span>
          </div>
        </div>

        {/* Card 4: Facturado */}
        <div className="bg-white rounded-2xl border border-slate-105 p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Facturado</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-slate-800 font-mono tracking-tight">
              {(billedVal / 1000).toFixed(1)}k
            </span>
            <span className="text-[10px] text-slate-400 font-bold font-mono">GLS</span>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1 rounded-full overflow-hidden">
            <div 
              className="bg-[#003366] h-full rounded-full transition-all" 
              style={{ width: `${Math.round((billedVal / (assignedVal || 1)) * 100)}%` }}
            />
          </div>
        </div>

        {/* Card 5: Pendiente */}
        <div className="bg-white rounded-2xl border border-slate-105 p-5 flex flex-col justify-between hover:shadow-md transition-shadow relative">
          <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Pendiente</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-slate-800 font-mono tracking-tight">
              {(pendingVal / 1000).toFixed(1)}k
            </span>
            <span className="text-[10px] text-slate-400 font-bold font-mono">GLS</span>
          </div>
        </div>

        {/* Card 6: Por Confirmar */}
        <div className="bg-white rounded-2xl border border-slate-105 p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Por Confirmar</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-slate-850 font-mono tracking-tight">
              {(confirmarVal / 1000).toFixed(1)}k
            </span>
            <span className="text-[10px] text-slate-400 font-bold font-mono">GLS</span>
          </div>
        </div>

      </div>

      {/* Charts Bento Block (Replicating Image 3 layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart 1: Distribución por Producto */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between" id="chart-product-distribution">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm tracking-tight uppercase">Distribución de Carga por Combustible</h3>
              <p className="text-[11px] text-slate-450 mt-0.5">Demanda consolidada en cola según litros programados.</p>
            </div>
            <span className="text-slate-400 text-xs flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" />
              Autocalculado
            </span>
          </div>

          <div className="flex-1 min-h-[220px] flex items-end justify-between px-4 pb-2 relative">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-5 py-2">
              <div className="w-full h-px bg-slate-800" />
              <div className="w-full h-px bg-slate-800" />
              <div className="w-full h-px bg-slate-800" />
              <div className="w-full h-px bg-slate-800" />
            </div>

            {/* Diesel Bar */}
            <div className="flex-1 flex flex-col items-center gap-3 z-10 group cursor-pointer">
              <div className="w-full max-w-[64px] bg-[#003366] rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative" style={{ height: `${(productTotals.diesel / maxProductVal) * 160}px` }}>
                <span className="absolute -top-7 left-1/2 -translate-y-0.5 -translate-x-1/2 bg-slate-850 text-white rounded text-[10px] py-0.5 px-1.5 opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                  {productTotals.diesel.toLocaleString()}g
                </span>
              </div>
              <span className="text-xs font-bold text-slate-650">Diesel B5</span>
            </div>

            {/* Regular Bar */}
            <div className="flex-1 flex flex-col items-center gap-3 z-10 group cursor-pointer">
              <div className="w-full max-w-[64px] bg-[#FF6B00] rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative" style={{ height: `${(productTotals.regular / maxProductVal) * 160}px` }}>
                <span className="absolute -top-7 left-1/2 -translate-y-0.5 -translate-x-1/2 bg-slate-850 text-white rounded text-[10px] py-0.5 px-1.5 opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                  {productTotals.regular.toLocaleString()}g
                </span>
              </div>
              <span className="text-xs font-bold text-slate-650">Regular 90</span>
            </div>

            {/* Premium Bar */}
            <div className="flex-1 flex flex-col items-center gap-3 z-10 group cursor-pointer">
              <div className="w-full max-w-[64px] bg-emerald-600 rounded-t-lg transition-all duration-300 group-hover:opacity-90 relative" style={{ height: `${(productTotals.premium / maxProductVal) * 160}px` }}>
                <span className="absolute -top-7 left-1/2 -translate-y-0.5 -translate-x-1/2 bg-slate-850 text-white rounded text-[10px] py-0.5 px-1.5 opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                  {productTotals.premium.toLocaleString()}g
                </span>
              </div>
              <span className="text-xs font-bold text-slate-650">Premium 95/97</span>
            </div>
          </div>
        </div>

        {/* Chart 2: Estado general donut */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between" id="chart-pie-status">
          <h3 className="font-bold text-slate-800 text-sm tracking-tight uppercase mb-4">Estado General de Flujo</h3>

          <div className="flex-1 flex flex-col items-center justify-center gap-6">
            {/* Donut representation */}
            <div className="relative w-36 h-36 rounded-full flex items-center justify-center shadow-inner" style={{
              background: `conic-gradient(
                #003366 0% 45%, 
                #FF6B00 45% 75%, 
                #a855f7 75% 90%, 
                #cbd5e1 90% 100%
              )`
            }}>
              {/* Inner cutout */}
              <div className="w-24 h-24 bg-white rounded-full flex flex-col items-center justify-center shadow">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Asignado</span>
                <span className="text-sm font-black text-slate-800 mt-1 font-mono">
                  {(assignedVal / 1000).toFixed(0)}k gls
                </span>
              </div>
            </div>

            {/* Legend grids */}
            <div className="w-full grid grid-cols-2 gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded">
                <span className="w-2 h-2 rounded bg-[#003366]" />
                <span className="truncate">Facturado / Atendido</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded">
                <span className="w-2 h-2 rounded bg-[#FF6B00]" />
                <span className="truncate">Pendientes</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded">
                <span className="w-2 h-2 rounded bg-purple-500" />
                <span className="truncate">Por Confirmar</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded">
                <span className="w-2 h-2 rounded bg-slate-300" />
                <span className="truncate">Sueldo / Disponible</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom widgets split: Reparto por Jefes de Zona & Planta distribution widget */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Widget 3: Reparto por Jefes de Zona */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6" id="widget-zone-distribution">
          <h3 className="font-bold text-slate-800 text-sm tracking-tight uppercase mb-4">Reparto por Jefes de Zona</h3>
          
          <div className="space-y-4">
            {zones.map((zone) => {
              const allocatedSum = zone.diesel + zone.regular + zone.premium;
              const maxPossible = 70000;
              const pct = Math.min(100, Math.round((allocatedSum / maxPossible) * 100));
              return (
                <div key={zone.id} className="space-y-1.5">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-slate-700">{zone.managerName}</span>
                    <span className="font-mono text-slate-400 font-semibold">{allocatedSum.toLocaleString()} GLS</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-[#FF6B00] to-[#E65A00] h-full rounded-full transition-all" 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Widget 4: Distribución por Planta de Carga */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6" id="widget-plant-distribution">
          <h3 className="font-bold text-slate-800 text-sm tracking-tight uppercase mb-4">Distribución de Pedidos por Planta</h3>

          <div className="flex h-36 items-end justify-between px-2 pt-4 relative">
            {/* Callao Bar (Simulate tall) */}
            <div className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
              <div className="w-full max-w-[40px] bg-[#003366] rounded-t h-[90%] transition-opacity group-hover:opacity-90" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest w-full text-center truncate">Callao</span>
            </div>

            {/* Conchán Bar */}
            <div className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
              <div className="w-full max-w-[40px] bg-[#FF6B00] rounded-t h-[55%] transition-opacity group-hover:opacity-90" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest w-full text-center truncate">Conchán</span>
            </div>

            {/* Chimbote Bar */}
            <div className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
              <div className="w-full max-w-[40px] bg-emerald-650 rounded-t h-[30%] transition-opacity group-hover:opacity-90" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest w-full text-center truncate">Chimbote</span>
            </div>

            {/* Talara Bar (Simulate lower) */}
            <div className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
              <div className="w-full max-w-[40px] bg-yellow-500 rounded-t h-[15%] transition-opacity group-hover:opacity-90" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest w-full text-center truncate">Talara</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
