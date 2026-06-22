/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  History, 
  MapPin, 
  Calendar, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  Users, 
  CheckCircle, 
  Trash2, 
  Filter, 
  Info,
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { AuditLog, DistributionSnapshot, FuelQuota } from '../types';

interface AuditLogViewProps {
  logs: AuditLog[];
  snapshots?: DistributionSnapshot[];
  onDeleteSnapshot?: (id: string) => void;
}

const ALL_PLANTS = [
  'CALLAO', 'CONCHAN', 'PAMPILLA', 'PISCO', 'PLUS-PISCO', 'VALERO', 'ETEN', 'ILO', 
  'CUSCO', 'JULIACA', 'SALAVERRY', 'CHIMBOTE', 'SUPE', 'PIURA', 'TALARA', 'MONTEAZUL'
];

export default function AuditLogView({ logs, snapshots = [], onDeleteSnapshot }: AuditLogViewProps) {
  const [activeTab, setActiveTab] = useState<'snapshots' | 'logs'>('snapshots');
  const [selectedPlantFilter, setSelectedPlantFilter] = useState<string>('TODOS');
  const [expandedSnapshot, setExpandedSnapshot] = useState<string | null>(null);

  const toggleSnapshotDetail = (id: string) => {
    if (expandedSnapshot === id) {
      setExpandedSnapshot(null);
    } else {
      setExpandedSnapshot(id);
    }
  };

  // Filter both logs and snapshots
  const filteredSnapshots = snapshots.filter(s => {
    if (selectedPlantFilter === 'TODOS') return true;
    return s.plant.toUpperCase() === selectedPlantFilter.toUpperCase();
  });

  const filteredLogs = logs.filter(l => {
    if (selectedPlantFilter === 'TODOS') return true;
    // Basic heuristics to match plant in log descriptions
    return l.details.toUpperCase().includes(selectedPlantFilter.toUpperCase());
  });

  // Safe helper to render the commercial groups beautiful names
  const getGroupLabel = (groupKey: string) => {
    switch (groupKey) {
      case 'energigas': return 'Energigas';
      case 'petrosur': return 'Petrosur';
      case 'mcp': return 'MCP';
      case 'consorcio': return 'Consorcio';
      case 'norte': return 'Primax Norte';
      case 'sur': return 'Primax Sur';
      default: return groupKey.toUpperCase();
    }
  };

  // Calculate sum totals for quotas object
  const calculateQuotasTotals = (limits: Record<string, number>) => {
    return Object.values(limits || {}).reduce((s, v) => s + v, 0);
  };

  return (
    <div className="space-y-6" id="audit-history-panel">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-bold text-orange-500 tracking-wider block mb-1 uppercase">Módulos de Auditoría</span>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Historial General de Repartos</h2>
          <p className="text-slate-500 text-sm mt-0.5">Consulte los repartos simulados, despachos del terminal y bitácoras de seguridad.</p>
        </div>

        {/* Global Terminal / Plant Filter */}
        <div className="flex items-center gap-2 bg-white border border-slate-205 rounded-xl px-3 py-1.5 shadow-sm" id="terminal-filter-widget">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-slate-500 font-semibold text-xs whitespace-nowrap">Filtrar por Planta:</span>
          <select
            value={selectedPlantFilter}
            onChange={(e) => setSelectedPlantFilter(e.target.value)}
            className="bg-transparent border-none text-slate-800 font-extrabold text-xs focus:ring-0 cursor-pointer p-0 pr-6 outline-none"
            aria-label="Filtrar por Planta"
          >
            <option value="TODOS">TODOS LOS TERMINALES</option>
            {ALL_PLANTS.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Nav Tabs Selector */}
      <div className="flex border-b border-slate-200" id="historial-sub-tabs">
        <button
          type="button"
          onClick={() => setActiveTab('snapshots')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'snapshots'
              ? 'border-[#003366] text-[#003366]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          Historial de Distribuciones ({filteredSnapshots.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('logs')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'logs'
              ? 'border-[#003366] text-[#003366]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          Bitácora de Eventos ({filteredLogs.length})
        </button>
      </div>

      {/* VIEWPORT 1: DETAILED DISTRIBUTION SNAPSHOTS */}
      {activeTab === 'snapshots' && (
        <div className="space-y-6" id="snapshots-list-container">
          {filteredSnapshots.length === 0 ? (
            <div className="bg-white border rounded-2xl p-12 text-center text-slate-400 border-slate-200">
              <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold">No se encontraron históricos de repartos guardados.</p>
              <p className="text-xs text-slate-450 mt-1">Cargue el módulo de "Reparto por Jefes de Zona" y guarde las configuraciones para generar una nueva partida histórica.</p>
            </div>
          ) : (
            filteredSnapshots.map((snap) => {
              const isExpanded = expandedSnapshot === snap.id;

              // Calculate allocations to show in the overview index block
              const totalDieselGen = snap.quotas.find(q => q.id === 'DIESEL')?.totalQuota || 0;
              const totalRegularGen = snap.quotas.find(q => q.id === 'REGULAR')?.totalQuota || 0;
              const totalPremiumGen = snap.quotas.find(q => q.id === 'PREMIUM')?.totalQuota || 0;

              const totalDieselRepartido = snap.zones.reduce((s, z) => s + z.diesel, 0);
              const totalRegularRepartido = snap.zones.reduce((s, z) => s + z.regular, 0);
              const totalPremiumRepartido = snap.zones.reduce((s, z) => s + z.premium, 0);

              const sumGroupDiesel = calculateQuotasTotals(snap.quotas.find(q => q.id === 'DIESEL')?.groupLimits || {});
              const sumGroupRegular = calculateQuotasTotals(snap.quotas.find(q => q.id === 'REGULAR')?.groupLimits || {});
              const sumGroupPremium = calculateQuotasTotals(snap.quotas.find(q => q.id === 'PREMIUM')?.groupLimits || {});

              return (
                <div 
                  key={snap.id} 
                  className={`bg-white rounded-2xl border transition-all overflow-hidden shadow-xs hover:shadow-sm ${
                    isExpanded ? 'border-sky-500/40 ring-1 ring-sky-500/10' : 'border-slate-150'
                  }`}
                  id={`snapshot-card-${snap.id}`}
                >
                  {/* Top Summary bar */}
                  <div className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50/50">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-[#003366] text-white font-extrabold text-[10px] px-2.5 py-1 rounded-md tracking-wider">
                          PLANTA {snap.plant}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono font-bold">ID: {snap.id}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>Periodo: <span className="text-slate-900">{snap.datePeriod}</span></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-550 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Repartido el: <span className="text-slate-800 font-mono font-bold">{snap.timestamp}</span></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-550">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>Por: <span className="font-bold text-slate-800">{snap.user}</span></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex w-full md:w-auto items-center justify-between md:justify-end gap-3 self-stretch md:self-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                      {/* Fuel Summary Badge */}
                      <div className="flex gap-2 text-[10px] font-bold text-slate-550">
                        <span className="bg-slate-100 py-1 px-2.5 rounded-lg border border-slate-200">
                          Diesel: <span className="text-slate-800 font-extrabold">{totalDieselRepartido.toLocaleString()} gls</span>
                        </span>
                        <span className="bg-slate-100 py-1 px-2.5 rounded-lg border border-slate-200">
                          Regular: <span className="text-slate-800 font-extrabold">{totalRegularRepartido.toLocaleString()} gls</span>
                        </span>
                        <span className="bg-slate-100 py-1 px-2.5 rounded-lg border border-slate-200">
                          Premium: <span className="text-slate-800 font-extrabold">{totalPremiumRepartido.toLocaleString()} gls</span>
                        </span>
                      </div>

                      {/* Interactive Buttons */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleSnapshotDetail(snap.id)}
                          className="px-3 py-1.5 bg-white border border-slate-205 hover:bg-slate-50 text-slate-755 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              Ocultar
                              <ChevronUp className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            <>
                              Visualizar
                              <ChevronDown className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>

                        {onDeleteSnapshot && (
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-650 hover:text-red-800 rounded-lg transition-colors cursor-pointer border border-red-200/50"
                            title="Eliminar Registro de Historial"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* EXPANDED MASTER DETAIL SECTION */}
                  {isExpanded && (
                    <div className="p-6 border-t border-slate-150 animate-fadeIn space-y-6" id={`snapshot-expand-outlet-${snap.id}`}>
                      {/* Section 1: Cuotas Macro Info */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="summarized-compare-blocks">
                        {/* Diesel block */}
                        <div className="bg-[#003366]/5 border border-[#003366]/10 p-4 rounded-xl flex flex-col justify-between">
                          <div>
                            <span className="text-[9px] font-black text-[#003366] tracking-wider block uppercase">DIESEL B5 S50</span>
                            <div className="flex justify-between items-baseline mt-1.5">
                              <span className="text-xl font-black text-slate-800 font-mono">{(totalDieselGen).toLocaleString()} gls</span>
                              <span className="text-[10px] text-slate-450 font-bold">Cupo Planta</span>
                            </div>
                          </div>
                          <div className="border-t border-[#003366]/10 pt-2.5 mt-2.5 flex justify-between text-xs font-semibold text-slate-600">
                            <span>A Grupos: <span className="font-bold text-slate-850 font-mono">{sumGroupDiesel.toLocaleString()}</span></span>
                            <span>A Jefes: <span className="font-bold text-slate-850 font-mono">{totalDieselRepartido.toLocaleString()}</span></span>
                          </div>
                        </div>

                        {/* Regular block */}
                        <div className="bg-[#FF6B00]/5 border border-[#FF6B00]/10 p-4 rounded-xl flex flex-col justify-between">
                          <div>
                            <span className="text-[9px] font-black text-[#FF6B00] tracking-wider block uppercase">GASOLINERA REGULAR 90</span>
                            <div className="flex justify-between items-baseline mt-1.5">
                              <span className="text-xl font-black text-slate-800 font-mono">{(totalRegularGen).toLocaleString()} gls</span>
                              <span className="text-[10px] text-slate-450 font-bold">Cupo Planta</span>
                            </div>
                          </div>
                          <div className="border-t border-[#FF6B00]/10 pt-2.5 mt-2.5 flex justify-between text-xs font-semibold text-slate-600">
                            <span>A Grupos: <span className="font-bold text-slate-850 font-mono">{sumGroupRegular.toLocaleString()}</span></span>
                            <span>A Jefes: <span className="font-bold text-slate-850 font-mono">{totalRegularRepartido.toLocaleString()}</span></span>
                          </div>
                        </div>

                        {/* Premium block */}
                        <div className="bg-emerald-50/60 border border-emerald-500/15 p-4 rounded-xl flex flex-col justify-between">
                          <div>
                            <span className="text-[9px] font-black text-emerald-700 tracking-wider block uppercase">GASOLINERA PREMIUM 95</span>
                            <div className="flex justify-between items-baseline mt-1.5">
                              <span className="text-xl font-black text-slate-800 font-mono">{(totalPremiumGen).toLocaleString()} gls</span>
                              <span className="text-[10px] text-slate-450 font-bold">Cupo Planta</span>
                            </div>
                          </div>
                          <div className="border-t border-emerald-500/10 pt-2.5 mt-2.5 flex justify-between text-xs font-semibold text-slate-600">
                            <span>A Grupos: <span className="font-bold text-slate-850 font-mono">{sumGroupPremium.toLocaleString()}</span></span>
                            <span>A Jefes: <span className="font-bold text-slate-850 font-mono">{totalPremiumRepartido.toLocaleString()}</span></span>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Split Tables */}
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6" id="divided-snapshot-grids">
                        {/* Table Left: comercial groups */}
                        <div className="bg-white border border-slate-150 rounded-xl overflow-hidden">
                          <div className="p-3 bg-slate-100 border-b border-slate-150 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-805 flex items-center gap-1.5">
                              <Layers className="w-3.5 h-3.5 text-[#003366]" />
                              Distribución por Clases y Grupos (Despacho)
                            </span>
                            <span className="text-[10px] text-slate-500 font-semibold uppercase">Módulo 1</span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">
                                  <th className="py-2.5 px-4 w-[35%]">Grupo Cliente</th>
                                  <th className="py-2.5 px-3 text-right">Diesel (gls)</th>
                                  <th className="py-2.5 px-3 text-right">G-Regular (gls)</th>
                                  <th className="py-2.5 px-3 text-right">G-Premium (gls)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium font-mono">
                                {['energigas', 'petrosur', 'mcp', 'consorcio', 'norte', 'sur'].map((groupKey) => {
                                  const dieselVal = snap.quotas.find(q => q.id === 'DIESEL')?.groupLimits[groupKey as keyof FuelQuota['groupLimits']] || 0;
                                  const regularVal = snap.quotas.find(q => q.id === 'REGULAR')?.groupLimits[groupKey as keyof FuelQuota['groupLimits']] || 0;
                                  const premiumVal = snap.quotas.find(q => q.id === 'PREMIUM')?.groupLimits[groupKey as keyof FuelQuota['groupLimits']] || 0;
                                  return (
                                    <tr key={groupKey} className="hover:bg-slate-50/50 transition-colors">
                                      <td className="py-2.5 px-4 font-bold text-slate-800 font-sans">{getGroupLabel(groupKey)}</td>
                                      <td className="py-2.5 px-3 text-right text-slate-800">{dieselVal.toLocaleString()}</td>
                                      <td className="py-2.5 px-3 text-right text-slate-800">{regularVal.toLocaleString()}</td>
                                      <td className="py-2.5 px-3 text-right text-slate-800">{premiumVal.toLocaleString()}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Table Right: Zone Managers */}
                        <div className="bg-white border border-slate-150 rounded-xl overflow-hidden">
                          <div className="p-3 bg-slate-100 border-b border-slate-150 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-805 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-[#FF6B00]" />
                              Reparto por Jefes de Zona (Venta Exclusiva)
                            </span>
                            <span className="text-[10px] text-slate-500 font-semibold uppercase">Módulo 2</span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-extrabold text-slate-450 uppercase tracking-wider">
                                  <th className="py-2.5 px-4">Jefe Zona</th>
                                  <th className="py-2.5 px-2 text-right">Part (%)</th>
                                  <th className="py-2.5 px-2 text-right">Diesel</th>
                                  <th className="py-2.5 px-2 text-right">Regular</th>
                                  <th className="py-2.5 px-2 text-right">Premium</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium font-mono">
                                {snap.zones.map((zone) => (
                                  <tr key={zone.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="py-2.5 px-4 font-bold text-slate-800 font-sans flex items-center gap-2">
                                      <div className="w-5 h-5 rounded-full bg-slate-100 border text-[9px] font-bold text-[#003366] flex items-center justify-center shrink-0">
                                        {zone.initials}
                                      </div>
                                      <span className="truncate">{zone.managerName}</span>
                                    </td>
                                    <td className="py-2.5 px-2 text-right text-slate-500 font-bold">{zone.sharePercentage}%</td>
                                    <td className="py-2.5 px-2 text-right text-slate-800">{zone.diesel.toLocaleString()}</td>
                                    <td className="py-2.5 px-2 text-right text-slate-800">{zone.regular.toLocaleString()}</td>
                                    <td className="py-2.5 px-2 text-right text-slate-800">{zone.premium.toLocaleString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                      </div>

                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>
      )}

      {/* VIEWPORT 2: SYSTEM EVENT LOGS */}
      {activeTab === 'logs' && (
        <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-sm" id="audit-log-table-wrapper">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-450">
              <History className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold">No se encontraron registros de bitácora para la planta elegida.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <th className="p-4 w-40">Marca Temporal</th>
                    <th className="p-4 w-48">Colaborador</th>
                    <th className="p-4 w-48 text-[#FF6B00]">Tipo Acción</th>
                    <th className="p-4">Detalle Operativo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                  {[...filteredLogs].reverse().map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 flex items-center gap-2 font-mono text-slate-450 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {log.timestamp}
                      </td>
                      <td className="p-4 font-bold text-slate-800">
                        {log.user}
                      </td>
                      <td className="p-4">
                        <span className="bg-[#FF6B00]/5 text-[#FF6B00] px-2.5 py-1 rounded border border-[#FF6B00]/10 font-bold uppercase tracking-wide text-[9px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="p-4 text-slate-650 leading-relaxed max-w-sm font-sans">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
