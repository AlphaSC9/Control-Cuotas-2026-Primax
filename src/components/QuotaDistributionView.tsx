/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Layers, Save, CheckCircle2, AlertTriangle, FilePenLine, Info } from 'lucide-react';
import { FuelQuota } from '../types';

interface QuotaDistributionViewProps {
  quotas: FuelQuota[];
  onUpdateQuotas: (updatedQuotas: FuelQuota[]) => void;
}

export default function QuotaDistributionView({ quotas, onUpdateQuotas }: QuotaDistributionViewProps) {
  const [localQuotas, setLocalQuotas] = useState<FuelQuota[]>([...quotas]);
  const [successMsg, setSuccessMsg] = useState('');

  React.useEffect(() => {
    setLocalQuotas([...quotas]);
  }, [quotas]);

  const handleGroupLimitChange = (fuelId: string, groupKey: keyof FuelQuota['groupLimits'], val: number) => {
    const updated = localQuotas.map(q => {
      if (q.id === fuelId) {
        return {
          ...q,
          groupLimits: {
            ...q.groupLimits,
            [groupKey]: val
          }
        };
      }
      return q;
    });
    setLocalQuotas(updated);
  };

  const handleTotalQuotaChange = (fuelId: string, val: number) => {
    const updated = localQuotas.map(q => {
      if (q.id === fuelId) {
        return {
          ...q,
          totalQuota: val
        };
      }
      return q;
    });
    setLocalQuotas(updated);
  };

  const calculateSum = (limits: FuelQuota['groupLimits']) => {
    return Object.values(limits).reduce((sum, v) => sum + v, 0);
  };

  const handleSave = () => {
    onUpdateQuotas(localQuotas);
    setSuccessMsg('¡Distribución de cuotas por clase y grupo guardadas con éxito!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6" id="quota-distribution-container">
      {/* Page Header */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Distribución General de Cuotas</h2>
          <p className="text-slate-500 text-sm mt-1">Regule el techo de combustible por cada grupo de comercialización.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="px-5 py-2 bg-[#003366] text-white rounded-lg text-xs font-bold hover:bg-[#002244] transition-all flex items-center gap-2 shadow-md cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Guardar Distribución de Cuotas
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-105 p-4 rounded-xl flex items-start gap-3">
        <Info className="w-5 h-5 text-[#003366] flex-shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <p className="font-bold text-[#003366] mb-1">Criterio de Consistencia Virtual</p>
          La suma de las cuotas asignadas a cada grupo independiente (Energigas, Petrosur, MCP, Consorcio, Norte y Sur) debe ser coherente con el cupo disponible total asignado al terminal. La plataforma destacará discrepancias físicas de manera automatizada.
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 px-4 py-3 rounded-lg text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-650" />
          {successMsg}
        </div>
      )}

      {/* Cards columns (replicates the 3 fuel cards from Image 2 & 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {localQuotas.map((q) => {
          const sumGroups = calculateSum(q.groupLimits);
          const limitOverdraft = sumGroups > q.totalQuota;
          const limitDifference = Math.abs(q.totalQuota - sumGroups);
          
          let circleColor = "";
          if (q.id === 'DIESEL') circleColor = "bg-[#003366]";
          else if (q.id === 'REGULAR') circleColor = "bg-[#FF6B00]";
          else circleColor = "bg-emerald-650";

          return (
            <div 
              key={q.id} 
              className="bg-white rounded-2xl border border-slate-150 shadow-sm p-5 flex flex-col justify-between hover:shadow-md transition-shadow relative"
              id={`quota-card-${q.id.toLowerCase()}`}
            >
              <div className="absolute top-0 left-0 w-full h-1.5 rounded-t-2xl" style={{ backgroundColor: q.id === 'DIESEL' ? '#003366' : q.id === 'REGULAR' ? '#FF6B00' : '#10b981' }} />
              
              <div>
                {/* Product Title */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${circleColor}`} />
                    {q.id === 'DIESEL' ? 'DIESEL' : q.id === 'REGULAR' ? 'G-REGULAR' : 'G-PREMIUM'}
                  </h3>
                  <span className="bg-slate-50 text-[10px] font-bold text-slate-450 uppercase py-0.5 px-2 rounded-md">GALONES</span>
                </div>

                {/* total allocation input */}
                <div className="mb-4">
                  <label className="block text-[10px] uppercase font-bold text-slate-450 mb-1.5" htmlFor={`total-quota-${q.id.toLowerCase()}`}>
                    Cupo de Planta Asignado
                  </label>
                  <input
                    id={`total-quota-${q.id.toLowerCase()}`}
                    type="number"
                    value={q.totalQuota}
                    onChange={(e) => handleTotalQuotaChange(q.id, Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-slate-50 border border-slate-205 rounded-lg py-2 px-3 text-right text-xs font-bold font-mono text-slate-800 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>

                {/* Groups allotment breakdown */}
                <div className="border-t border-slate-100 border-dashed pt-4 space-y-3">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-wide text-slate-450 mb-2">Cuotas Detalladas por Grupo</h4>
                  
                  {/* Energigas */}
                  <div className="flex items-center justify-between gap-4 text-xs font-medium">
                    <label className="text-slate-550 shrink-0" htmlFor={`g-energigas-${q.id.toLowerCase()}`}>Energigas</label>
                    <input
                      id={`g-energigas-${q.id.toLowerCase()}`}
                      type="number"
                      value={q.groupLimits.energigas}
                      onChange={(e) => handleGroupLimitChange(q.id, 'energigas', Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-28 bg-white border border-slate-205 py-1 px-2.5 rounded text-right font-mono font-semibold"
                    />
                  </div>

                  {/* Petrosur */}
                  <div className="flex items-center justify-between gap-4 text-xs font-medium">
                    <label className="text-slate-550 shrink-0" htmlFor={`g-petrosur-${q.id.toLowerCase()}`}>Petrosur</label>
                    <input
                      id={`g-petrosur-${q.id.toLowerCase()}`}
                      type="number"
                      value={q.groupLimits.petrosur}
                      onChange={(e) => handleGroupLimitChange(q.id, 'petrosur', Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-28 bg-white border border-slate-205 py-1 px-2.5 rounded text-right font-mono font-semibold"
                    />
                  </div>

                  {/* MCP */}
                  <div className="flex items-center justify-between gap-4 text-xs font-medium">
                    <label className="text-slate-550 shrink-0" htmlFor={`g-mcp-${q.id.toLowerCase()}`}>MCP</label>
                    <input
                      id={`g-mcp-${q.id.toLowerCase()}`}
                      type="number"
                      value={q.groupLimits.mcp}
                      onChange={(e) => handleGroupLimitChange(q.id, 'mcp', Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-28 bg-white border border-slate-205 py-1 px-2.5 rounded text-right font-mono font-semibold"
                    />
                  </div>

                  {/* Consorcio */}
                  <div className="flex items-center justify-between gap-4 text-xs font-medium">
                    <label className="text-slate-550 shrink-0" htmlFor={`g-consorcio-${q.id.toLowerCase()}`}>Consorcio</label>
                    <input
                      id={`g-consorcio-${q.id.toLowerCase()}`}
                      type="number"
                      value={q.groupLimits.consorcio}
                      onChange={(e) => handleGroupLimitChange(q.id, 'consorcio', Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-28 bg-white border border-slate-205 py-1 px-2.5 rounded text-right font-mono font-semibold"
                    />
                  </div>

                  {/* Norte */}
                  <div className="flex items-center justify-between gap-4 text-xs font-medium">
                    <label className="text-slate-550 shrink-0" htmlFor={`g-norte-${q.id.toLowerCase()}`}>Norte</label>
                    <input
                      id={`g-norte-${q.id.toLowerCase()}`}
                      type="number"
                      value={q.groupLimits.norte}
                      onChange={(e) => handleGroupLimitChange(q.id, 'norte', Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-28 bg-white border border-slate-205 py-1 px-2.5 rounded text-right font-mono font-semibold"
                    />
                  </div>

                  {/* Sur */}
                  <div className="flex items-center justify-between gap-4 text-xs font-medium">
                    <label className="text-slate-550 shrink-0" htmlFor={`g-sur-${q.id.toLowerCase()}`}>Sur</label>
                    <input
                      id={`g-sur-${q.id.toLowerCase()}`}>
                    </input>
                    <input
                      id={`g-sur-${q.id.toLowerCase()}`}
                      type="number"
                      value={q.groupLimits.sur}
                      onChange={(e) => handleGroupLimitChange(q.id, 'sur', Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-28 bg-white border border-slate-205 py-1 px-2.5 rounded text-right font-mono font-semibold"
                    />
                  </div>

                </div>
              </div>

              {/* Card Footer Warning checks */}
              <div className="mt-6 pt-4 border-t border-slate-105">
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="text-slate-550 font-bold">Total Asignado Grupo:</span>
                  <span className="font-mono font-extrabold text-[#003366]">{sumGroups.toLocaleString()} gls</span>
                </div>

                {limitOverdraft ? (
                  <div className="bg-red-50 text-red-750 p-2.5 rounded-lg flex items-center gap-1.5 mt-2 border border-red-105">
                    <AlertTriangle className="w-4 h-4 text-red-650 shrink-0" />
                    <span className="text-[10px] font-bold">Exceso del Cupo: {limitDifference.toLocaleString()} gls</span>
                  </div>
                ) : sumGroups === q.totalQuota ? (
                  <div className="bg-emerald-50 text-emerald-750 p-2.5 rounded-lg flex items-center gap-1.5 mt-2 border border-emerald-105">
                    <CheckCircle2 className="w-4 h-4 text-emerald-650 border-none" />
                    <span className="text-[10px] font-bold">Cupo cuadrado exactamente</span>
                  </div>
                ) : (
                  <div className="bg-amber-50 text-amber-750 p-2.5 rounded-lg flex items-center gap-1.5 mt-2 border border-amber-105">
                    <Info className="w-4 h-4 text-amber-600 shrink-0 animate-pulse" />
                    <span className="text-[10px] font-bold">Remanente por asignar: {limitDifference.toLocaleString()} gls</span>
                  </div>
                )}
              </div>

            </div>
          );
        })}

      </div>
    </div>
  );
}
