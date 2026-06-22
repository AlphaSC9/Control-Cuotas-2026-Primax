/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ClipboardList, CheckCircle2, Navigation, Printer, Truck, Filter, AlertCircle, Fuel } from 'lucide-react';
import { Order, User, OrderStatus } from '../types';

interface ListaAtenderViewProps {
  orders: Order[];
  onDispatchOrder: (orderId: string, operatorName: string) => void;
  onUpdateOrderStatus?: (orderId: string, status: OrderStatus) => void;
  currentUser: User;
}

export default function ListaAtenderView({ orders, onDispatchOrder, onUpdateOrderStatus, currentUser }: ListaAtenderViewProps) {
  const [selectedPlanta, setSelectedPlanta] = useState('Todas');
  const [ticketDetails, setTicketDetails] = useState<Order | null>(null);

  // Filter out attended orders, we only show elements that are being attended (Facturado, Pendiente, Por Confirmar)
  // or we can show all but highlight active ones, or separate tabs. Let's do tabs: "Cola de Espera" and "Despachados Hoy".
  const activeTabClass = "border-b-2 border-[#FF6B00] text-[#FF6B00] font-bold";
  const inactiveTabClass = "text-slate-500 hover:text-slate-800";
  const [activeSubTab, setActiveSubTab] = useState<'pending' | 'completed'>('pending');

  const filteredOrders = orders.filter(o => {
    const matchPlanta = selectedPlanta === 'Todas' || o.planta.toLowerCase() === selectedPlanta.toLowerCase();
    const matchTab = activeSubTab === 'pending' ? o.status !== 'Atendido' : o.status === 'Atendido';
    return matchPlanta && matchTab;
  });

  const handleDispatch = (order: Order) => {
    onDispatchOrder(order.id, currentUser.name);
    // Optionally trigger a mock printer ticket receipt!
    setTicketDetails(order);
  };

  return (
    <div className="space-y-6" id="lista-atender-container">
      {/* Page Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Lista a Atender en Terminal</h2>
          <p className="text-slate-500 text-sm mt-1">Gestión de colas de despacho y autorizaciones de carga física para camiones cisterna.</p>
        </div>
        <div className="flex gap-2">
          <select 
            aria-label="Planta Selector"
            value={selectedPlanta}
            onChange={(e) => setSelectedPlanta(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg text-xs font-semibold px-3 py-2 text-slate-700 focus:border-[#FF6B00]"
          >
            <option value="Todas">Todas las Plantas</option>
            <option value="Callao">Planta Callao</option>
            <option value="Conchán">Planta Conchán</option>
            <option value="Chimbote">Planta Chimbote</option>
          </select>
        </div>
      </div>

      {/* Selector Subtabs */}
      <div className="flex border-b border-slate-200 space-x-6 text-sm" id="atender-tabs">
        <button
          type="button"
          onClick={() => setActiveSubTab('pending')}
          className={`pb-3 transition-colors ${activeSubTab === 'pending' ? activeTabClass : inactiveTabClass}`}
        >
          Cola de Espera ({orders.filter(o => o.status !== 'Atendido').length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('completed')}
          className={`pb-3 transition-colors ${activeSubTab === 'completed' ? activeTabClass : inactiveTabClass}`}
        >
          Historial de Despacho Hoy ({orders.filter(o => o.status === 'Atendido').length})
        </button>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main List */}
        <div className={`${ticketDetails ? 'lg:col-span-8' : 'lg:col-span-12'} bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-hidden`}>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
              <Truck className="w-10 h-10 text-slate-200" />
              <span>No hay camiones cisterna en esta sección para la planta seleccionada.</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="p-3">Fecha Ingresada</th>
                    <th className="p-3">Jefe de Zona</th>
                    <th className="p-3">Cliente</th>
                    <th className="p-3 text-right">Diesel (Gls)</th>
                    <th className="p-3 text-right">Regular (Gls)</th>
                    <th className="p-3 text-right">Premium (Gls)</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 text-center font-bold">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((o) => {
                    const isUpdatable = currentUser.role === 'ADMIN' || currentUser.role === 'TERMINAL';
                    return (
                      <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 whitespace-nowrap">
                          <div className="text-slate-800 font-semibold">{o.fecha}</div>
                          <span className="font-mono font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] inline-block mt-1">
                            {o.id}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-slate-700">
                          {o.zoneManager}
                        </td>
                        <td className="p-3 font-bold text-slate-900 max-w-[160px] truncate" title={o.clientName}>
                          {o.clientName}
                        </td>
                        <td className="p-3 text-right font-mono font-semibold text-[#003366]">
                          {(o.dieselQuantity || 0).toLocaleString()}
                        </td>
                        <td className="p-3 text-right font-mono font-semibold text-[#FF6B00]">
                          {(o.regularQuantity || 0).toLocaleString()}
                        </td>
                        <td className="p-3 text-right font-mono font-semibold text-emerald-700">
                          {(o.premiumQuantity || 0).toLocaleString()}
                        </td>
                        <td className="p-3 text-center whitespace-nowrap">
                          {isUpdatable ? (
                            <select
                              aria-label={`Actualizar estado pedido ${o.id}`}
                              value={o.status}
                              onChange={(e) => {
                                const newStatus = e.target.value as any;
                                if (newStatus === 'Atendido') {
                                  handleDispatch(o);
                                } else {
                                  if (onUpdateOrderStatus) {
                                    onUpdateOrderStatus(o.id, newStatus);
                                  }
                                }
                              }}
                              className={`text-xs font-bold px-2 py-1 rounded-md border cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#FF6B00] ${
                                o.status === 'Facturado' 
                                  ? 'bg-blue-50 text-blue-700 border-blue-200' 
                                  : o.status === 'Pendiente' 
                                  ? 'bg-amber-50 text-amber-700 border-amber-200' 
                                  : o.status === 'Por Confirmar' 
                                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}
                            >
                              <option value="Pendiente">Pendiente</option>
                              <option value="Por Confirmar">Por Confirmar</option>
                              <option value="Facturado">Facturado</option>
                              <option value="Atendido">Atendido</option>
                            </select>
                          ) : (
                            <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                              o.status === 'Facturado' 
                                ? 'bg-blue-50 text-blue-700 border border-blue-105' 
                                : o.status === 'Pendiente' 
                                ? 'bg-amber-50 text-amber-700 border border-amber-105' 
                                : o.status === 'Por Confirmar' 
                                ? 'bg-purple-50 text-purple-750 border border-purple-105'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-105'
                            }`}>
                              {o.status}
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            {o.status !== 'Atendido' && (
                              <button
                                type="button"
                                onClick={() => handleDispatch(o)}
                                className={`px-3 py-1.5 bg-gradient-to-r ${o.status === 'Facturado' ? 'from-[#FF6B00] to-[#E65A00] hover:scale-[1.02]' : 'from-slate-750 to-slate-800 opacity-60'} text-white font-bold text-[10px] rounded transition-all shadow-sm cursor-pointer flex items-center gap-1`}
                                title={o.status !== 'Facturado' ? "Se requiere estado 'Facturado' antes del despacho" : "Despachar cisterna"}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Despachar
                              </button>
                            )}
                            {o.status === 'Atendido' && (
                              <button
                                type="button"
                                onClick={() => setTicketDetails(o)}
                                className="p-1 px-2 bg-slate-100 hover:bg-slate-200 rounded border border-slate-250 text-slate-600 cursor-pointer flex items-center gap-1 text-[10px] font-semibold"
                                title="Ver ticket de carga guías"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                Ticket
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Dispatch Ticket / Guide simulation panel */}
        {ticketDetails && (
          <div className="lg:col-span-4 bg-slate-900 text-slate-100 p-6 rounded-2xl shadow-xl flex flex-col justify-between border border-slate-800" id="receipt-widget">
            <div className="space-y-6">
              <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                <div>
                  <h3 className="font-bold text-white text-base tracking-tight">Guía de Despacho</h3>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mt-1">Corporacion Primax S.A.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketDetails(null)}
                  className="text-xs text-slate-405 hover:text-white bg-slate-800 px-2 py-1 rounded"
                >
                  Cerrar
                </button>
              </div>

              {/* Receipt Body */}
              <div className="space-y-4 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400">TICKET COLA:</span>
                  <span className="text-white font-bold">{ticketDetails.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">PLANTA DESTINO:</span>
                  <span className="text-white font-semibold">PLANTA {ticketDetails.planta.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">FECHA REGISTRO:</span>
                  <span className="text-white font-semibold">{ticketDetails.fecha}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CLIENTE RECEPTOR:</span>
                  <span className="text-white font-extrabold text-right truncate w-[160px]" title={ticketDetails.clientName}>
                    {ticketDetails.clientName.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">JEFE RESPONSABLE:</span>
                  <span className="text-white font-semibold">{ticketDetails.zoneManager}</span>
                </div>

                <div className="border-t border-dashed border-slate-800 pt-3 space-y-2">
                  <span className="text-slate-500 font-bold block mb-1">CANTIDADES EMBARCADAS:</span>
                  
                  {ticketDetails.dieselQuantity > 0 && (
                    <div className="flex justify-between text-[#003366]">
                      <span className="font-sans font-bold">● DIESEL B5 S50</span>
                      <span className="font-bold">{ticketDetails.dieselQuantity.toLocaleString()} gls</span>
                    </div>
                  )}
                  {ticketDetails.regularQuantity > 0 && (
                    <div className="flex justify-between text-[#FF6B00]">
                      <span className="font-sans font-bold">● G-REGULAR 90</span>
                      <span className="font-bold">{ticketDetails.regularQuantity.toLocaleString()} gls</span>
                    </div>
                  )}
                  {ticketDetails.premiumQuantity > 0 && (
                    <div className="flex justify-between text-emerald-500">
                      <span className="font-sans font-bold">● G-PREMIUM 95/97</span>
                      <span className="font-bold">{ticketDetails.premiumQuantity.toLocaleString()} gls</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-800 pt-3">
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[10px] text-slate-400 text-center">
                    CISTERNA AUTORIZADA PARA DESPACHO FÍSICO. IMPRESO EN SISTEMA PRIMAX CUOTAS.
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                window.print();
              }}
              className="mt-6 w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir Guía de Carga (PDF)
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
