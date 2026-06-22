/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { Calendar, Info, RefreshCw, Save, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';
import { ZoneAllocation, FuelQuota } from '../types';

interface ZoneDistributionViewProps {
  zones: ZoneAllocation[];
  onUpdateZones: (updatedZones: ZoneAllocation[], plant: string) => void;
  quotas: FuelQuota[];
}

// All available distribution plants
const PLANTS = [
  'CALLAO', 'CONCHAN', 'PAMPILLA', 'PISCO', 'PLUS-PISCO', 'VALERO', 'ETEN', 'ILO', 
  'CUSCO', 'JULIACA', 'SALAVERRY', 'CHIMBOTE', 'SUPE', 'PIURA', 'TALARA', 'MONTEAZUL'
];

// Predefined default share percentages by plant for the 7 managers (Carlos, Jorge, Juan, Lizzy, Fredy, Nathalie, Seida). All sum to 100%.
const PLANT_DEFAULT_SHARES: Record<string, number[]> = {
  CALLAO:      [15.0, 20.0, 15.0, 15.0, 12.0, 13.0, 10.0],
  CONCHAN:     [18.0, 15.0, 22.0, 10.0, 15.0, 11.0,  9.0],
  PAMPILLA:    [10.0, 25.0, 15.0, 15.0, 10.0, 15.0, 10.0],
  PISCO:       [20.0, 10.0, 10.0, 20.0, 15.0, 15.0, 10.0],
  'PLUS-PISCO':[12.0, 18.0, 15.0, 15.0, 15.0, 15.0, 10.0],
  VALERO:      [14.0, 16.0, 18.0, 12.0, 16.0, 14.0, 10.0],
  ETEN:        [15.0, 15.0, 15.0, 15.0, 15.0, 15.0, 10.0],
  ILO:         [22.0, 18.0, 12.0, 14.0, 11.0, 13.0, 10.0],
  CUSCO:       [11.0, 21.0, 16.0, 14.0, 13.0, 15.0, 10.0],
  JULIACA:     [15.0, 15.0, 20.0, 15.0, 10.0, 15.0, 10.0],
  SALAVERRY:   [16.0, 14.0, 16.0, 14.0, 13.0, 17.0, 10.0],
  CHIMBOTE:    [19.0, 11.0, 17.0, 13.0, 12.0, 18.0, 10.0],
  SUPE:        [13.0, 17.0, 15.0, 15.0, 14.0, 16.0, 10.0],
  PIURA:       [21.0, 13.0, 16.0, 15.0, 10.0, 15.0, 10.0],
  TALARA:      [15.0, 20.0, 10.0, 20.0, 12.0, 13.0, 10.0],
  MONTEAZUL:   [17.0, 15.0, 18.0, 13.0, 14.0, 13.0, 10.0]
};

// Initializer to create the structure for all plants if they don't exist yet
const initializeZonesByPlant = (baseZones: ZoneAllocation[]): Record<string, ZoneAllocation[]> => {
  const map: Record<string, ZoneAllocation[]> = {};
  
  PLANTS.forEach(plant => {
    const shares = PLANT_DEFAULT_SHARES[plant] || PLANT_DEFAULT_SHARES['CALLAO'];
    map[plant] = baseZones.map((z, idx) => ({
      ...z,
      sharePercentage: shares[idx] || 10.0,
      diesel: 0,
      regular: 0,
      premium: 0
    }));
  });

  // Prefill CALLAO with the active baseline values to avoid purging existing simulation state
  if (map['CALLAO'] && baseZones.length === 7) {
    map['CALLAO'] = baseZones.map((z, idx) => {
      const shares = PLANT_DEFAULT_SHARES['CALLAO'];
      return {
        ...z,
        sharePercentage: shares[idx]
      };
    });
  }

  return map;
};

export default function ZoneDistributionView({ zones, onUpdateZones, quotas }: ZoneDistributionViewProps) {
  const [selectedPlant, setSelectedPlant] = useState<string>('CALLAO');
  const [successMsg, setSuccessMsg] = useState('');

  // Local storage mapping system for robust, multi-plant configuration
  const [zonesByPlant, setZonesByPlant] = useState<Record<string, ZoneAllocation[]>>(() => {
    const saved = localStorage.getItem('primax_zones_by_plant');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Verify we have all plants, if not, bootstrap them
        if (Object.keys(parsed).length >= PLANTS.length) {
          return parsed;
        }
      } catch (e) {
        // ignore
      }
    }
    return initializeZonesByPlant(zones);
  });

  // Current active loaded zone list
  const [localZones, setLocalZones] = useState<ZoneAllocation[]>(() => {
    const savedMap = localStorage.getItem('primax_zones_by_plant');
    if (savedMap) {
      try {
        const parsed = JSON.parse(savedMap);
        if (parsed['CALLAO']) return parsed['CALLAO'];
      } catch (e) {
        // ignore
      }
    }
    return zonesByPlant['CALLAO'] || [...zones];
  });

  // Synchronize when parent data is updated externally (e.g. login resets)
  React.useEffect(() => {
    const currentFromMap = zonesByPlant[selectedPlant];
    if (currentFromMap) {
      setLocalZones(currentFromMap);
    } else {
      setLocalZones([...zones]);
    }
  }, [zones]);

  // Handle dropdown selection to view another plant
  const handlePlantChange = (newPlant: string) => {
    // 1. Temporarily buffer current state's edits in local map
    const updatedMap = {
      ...zonesByPlant,
      [selectedPlant]: localZones
    };
    setZonesByPlant(updatedMap);
    localStorage.setItem('primax_zones_by_plant', JSON.stringify(updatedMap));

    // 2. Set active selector
    setSelectedPlant(newPlant);

    // 3. Load next plant's configuration
    const nextZones = updatedMap[newPlant];
    if (nextZones) {
      setLocalZones(nextZones);
    }
  };

  // Modify literal fuel values
  const handleCellChange = (zoneId: string, fuelField: 'diesel' | 'regular' | 'premium', val: number) => {
    const updated = localZones.map(z => {
      if (z.id === zoneId) {
        return {
          ...z,
          [fuelField]: val
        };
      }
      return z;
    });
    setLocalZones(updated);
  };

  // Modify individual participation share percentage
  const handleSharePercentageChange = (zoneId: string, val: number) => {
    const updated = localZones.map(z => {
      if (z.id === zoneId) {
        return {
          ...z,
          sharePercentage: val
        };
      }
      return z;
    });
    setLocalZones(updated);
  };

  // Helper to calculate remanente for a specific fuel type: totalQuota - sum of group limits
  const getRemanente = (fuelId: 'DIESEL' | 'REGULAR' | 'PREMIUM') => {
    const q = quotas.find(item => item.id === fuelId);
    if (!q) return 0;
    const sumGroups = Object.values(q.groupLimits).reduce((sum, v) => sum + v, 0);
    return Math.max(0, q.totalQuota - sumGroups);
  };

  // Recalculation logic based on edited participation percentages
  const handleRecalculate = () => {
    const dieselQuotaTotal = getRemanente('DIESEL');
    const regularQuotaTotal = getRemanente('REGULAR');
    const premiumQuotaTotal = getRemanente('PREMIUM');

    // Sum up percentages to do proportional scaling if they do not sum to 100
    const sumShares = localZones.reduce((s, z) => s + z.sharePercentage, 0);
    const scaleFactor = sumShares > 0 ? sumShares : 100;

    const recalcurated = localZones.map(z => {
      // Use current edited sharePercentage
      const share = z.sharePercentage / scaleFactor;
      return {
        ...z,
        // Rounded to nearest 500 block as required
        diesel: Math.round((dieselQuotaTotal * share) / 500) * 500,
        regular: Math.round((regularQuotaTotal * share) / 500) * 500,
        premium: Math.round((premiumQuotaTotal * share) / 500) * 500
      };
    });

    setLocalZones(recalcurated);
    setSuccessMsg(`Recalculación automática de Planta ${selectedPlant} aplicada basándose en el remanente disponible (redondeado a múltiplos de 500 gls).`);
    setTimeout(() => setSuccessMsg(''), 4500);
  };

  // Commit changes to persistent state structures
  const handleSave = () => {
    const updatedMap = {
      ...zonesByPlant,
      [selectedPlant]: localZones
    };
    setZonesByPlant(updatedMap);
    localStorage.setItem('primax_zones_by_plant', JSON.stringify(updatedMap));

    // Notify parent App so shared dashboards and databases are synchronizing
    onUpdateZones(localZones, selectedPlant);

    setSuccessMsg(`Distribución por Jefes de Zona de la Planta ${selectedPlant} guardada con éxito.`);
    setTimeout(() => setSuccessMsg(''), 4500);
  };

  // Aggregated totals
  const sumDiesel = localZones.reduce((s, z) => s + z.diesel, 0);
  const sumRegular = localZones.reduce((s, z) => s + z.regular, 0);
  const sumPremium = localZones.reduce((s, z) => s + z.premium, 0);
  const sumShares = localZones.reduce((s, z) => s + z.sharePercentage, 0);

  const totalDieselQuota = getRemanente('DIESEL');
  const totalRegularQuota = getRemanente('REGULAR');
  const totalPremiumQuota = getRemanente('PREMIUM');

  return (
    <div className="space-y-6" id="zone-distribution-wrapper">
      {/* Page Header block resembling Image 1 but with dropdown */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 shadow-xs">
        <div>
          <span className="text-[10px] font-bold text-slate-450 tracking-wider block mb-1 uppercase">Módulo 2</span>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
              Reparto por Jefes de Zona
            </h2>
            <div className="flex items-center gap-1.5 bg-white border border-slate-205 rounded-xl px-3 py-1 shadow-sm">
              <span className="text-slate-500 font-semibold text-xs whitespace-nowrap">Planta de Carga:</span>
              <select
                value={selectedPlant}
                onChange={(e) => handlePlantChange(e.target.value)}
                className="bg-transparent border-none text-slate-800 font-extrabold text-xs focus:ring-0 cursor-pointer p-0 pr-6 outline-none"
                aria-label="Seleccionar Planta para Distribución"
              >
                {PLANTS.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-205 py-2 px-4 rounded-xl flex items-center gap-2" id="date-label-badge">
          <Calendar className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-705">Junio 2026</span>
        </div>
      </div>

      {/* Info Banner block reflecting Image 1 text */}
      <div className="bg-[#003366]/5 border border-[#003366]/10 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#003366] shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <p className="font-bold text-[#003366] mb-1">Criterio de Consistencia del Remanente</p>
          La distribución se realiza basándose en porcentajes predefinidos por zona. <strong>Únicamente se distribuye el remanente de combustible</strong> que quedó disponible tras la asignación por grupos del Módulo de Distribución de Cuotas. Los valores se redondean al múltiplo de 500 más cercano para facilitar el despacho presencial.
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-250 text-emerald-850 px-4 py-3 rounded-lg text-xs font-bold shadow-xs flex items-center gap-2" id="zone-success-alert">
          <CheckCircle className="w-4 h-4 text-emerald-750" />
          {successMsg}
        </div>
      )}

      {/* Interactive Data Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-150 overflow-hidden" id="zone-share-card">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-slate-150 flex flex-col sm:flex-row justify-between items-center bg-slate-50 gap-4">
          <div className="flex gap-2 items-center">
            <span className="text-xs font-bold text-slate-700">Distribución de Combustible: Planta <span className="text-[#003366] underline decoration-2">{selectedPlant}</span></span>
            <div className="h-4 w-px bg-slate-250 shrink-0 hidden sm:block" />
            <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
              • Redondeado a 500 gls
            </span>
          </div>
          <div className="flex gap-2 w-full sm:w-auto justify-end">
            <button 
              type="button"
              onClick={handleRecalculate}
              className="px-4 py-2 border border-slate-250 hover:bg-slate-100 rounded-lg text-xs font-semibold text-slate-705 transition-colors flex items-center gap-1.5 cursor-pointer bg-white"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              Recalcular
            </button>
            <button 
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-[#003366] hover:bg-[#002244] text-white rounded-lg text-xs font-semibold transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Guardar Distribución
            </button>
          </div>
        </div>

        {/* The Table Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-slate-100/50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6 w-[25%] text-left">Jefe de Zona</th>
                <th className="py-3 px-6 w-[15%] text-right">Participación (%)</th>
                <th className="py-3 px-6 w-[20%] text-right border-l border-slate-150/40">Diesel</th>
                <th className="py-3 px-6 w-[20%] text-right border-l border-slate-150/40">Regular 90</th>
                <th className="py-3 px-6 w-[20%] text-right border-l border-slate-150/40">Premium 95</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150/60 text-sm">
              {localZones.map((z) => (
                <tr key={z.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#003366]/5 border border-[#003366]/10 text-[#003366] flex items-center justify-center font-extrabold text-xs shrink-0">
                        {z.initials}
                      </div>
                      <span className="text-slate-850 font-bold">{z.managerName}</span>
                    </div>
                  </td>
                  
                  {/* EDITABLE SHARE PERCENTAGE COLUMN */}
                  <td className="py-3.5 px-6">
                    <div className="flex justify-end items-center gap-1">
                      <input 
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={z.sharePercentage}
                        onChange={(e) => handleSharePercentageChange(z.id, Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-16 text-right bg-transparent border-b border-[#003366]/20 hover:border-[#003366]/60 focus:border-[#003366] font-bold text-slate-800 font-mono rounded py-0.5 px-1 text-xs outline-none focus:ring-1 focus:ring-[#003366]/10"
                        aria-label={`Participación para ${z.managerName}`}
                      />
                      <span className="text-slate-400 text-xs font-mono font-bold select-none">%</span>
                    </div>
                  </td>

                  {/* Diesel Input */}
                  <td className="py-3.5 px-6 border-l border-slate-150/40">
                    <div className="flex justify-end items-center gap-1">
                      <span className="text-slate-400 text-xs font-mono font-medium">~</span>
                      <input 
                        type="number"
                        value={z.diesel}
                        onChange={(e) => handleCellChange(z.id, 'diesel', Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-24 text-right bg-transparent border border-transparent hover:border-slate-205 focus:border-[#003366] font-semibold text-slate-800 font-mono rounded-md py-1 px-1.5 text-xs outline-none focus:ring-1 focus:ring-[#003366]"
                        aria-label={`Diesel para ${z.managerName}`}
                      />
                    </div>
                  </td>

                  {/* Regular Input */}
                  <td className="py-3.5 px-6 border-l border-slate-150/40">
                    <div className="flex justify-end items-center gap-1">
                      <input 
                        type="number"
                        value={z.regular}
                        onChange={(e) => handleCellChange(z.id, 'regular', Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-24 text-right bg-transparent border border-transparent hover:border-slate-205 focus:border-[#003366] font-semibold text-slate-800 font-mono rounded-md py-1 px-1.5 text-xs outline-none focus:ring-1 focus:ring-[#003366]"
                        aria-label={`Regular para ${z.managerName}`}
                      />
                    </div>
                  </td>

                  {/* Premium Input */}
                  <td className="py-3.5 px-6 border-l border-slate-150/40">
                    <div className="flex justify-end items-center gap-1">
                      <input 
                        type="number"
                        value={z.premium}
                        onChange={(e) => handleCellChange(z.id, 'premium', Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-24 text-right bg-transparent border border-transparent hover:border-slate-205 focus:border-[#003366] font-semibold text-slate-800 font-mono rounded-md py-1 px-1.5 text-xs outline-none focus:ring-1 focus:ring-[#003366]"
                        aria-label={`Premium para ${z.managerName}`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

            {/* UNIFIED TFOOT SYSTEM TO FIX MISALIGNMENT/CROOKED BORDERS */}
            <tfoot className="bg-slate-100 border-t-2 border-slate-250 shadow-inner">
              <tr className="divide-x divide-slate-200">
                {/* Jefe de Zona Label cell */}
                <td className="py-4 px-6 text-left font-bold text-xs uppercase text-slate-700 align-middle">
                  Total Asignado a Jefes
                </td>

                {/* Participabilidad sum cell */}
                <td className="py-4 px-6 text-right font-mono font-black text-xs text-slate-800 align-middle bg-slate-50">
                  <div className="flex flex-col items-end">
                    <span className={Math.abs(sumShares - 100) > 0.1 ? 'text-amber-700 font-bold' : 'text-[#003366]'}>
                      {sumShares.toFixed(1)}%
                    </span>
                    {Math.abs(sumShares - 100) > 0.1 && (
                      <span className="text-[9px] text-amber-600 block font-bold normal-case">No suma 100</span>
                    )}
                  </div>
                </td>

                {/* Diesel Status Block */}
                <td className="py-4 px-6 text-right bg-slate-100">
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm font-black text-slate-800 font-mono">{sumDiesel.toLocaleString()} gls</span>
                    {sumDiesel > totalDieselQuota ? (
                      <div className="flex items-center gap-1 text-red-650 font-bold text-[10px] uppercase">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Exceso: {(sumDiesel - totalDieselQuota).toLocaleString()}</span>
                      </div>
                    ) : sumDiesel < totalDieselQuota ? (
                      <div className="flex items-center gap-1 text-amber-700 font-bold text-[10px] uppercase">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Falta: {(totalDieselQuota - sumDiesel).toLocaleString()}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-650 font-bold text-[10px] uppercase">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Correcto</span>
                      </div>
                    )}
                    <span className="text-[9px] text-slate-500 font-semibold select-none">Disp: {totalDieselQuota.toLocaleString()} gls</span>
                  </div>
                </td>

                {/* Regular Status Block */}
                <td className="py-4 px-6 text-right bg-slate-100">
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm font-black text-slate-800 font-mono">{sumRegular.toLocaleString()} gls</span>
                    {sumRegular > totalRegularQuota ? (
                      <div className="flex items-center gap-1 text-red-650 font-bold text-[10px] uppercase">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Exceso: {(sumRegular - totalRegularQuota).toLocaleString()}</span>
                      </div>
                    ) : sumRegular < totalRegularQuota ? (
                      <div className="flex items-center gap-1 text-amber-700 font-bold text-[10px] uppercase">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Falta: {(totalRegularQuota - sumRegular).toLocaleString()}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-650 font-bold text-[10px] uppercase">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Correcto</span>
                      </div>
                    )}
                    <span className="text-[9px] text-slate-500 font-semibold select-none">Disp: {totalRegularQuota.toLocaleString()} gls</span>
                  </div>
                </td>

                {/* Premium Status Block */}
                <td className="py-4 px-6 text-right bg-slate-100">
                  <div className="flex flex-col items-end gap-1 font-mono">
                    <span className="text-sm font-black text-slate-800 font-mono">{sumPremium.toLocaleString()} gls</span>
                    {sumPremium > totalPremiumQuota ? (
                      <div className="flex items-center gap-1 text-red-650 font-bold text-[10px] uppercase">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Exceso: {(sumPremium - totalPremiumQuota).toLocaleString()}</span>
                      </div>
                    ) : sumPremium < totalPremiumQuota ? (
                      <div className="flex items-center gap-1 text-amber-700 font-bold text-[10px] uppercase">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Falta: {(totalPremiumQuota - sumPremium).toLocaleString()}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-650 font-bold text-[10px] uppercase">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Correcto</span>
                      </div>
                    )}
                    <span className="text-[9px] text-slate-500 font-semibold select-none">Disp: {totalPremiumQuota.toLocaleString()} gls</span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

      </div>
    </div>
  );
}
