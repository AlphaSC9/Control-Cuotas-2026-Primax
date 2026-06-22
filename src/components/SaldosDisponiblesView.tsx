/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React from 'react';
import { Fuel, RefreshCw, AlertTriangle, CheckCircle, HelpCircle, HardDriveDownload } from 'lucide-react';
import { FuelQuota, Order } from '../types';

interface SaldosDisponiblesViewProps {
  quotas: FuelQuota[];
  orders: Order[];
}

export default function SaldosDisponiblesView({ quotas, orders }: SaldosDisponiblesViewProps) {
  
  // Dynamic calculation helper
  const getFuelCalculations = (fuelId: 'DIESEL' | 'REGULAR' | 'PREMIUM') => {
    const quota = quotas.find(q => q.id === fuelId);
    if (!quota) return { total: 0, requested: 0, atendido: 0, disponible: 0, pct: 0 };

    const total = quota.totalQuota;
    
    // Filter orders by fuel
    let totalRequested = 0; // Facturado & Por Confirmar & Pendiente
    let totalAtendido = 0;   // Atendido

    orders.forEach(o => {
      let qty = 0;
      if (fuelId === 'DIESEL') qty = o.dieselQuantity;
      else if (fuelId === 'REGULAR') qty = o.regularQuantity;
      else if (fuelId === 'PREMIUM') qty = o.premiumQuantity;

      if (o.status === 'Atendido') {
        totalAtendido += qty;
      } else {
        totalRequested += qty;
      }
    });

    const disponible = Math.max(0, total - (totalRequested + totalAtendido));
    const pct = Math.min(100, Math.round(((totalRequested + totalAtendido) / total) * 100));

    return {
      total,
      requested: totalRequested,
      atendido: totalAtendido,
      disponible,
      pct
    };
  };

  const dieselStats = getFuelCalculations('DIESEL');
  const regularStats = getFuelCalculations('REGULAR');
  const premiumStats = getFuelCalculations('PREMIUM');

  return (
    <div className="space-y-6" id="saldos-view-container">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Saldos Disponibles</h2>
        <p className="text-slate-500 text-sm mt-1">Consulte los niveles de combustible y capacidades virtuales en tiempo real por cada terminal.</p>
      </div>

      {/* Grid balances */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* DIESEL CARD */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col hover:shadow-md transition-shadow relative overflow-hidden" id="card-diesel-balance">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#003366]" />
          
          <div className="flex justify-between items-center pb-4 border-b border-slate-150 mb-5">
            <span className="flex items-center gap-2.5 text-base font-bold text-slate-800">
              <span className="w-3.5 h-3.5 rounded-full bg-[#003366] inline-block" />
              DIESEL B5 S50
            </span>
            <span className="bg-slate-100 text-slate-650 text-xs font-semibold px-2.5 py-1 rounded-md uppercase font-mono">
              Galones
            </span>
          </div>

          <div className="space-y-5 flex-1">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-500 uppercase font-semibold">Cupo Total Inicial</span>
              <span className="text-lg font-bold text-slate-800 font-mono">
                {dieselStats.total.toLocaleString()} gls
              </span>
            </div>

            <div className="p-4 bg-slate-50/50 rounded-xl space-y-3 border border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Distribución del Flujo</span>
              
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Bajo Pedidos (Cola)</span>
                <span className="font-bold text-slate-700 font-mono">
                  {dieselStats.requested.toLocaleString()} gls
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Despachado</span>
                <span className="font-bold text-slate-700 font-mono">
                  {dieselStats.atendido.toLocaleString()} gls
                </span>
              </div>
            </div>

            {/* Simulated progress gauge */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-400 font-medium">
                <span>Porcentaje Utilizado</span>
                <span>{dieselStats.pct}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-[#003366] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${dieselStats.pct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Available Output */}
          <div className="mt-6 bg-[#003366]/5 rounded-xl p-4 border border-[#003366]/10">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">DISPONIBLE REAL</span>
            <div className="text-2xl font-black text-[#003366] text-right font-mono tracking-tight">
              {dieselStats.disponible.toLocaleString()}
              <span className="text-xs font-semibold text-slate-400 ml-1">gls</span>
            </div>
          </div>
        </div>

        {/* GASOLINERA REGULAR CARD */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col hover:shadow-md transition-shadow relative overflow-hidden" id="card-regular-balance">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#FF6B00]" />
          
          <div className="flex justify-between items-center pb-4 border-b border-slate-150 mb-5">
            <span className="flex items-center gap-2.5 text-base font-bold text-slate-800">
              <span className="w-3.5 h-3.5 rounded-full bg-[#FF6B00]" />
              G-REGULAR 90
            </span>
            <span className="bg-slate-100 text-slate-650 text-xs font-semibold px-2.5 py-1 rounded-md uppercase font-mono">
              Galones
            </span>
          </div>

          <div className="space-y-5 flex-1">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-500 uppercase font-semibold">Cupo Total Inicial</span>
              <span className="text-lg font-bold text-slate-800 font-mono">
                {regularStats.total.toLocaleString()} gls
              </span>
            </div>

            <div className="p-4 bg-slate-50/50 rounded-xl space-y-3 border border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Distribución del Flujo</span>
              
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Bajo Pedidos (Cola)</span>
                <span className="font-bold text-slate-700 font-mono">
                  {regularStats.requested.toLocaleString()} gls
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Despachado</span>
                <span className="font-bold text-slate-700 font-mono">
                  {regularStats.atendido.toLocaleString()} gls
                </span>
              </div>
            </div>

            {/* Simulated progress gauge */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-400 font-medium">
                <span>Porcentaje Utilizado</span>
                <span>{regularStats.pct}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-[#FF6B00] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${regularStats.pct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Available Output */}
          <div className="mt-6 bg-[#FF6B00]/5 rounded-xl p-4 border border-[#FF6B00]/10">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">DISPONIBLE REAL</span>
            <div className="text-2xl font-black text-[#FF6B00] text-right font-mono tracking-tight">
              {regularStats.disponible.toLocaleString()}
              <span className="text-xs font-semibold text-slate-400 ml-1">gls</span>
            </div>
          </div>
        </div>

        {/* GASOLINERA PREMIUM CARD */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col hover:shadow-md transition-shadow relative overflow-hidden" id="card-premium-balance">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-600" />
          
          <div className="flex justify-between items-center pb-4 border-b border-slate-150 mb-5">
            <span className="flex items-center gap-2.5 text-base font-bold text-slate-800">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-650" />
              G-PREMIUM 95/97
            </span>
            <span className="bg-slate-100 text-slate-650 text-xs font-semibold px-2.5 py-1 rounded-md uppercase font-mono">
              Galones
            </span>
          </div>

          <div className="space-y-5 flex-1">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-500 uppercase font-semibold">Cupo Total Inicial</span>
              <span className="text-lg font-bold text-slate-800 font-mono">
                {premiumStats.total.toLocaleString()} gls
              </span>
            </div>

            <div className="p-4 bg-slate-50/50 rounded-xl space-y-3 border border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Distribución del Flujo</span>
              
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Bajo Pedidos (Cola)</span>
                <span className="font-bold text-slate-700 font-mono">
                  {premiumStats.requested.toLocaleString()} gls
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Despachado</span>
                <span className="font-bold text-slate-700 font-mono">
                  {premiumStats.atendido.toLocaleString()} gls
                </span>
              </div>
            </div>

            {/* Simulated progress gauge */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-400 font-medium">
                <span>Porcentaje Utilizado</span>
                <span>{premiumStats.pct}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-650 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${premiumStats.pct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Available Output */}
          <div className="mt-6 bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">DISPONIBLE REAL</span>
            <div className="text-2xl font-black text-emerald-650 text-right font-mono tracking-tight">
              {premiumStats.disponible.toLocaleString()}
              <span className="text-xs font-semibold text-slate-400 ml-1">gls</span>
            </div>
          </div>
        </div>

      </div>

      {/* Dynamic Summary Cards */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6" id="saldos-overview-box">
        <h4 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#FF6B00]" />
          Métricas Operativas Generales
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-4 bg-slate-50 rounded-xl">
            <span className="text-xs font-medium text-slate-450 block uppercase tracking-wider">Capacidad Consolidada</span>
            <span className="text-xl font-extrabold text-slate-850 mt-1 block font-mono">
              {(dieselStats.total + regularStats.total + premiumStats.total).toLocaleString()} gls
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <span className="text-xs font-medium text-slate-450 block uppercase tracking-wider">Despachado Total</span>
            <span className="text-xl font-extrabold text-emerald-600 mt-1 block font-mono">
              {(dieselStats.atendido + regularStats.atendido + premiumStats.atendido).toLocaleString()} gls
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <span className="text-xs font-medium text-slate-450 block uppercase tracking-wider">En Cola / Reserva</span>
            <span className="text-xl font-extrabold text-[#FF6B00] mt-1 block font-mono">
              {(dieselStats.requested + regularStats.requested + premiumStats.requested).toLocaleString()} gls
            </span>
          </div>

          <div className="p-4 bg-[#003366]/5 rounded-xl border border-[#003366]/5">
            <span className="text-xs font-bold text-[#003366] block uppercase tracking-wider">Sueldo / Cupo Disponible</span>
            <span className="text-xl font-extrabold text-[#003366] mt-1 block font-mono">
              {(dieselStats.disponible + regularStats.disponible + premiumStats.disponible).toLocaleString()} gls
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
