/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Trash, Check, Download, AlertCircle, Save, Filter, FileSpreadsheet } from 'lucide-react';
import { Order, OrderStatus, FuelQuota, User } from '../types';

interface OrderEntryViewProps {
  orders: Order[];
  onAddOrder: (order: Order) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onBatchUpdateOrders: (updatedOrders: Order[]) => void;
  quotas: FuelQuota[];
  currentUser: User;
}

export default function OrderEntryView({
  orders,
  onAddOrder,
  onUpdateOrderStatus,
  onDeleteOrder,
  onBatchUpdateOrders,
  quotas,
  currentUser
}: OrderEntryViewProps) {
  // Filter settings
  const [selectedPlanta, setSelectedPlanta] = useState('Todas las plantas');
  const [selectedJefe, setSelectedJefe] = useState('Todos');
  const [selectedGlobalStatus, setSelectedGlobalStatus] = useState('Cualquiera');
  const [selectedDate, setSelectedDate] = useState('2023-10-26');

  // Input state for inline add form
  const [frmDate, setFrmDate] = useState('2023-10-26');
  const [frmJefe, setFrmJefe] = useState(currentUser.name);
  const [frmCliente, setFrmCliente] = useState('');
  const [frmDiesel, setFrmDiesel] = useState<number>(0);
  const [frmRegular, setFrmRegular] = useState<number>(0);
  const [frmPremium, setFrmPremium] = useState<number>(0);
  const [frmStatus, setFrmStatus] = useState<OrderStatus>('Pendiente');
  const [frmPlanta, setFrmPlanta] = useState('Callao');

  // Error/Success state
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Local editable state for grid saving (Image 4 allows modifying straight in rows)
  const [localOrders, setLocalOrders] = useState<Order[]>([...orders]);
  const [isGridChanged, setIsGridChanged] = useState(false);

  // Sync state if external changes happen
  React.useEffect(() => {
    setLocalOrders([...orders]);
    setIsGridChanged(false);
  }, [orders]);

  React.useEffect(() => {
    if (currentUser.role === 'VENDEDOR') {
      setFrmStatus('Pendiente');
    }
  }, [currentUser]);

  // Helpers to check quotas
  const getAvailableStock = (fuelId: 'DIESEL' | 'REGULAR' | 'PREMIUM') => {
    const quota = quotas.find(q => q.id === fuelId);
    if (!quota) return 0;
    
    // Sum used (Atendido and other active statuses)
    let used = 0;
    orders.forEach(o => {
      let qty = 0;
      if (fuelId === 'DIESEL') qty = o.dieselQuantity;
      else if (fuelId === 'REGULAR') qty = o.regularQuantity;
      else if (fuelId === 'PREMIUM') qty = o.premiumQuantity;
      used += qty;
    });

    return Math.max(0, quota.totalQuota - used);
  };

  const handleAddNewOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!frmCliente.trim()) {
      setErrorMsg('Debe introducir el nombre de la empresa cliente.');
      return;
    }

    if (frmDiesel <= 0 && frmRegular <= 0 && frmPremium <= 0) {
      setErrorMsg('Debe programar al menos 1 galón de combustible para crear el pedido.');
      return;
    }

    // Quota capacity pre-checks
    const availableDiesel = getAvailableStock('DIESEL');
    const availableRegular = getAvailableStock('REGULAR');
    const availablePremium = getAvailableStock('PREMIUM');

    if (frmDiesel > availableDiesel) {
      setErrorMsg(`Capacidad excedida. Solo quedan ${availableDiesel.toLocaleString()} gls de DIESEL disponibles.`);
      return;
    }
    if (frmRegular > availableRegular) {
      setErrorMsg(`Capacidad excedida. Solo quedan ${availableRegular.toLocaleString()} gls de G-REGULAR disponibles.`);
      return;
    }
    if (frmPremium > availablePremium) {
      setErrorMsg(`Capacidad excedida. Solo quedan ${availablePremium.toLocaleString()} gls de G-PREMIUM disponibles.`);
      return;
    }

    // Creation
    const newId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const isAsesor = currentUser.role === 'VENDEDOR';
    const newOrder: Order = {
      id: newId,
      fecha: frmDate,
      planta: frmPlanta,
      clientName: frmCliente,
      zoneManager: frmJefe,
      dieselQuantity: frmDiesel,
      regularQuantity: frmRegular,
      premiumQuantity: frmPremium,
      status: isAsesor ? 'Pendiente' : frmStatus,
      vendedorId: currentUser.id
    };

    onAddOrder(newOrder);
    setSuccessMsg(`Pedido ${newId} guardado con éxito.`);
    
    // Clean inputs
    setFrmCliente('');
    setFrmDiesel(0);
    setFrmRegular(0);
    setFrmPremium(0);
  };

  // Row state changes
  const handleTableCellChange = (orderId: string, field: keyof Order, val: any) => {
    const updated = localOrders.map(o => {
      if (o.id === orderId) {
        return { ...o, [field]: val };
      }
      return o;
    });
    setLocalOrders(updated);
    setIsGridChanged(true);
  };

  const handleSaveChangesLocal = () => {
    onBatchUpdateOrders(localOrders);
    setIsGridChanged(false);
    setSuccessMsg('Se guardaron todos los cambios de la tabla.');
  };

  const handleDiscardChangesLocal = () => {
    setLocalOrders([...orders]);
    setIsGridChanged(false);
    setErrorMsg('Se descartaron los cambios no guardados.');
  };

  // Filter application
  const filteredOrders = localOrders.filter(o => {
    // filter plant
    const matchPlanta = selectedPlanta === 'Todas las plantas' || o.planta.toLowerCase() === selectedPlanta.replace('Terminal ', '').toLowerCase() || o.planta.toLowerCase() === selectedPlanta.toLowerCase();
    // filter jefe
    const matchJefe = selectedJefe === 'Todos' || o.zoneManager.toLowerCase().includes(selectedJefe.toLowerCase()) || selectedJefe.toLowerCase().includes(o.zoneManager.toLowerCase().split(' ')[0]);
    // filter status
    const matchStatus = selectedGlobalStatus === 'Cualquiera' || o.status === selectedGlobalStatus;
    
    return matchPlanta && matchJefe && matchStatus;
  });

  // Calculate shown totals (just like footer totals in Image 4)
  const sumDiesel = filteredOrders.reduce((sum, o) => sum + o.dieselQuantity, 0);
  const sumRegular = filteredOrders.reduce((sum, o) => sum + o.regularQuantity, 0);
  const sumPremium = filteredOrders.reduce((sum, o) => sum + o.premiumQuantity, 0);

  return (
    <div className="space-y-6" id="order-entry-container">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Ingreso de Pedidos y Envíos</h2>
          <p className="text-slate-500 text-sm mt-1">Coloque los datos para que su cliente entre en la lista y gestione despachos programados.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button 
            type="button"
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-white text-[#003366] border border-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Descargar Copia
          </button>
        </div>
      </div>

      {/* Quick Alert Banner */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3" id="orders-error-banner">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-650" />
          <p className="text-xs font-medium">{errorMsg}</p>
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-3" id="orders-success-banner">
          <Check className="w-5 h-5 flex-shrink-0 text-emerald-650" />
          <p className="text-xs font-medium">{successMsg}</p>
        </div>
      )}

      {/* Filters Bar (Simulated from Image 4) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-wrap gap-4 items-end" id="filters-container">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-1.5" htmlFor="filter-planta">
            Planta de Origen
          </label>
          <select 
            id="filter-planta"
            value={selectedPlanta} 
            onChange={(e) => setSelectedPlanta(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium text-slate-700 focus:border-[#FF6B00] outline-none"
          >
            <option>Todas las plantas</option>
            <option>Callao</option>
            <option>Conchán</option>
            <option>Chimbote</option>
          </select>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-1.5" htmlFor="filter-jefe">
            Jefe de Zona / Vendedor
          </label>
          <select 
            id="filter-jefe"
            value={selectedJefe} 
            onChange={(e) => setSelectedJefe(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium text-slate-700 focus:border-[#FF6B00] outline-none"
          >
            <option>Todos</option>
            <option>Carlos Balta</option>
            <option>Jorge Lizárraga</option>
            <option>Juan Carlos Rodríguez</option>
            <option>Lizzy Villalón</option>
            <option>Fredy Linares</option>
            <option>Nathalie Herrera</option>
            <option>Seida Cotrina</option>
          </select>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-1.5" htmlFor="filter-status">
            Estado de Cola
          </label>
          <select 
            id="filter-status"
            value={selectedGlobalStatus} 
            onChange={(e) => setSelectedGlobalStatus(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium text-slate-700 focus:border-[#FF6B00] outline-none"
          >
            <option>Cualquiera</option>
            <option>Facturado</option>
            <option>Pendiente</option>
            <option>Por Confirmar</option>
            <option>Atendido</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedPlanta('Todas las plantas');
            setSelectedJefe('Todos');
            setSelectedGlobalStatus('Cualquiera');
          }}
          className="px-4 py-2 bg-slate-105 border border-slate-200 hover:bg-slate-200 text-slate-650 rounded-lg text-xs font-semibold tracking-wider uppercase transition-colors"
        >
          Limpiar
        </button>
      </div>

      {/* Editable Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col" id="orders-table-wrapper">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-150">
                <th className="p-4 text-[10px] font-bold text-slate-505 uppercase tracking-wider w-28 text-center">Fecha</th>
                <th className="p-4 text-[10px] font-bold text-slate-550 uppercase tracking-wider w-40">Jefe de Zona</th>
                <th className="p-4 text-[10px] font-bold text-slate-550 uppercase tracking-wider">Cliente</th>
                <th className="p-4 text-[10px] font-bold text-slate-550 uppercase tracking-wider w-24">Planta</th>
                <th className="p-4 text-[10px] font-bold text-slate-550 uppercase tracking-wider text-right w-28">Diesel (Gls)</th>
                <th className="p-4 text-[10px] font-bold text-slate-550 uppercase tracking-wider text-right w-28">Regular (Gls)</th>
                <th className="p-4 text-[10px] font-bold text-slate-550 uppercase tracking-wider text-right w-28">Premium (Gls)</th>
                <th className="p-4 text-[10px] font-bold text-slate-550 uppercase tracking-wider w-40">Estado</th>
                <th className="p-4 text-[10px] font-bold text-slate-550 uppercase tracking-wider w-12 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400 text-xs">
                    Ningún pedido programado coincide con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/50 transition-colors group">
                    {/* Fecha */}
                    <td className="p-2 text-center">
                      <input 
                        type="date"
                        value={o.fecha} 
                        onChange={(e) => handleTableCellChange(o.id, 'fecha', e.target.value)}
                        className="bg-transparent border-none p-1.5 focus:bg-slate-100 rounded text-xs text-slate-800 text-center font-medium w-full"
                        aria-label="Fecha de pedido"
                      />
                    </td>
                    
                    {/* Jefe */}
                    <td className="p-2">
                      <select
                        aria-label="Jefe de Zona"
                        value={o.zoneManager}
                        onChange={(e) => handleTableCellChange(o.id, 'zoneManager', e.target.value)}
                        className="bg-transparent border-none p-1.5 focus:bg-slate-105 rounded text-xs text-slate-800 font-semibold w-full"
                      >
                        <option>Carlos Balta</option>
                        <option>Jorge Lizárraga</option>
                        <option>Juan Carlos Rodríguez</option>
                        <option>Lizzy Villalón</option>
                        <option>Fredy Linares</option>
                        <option>Nathalie Herrera</option>
                        <option>Seida Cotrina</option>
                      </select>
                    </td>

                    {/* Cliente */}
                    <td className="p-2">
                      <input 
                        type="text" 
                        value={o.clientName}
                        onChange={(e) => handleTableCellChange(o.id, 'clientName', e.target.value)}
                        className="bg-transparent border-none p-1.5 focus:bg-slate-100 rounded text-xs text-slate-800 font-semibold w-full"
                        aria-label="Nombre del cliente"
                      />
                    </td>

                    {/* Planta */}
                    <td className="p-2">
                      <select
                        aria-label="Planta"
                        value={o.planta}
                        onChange={(e) => handleTableCellChange(o.id, 'planta', e.target.value)}
                        className="bg-transparent border-none p-1.5 focus:bg-slate-105 rounded text-xs text-slate-800 font-semibold w-full"
                      >
                        <option>Callao</option>
                        <option>Conchán</option>
                        <option>Chimbote</option>
                      </select>
                    </td>

                    {/* Diesel */}
                    <td className="p-2">
                      <input 
                        type="number"
                        value={o.dieselQuantity}
                        onChange={(e) => handleTableCellChange(o.id, 'dieselQuantity', parseInt(e.target.value) || 0)}
                        className="bg-transparent border-none p-1.5 focus:bg-slate-105 rounded text-xs font-mono text-right text-slate-800 font-semibold w-full"
                        aria-label="Cantidad Diesel"
                      />
                    </td>

                    {/* Regular */}
                    <td className="p-2">
                      <input 
                        type="number"
                        value={o.regularQuantity}
                        onChange={(e) => handleTableCellChange(o.id, 'regularQuantity', parseInt(e.target.value) || 0)}
                        className="bg-transparent border-none p-1.5 focus:bg-slate-105 rounded text-xs font-mono text-right text-slate-800 font-semibold w-full"
                        aria-label="Cantidad Regular"
                      />
                    </td>

                    {/* Premium */}
                    <td className="p-2">
                      <input 
                        type="number"
                        value={o.premiumQuantity}
                        onChange={(e) => handleTableCellChange(o.id, 'premiumQuantity', parseInt(e.target.value) || 0)}
                        className="bg-transparent border-none p-1.5 focus:bg-slate-105 rounded text-xs font-mono text-right text-slate-800 font-semibold w-full"
                        aria-label="Cantidad Premium"
                      />
                    </td>

                    {/* Estado */}
                    <td className="p-2">
                      <select
                        aria-label="Estado del pedido"
                        value={o.status}
                        onChange={(e) => handleTableCellChange(o.id, 'status', e.target.value as OrderStatus)}
                        className={`w-full bg-slate-100 border border-transparent rounded-lg px-2.5 py-1 text-xs font-semibold text-center ${
                          o.status === 'Facturado' 
                            ? 'bg-blue-50 text-blue-700' 
                            : o.status === 'Pendiente' 
                            ? 'bg-amber-50 text-amber-700' 
                            : o.status === 'Por Confirmar' 
                            ? 'bg-purple-50 text-purple-700' 
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        <option value="Facturado">Facturado</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="Por Confirmar">Por Confirmar</option>
                        <option value="Atendido">Atendido</option>
                      </select>
                    </td>

                    {/* Acciones */}
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(o.id)}
                        className="text-slate-400 hover:text-red-650 p-1.5 rounded-full hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                        title="Eliminar pedido de la cola"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}

              {/* EMPTY FORM ROW (Image 4 bottom row) */}
              <tr className="bg-slate-50/70 border-t border-slate-200">
                {/* Date */}
                <td className="p-2 text-center">
                  <input 
                    type="date"
                    value={frmDate}
                    onChange={(e) => setFrmDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-1.5 rounded-md text-xs text-slate-800 font-medium"
                    aria-label="Nueva Fecha"
                  />
                </td>

                {/* Manager */}
                <td className="p-2">
                  <select
                    aria-label="Jefe de Zona Form"
                    value={frmJefe}
                    onChange={(e) => setFrmJefe(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-1.5 rounded-md text-xs text-slate-800 font-medium"
                  >
                    <option>Carlos Balta</option>
                    <option>Jorge Lizárraga</option>
                    <option>Juan Carlos Rodríguez</option>
                    <option>Lizzy Villalón</option>
                    <option>Fredy Linares</option>
                    <option>Nathalie Herrera</option>
                    <option>Seida Cotrina</option>
                  </select>
                </td>

                {/* Client Name */}
                <td className="p-2">
                  <input 
                    type="text"
                    placeholder="Buscar o ingresar cliente..."
                    value={frmCliente}
                    onChange={(e) => setFrmCliente(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-1.5 rounded-md text-slate-800 text-xs font-semibold"
                    aria-label="Nuevo Cliente"
                  />
                </td>

                {/* Planta */}
                <td className="p-2">
                  <select
                    aria-label="Nueva Planta"
                    value={frmPlanta}
                    onChange={(e) => setFrmPlanta(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-1.5 rounded-md text-xs text-slate-800 font-medium"
                  >
                    <option>Callao</option>
                    <option>Conchán</option>
                    <option>Chimbote</option>
                  </select>
                </td>

                {/* Diesel */}
                <td className="p-2">
                  <input 
                    type="number"
                    placeholder="0"
                    value={frmDiesel || ''}
                    onChange={(e) => setFrmDiesel(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-white border border-slate-200 p-1.5 rounded-md text-right font-mono text-xs font-semibold"
                    aria-label="Nuevo Diesel Cantidad"
                  />
                </td>

                {/* Regular */}
                <td className="p-2">
                  <input 
                    type="number"
                    placeholder="0"
                    value={frmRegular || ''}
                    onChange={(e) => setFrmRegular(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-white border border-slate-200 p-1.5 rounded-md text-right font-mono text-xs font-semibold"
                    aria-label="Nuevo Regular Cantidad"
                  />
                </td>

                {/* Premium */}
                <td className="p-2">
                  <input 
                    type="number"
                    placeholder="0"
                    value={frmPremium || ''}
                    onChange={(e) => setFrmPremium(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-white border border-slate-200 p-1.5 rounded-md text-right font-mono text-xs font-semibold"
                    aria-label="Nuevo Premium Cantidad"
                  />
                </td>

                {/* Status */}
                <td className="p-2">
                  <select
                    aria-label="Nuevo Estado"
                    value={currentUser.role === 'VENDEDOR' ? 'Pendiente' : frmStatus}
                    disabled={currentUser.role === 'VENDEDOR'}
                    onChange={(e) => setFrmStatus(e.target.value as OrderStatus)}
                    className="w-full bg-white border border-slate-200 p-1.5 rounded-md text-xs text-slate-800 font-semibold text-center disabled:opacity-60 disabled:bg-slate-50 disabled:cursor-not-allowed"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Por Confirmar">Por Confirmar</option>
                    <option value="Facturado">Facturado</option>
                  </select>
                </td>

                {/* Confirm Add */}
                <td className="p-2 text-center">
                  <button
                    type="button"
                    onClick={handleAddNewOrder}
                    className="bg-[#FF6B00] hover:bg-[#E65A00] text-white p-2 rounded-lg transition-colors cursor-pointer shadow-sm"
                    title="Añadir pedido a la cola"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            </tbody>
            {/* Table Footer with dynamic visible column sums */}
            <tfoot className="bg-slate-100 border-t border-slate-200">
              <tr>
                <td colSpan={4} className="p-4 text-right font-bold text-slate-700 text-xs">
                  Totales Visibles:
                </td>
                <td className="p-4 text-right font-bold text-[#003366] font-mono text-xs">
                  {sumDiesel.toLocaleString()}
                </td>
                <td className="p-4 text-right font-bold text-[#FF6B00] font-mono text-xs">
                  {sumRegular.toLocaleString()}
                </td>
                <td className="p-4 text-right font-bold text-emerald-650 font-mono text-xs">
                  {sumPremium.toLocaleString()}
                </td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Floating Change CTA (Simulated from Image 4 footer bar) */}
      {isGridChanged && (
        <div className="fixed bottom-6 right-6 bg-white border border-slate-200 p-4 rounded-xl shadow-xl z-50 flex gap-3 items-center" id="save-floating-widget">
          <p className="text-xs text-amber-700 font-semibold">Tiene cambios sin guardar en la tabla</p>
          <button
            type="button"
            onClick={handleDiscardChangesLocal}
            className="px-4 py-1.5 bg-slate-103 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition-all cursor-pointer"
          >
            Descartar
          </button>
          <button
            type="button"
            onClick={handleSaveChangesLocal}
            className="px-5 py-1.5 bg-[#003366] text-white rounded-lg text-xs font-semibold hover:bg-[#002244] transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Guardar Cambios
          </button>
        </div>
      )}
    </div>
  );
}
