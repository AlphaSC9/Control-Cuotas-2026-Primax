/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  INITIAL_USERS, 
  INITIAL_QUOTAS, 
  INITIAL_ZONE_ALLOCATION, 
  INITIAL_ORDERS, 
  INITIAL_AUDITS 
} from './data';
import { User, FuelQuota, ZoneAllocation, Order, AuditLog, OrderStatus, Role, DistributionSnapshot } from './types';

// Components imports
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import QuotaDistributionView from './components/QuotaDistributionView';
import ZoneDistributionView from './components/ZoneDistributionView';
import OrderEntryView from './components/OrderEntryView';
import ListaAtenderView from './components/ListaAtenderView';
import SaldosDisponiblesView from './components/SaldosDisponiblesView';
import AuditLogView from './components/AuditLogView';
import UserManagementView from './components/UserManagementView';

import { Bell, Search, HelpCircle, User as UserIcon, LogOut, ShieldAlert, HeartHandshake, Fuel } from 'lucide-react';

export default function App() {
  // --- LOCAL STORAGE STATE ENGINE ---
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('primax_users');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as User[];
        let list = parsed;
        // If parsed users list is outdated (e.g. missing any of the 7 new sellers), restore the full list
        if (parsed.length < INITIAL_USERS.length || !parsed.some(u => u.username === 'carlosb' || u.username === 'seidac')) {
          list = INITIAL_USERS;
        }
        return list.map(u => u.username === 'admin' ? { ...u, name: 'Alpha Serrano', email: 'alpha.serrano@primax.com.pe' } : u);
      } catch (e) {
        return INITIAL_USERS.map(u => u.username === 'admin' ? { ...u, name: 'Alpha Serrano', email: 'alpha.serrano@primax.com.pe' } : u);
      }
    }
    return INITIAL_USERS.map(u => u.username === 'admin' ? { ...u, name: 'Alpha Serrano', email: 'alpha.serrano@primax.com.pe' } : u);
  });

  const [quotas, setQuotas] = useState<FuelQuota[]>(() => {
    const saved = localStorage.getItem('primax_quotas');
    return saved ? JSON.parse(saved) : INITIAL_QUOTAS;
  });

  const [zones, setZones] = useState<ZoneAllocation[]>(() => {
    const saved = localStorage.getItem('primax_zones');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as ZoneAllocation[];
        // If the number of zone records is not matching 7, reset to the updated list of 7 managers
        if (parsed.length !== INITIAL_ZONE_ALLOCATION.length || !parsed.some(z => z.managerName === 'Seida Cotrina') || parsed.some(z => z.diesel > 15000)) {
          return INITIAL_ZONE_ALLOCATION;
        }
        return parsed;
      } catch (e) {
        return INITIAL_ZONE_ALLOCATION;
      }
    }
    return INITIAL_ZONE_ALLOCATION;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('primax_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [logs, setLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('primax_logs');
    return saved ? JSON.parse(saved) : INITIAL_AUDITS;
  });

  const [snapshots, setSnapshots] = useState<DistributionSnapshot[]>(() => {
    const saved = localStorage.getItem('primax_distribution_snapshots');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) return parsed;
      } catch (e) {
        // ignore
      }
    }
    return [
      {
        id: 'SNAP-1001',
        timestamp: '2026-06-15 14:35',
        user: 'Alpha Serrano',
        plant: 'CALLAO',
        datePeriod: 'Junio 2026',
        quotas: [
          {
            id: 'DIESEL',
            name: 'DIESEL B5 S50',
            totalQuota: 150000,
            groupLimits: { energigas: 30000, petrosur: 25000, mcp: 15000, consorcio: 10000, norte: 20000, sur: 20000 }
          },
          {
            id: 'REGULAR',
            name: 'GASOLINERA REGULAR 90',
            totalQuota: 80000,
            groupLimits: { energigas: 10000, petrosur: 15000, mcp: 5000, consorcio: 5000, norte: 10000, sur: 10000 }
          },
          {
            id: 'PREMIUM',
            name: 'GASOLINERA PREMIUM 95/97',
            totalQuota: 50000,
            groupLimits: { energigas: 5000, petrosur: 8000, mcp: 2000, consorcio: 3000, norte: 5000, sur: 7000 }
          }
        ],
        zones: [
          { id: 'z1', managerName: 'Carlos Balta', initials: 'CB', sharePercentage: 15.0, diesel: 4500, regular: 3500, premium: 3000 },
          { id: 'z2', managerName: 'Jorge Lizárraga', initials: 'JL', sharePercentage: 20.0, diesel: 6000, regular: 5000, premium: 4000 },
          { id: 'z3', managerName: 'Juan Carlos Rodríguez', initials: 'JR', sharePercentage: 15.0, diesel: 4500, regular: 3500, premium: 3000 },
          { id: 'z4', managerName: 'Lizzy Villalón', initials: 'LV', sharePercentage: 15.0, diesel: 4500, regular: 4000, premium: 3000 },
          { id: 'z5', managerName: 'Fredy Linares', initials: 'FL', sharePercentage: 12.0, diesel: 3500, regular: 3000, premium: 2500 },
          { id: 'z6', managerName: 'Nathalie Herrera', initials: 'NH', sharePercentage: 13.0, diesel: 4000, regular: 3500, premium: 2500 },
          { id: 'z7', managerName: 'Seida Cotrina', initials: 'SC', sharePercentage: 10.0, diesel: 3000, regular: 2500, premium: 2000 }
        ]
      },
      {
        id: 'SNAP-1002',
        timestamp: '2026-06-14 11:20',
        user: 'Alpha Serrano',
        plant: 'CONCHAN',
        datePeriod: 'Junio 2026',
        quotas: [
          {
            id: 'DIESEL',
            name: 'DIESEL B5 S50',
            totalQuota: 120000,
            groupLimits: { energigas: 25000, petrosur: 20000, mcp: 10000, consorcio: 8000, norte: 15000, sur: 15000 }
          },
          {
            id: 'REGULAR',
            name: 'GASOLINERA REGULAR 90',
            totalQuota: 60000,
            groupLimits: { energigas: 8005, petrosur: 12000, mcp: 4000, consorcio: 4500, norte: 8000, sur: 8000 }
          },
          {
            id: 'PREMIUM',
            name: 'GASOLINERA PREMIUM 95/97',
            totalQuota: 40000,
            groupLimits: { energigas: 4000, petrosur: 6000, mcp: 1500, consorcio: 2000, norte: 4000, sur: 5000 }
          }
        ],
        zones: [
          { id: 'z1', managerName: 'Carlos Balta', initials: 'CB', sharePercentage: 18.0, diesel: 5400, regular: 3600, premium: 2700 },
          { id: 'z2', managerName: 'Jorge Lizárraga', initials: 'JL', sharePercentage: 15.0, diesel: 4500, regular: 3000, premium: 2250 },
          { id: 'z3', managerName: 'Juan Carlos Rodríguez', initials: 'JR', sharePercentage: 22.0, diesel: 6600, regular: 4400, premium: 3300 },
          { id: 'z4', managerName: 'Lizzy Villalón', initials: 'LV', sharePercentage: 10.0, diesel: 3000, regular: 2000, premium: 1500 },
          { id: 'z5', managerName: 'Fredy Linares', initials: 'FL', sharePercentage: 15.0, diesel: 4500, regular: 3000, premium: 2250 },
          { id: 'z6', managerName: 'Nathalie Herrera', initials: 'NH', sharePercentage: 11.0, diesel: 3300, regular: 2200, premium: 1650 },
          { id: 'z7', managerName: 'Seida Cotrina', initials: 'SC', sharePercentage: 9.0, diesel: 2700, regular: 1800, premium: 1350 }
        ]
      }
    ];
  });

  // Authentication session tracking
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('primax_current_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as User;
        if (parsed.username === 'admin') {
          return {
            ...parsed,
            name: 'Alpha Serrano',
            email: 'alpha.serrano@primax.com.pe'
          };
        }
        return parsed;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Active tab track
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Sync to local storage on edits
  useEffect(() => {
    localStorage.setItem('primax_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('primax_quotas', JSON.stringify(quotas));
  }, [quotas]);

  useEffect(() => {
    localStorage.setItem('primax_zones', JSON.stringify(zones));
  }, [zones]);

  useEffect(() => {
    localStorage.setItem('primax_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('primax_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('primax_distribution_snapshots', JSON.stringify(snapshots));
  }, [snapshots]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('primax_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('primax_current_user');
    }
  }, [currentUser]);

  // Adjust active screen if tab becomes unauthorized during a session
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'VENDEDOR') {
        const allowed = ['pedidos', 'saldos'];
        if (!allowed.includes(activeTab)) {
          setActiveTab('pedidos'); // Redirect to default permitted tab
        }
      } else if (currentUser.role === 'TERMINAL') {
        const allowed = ['saldos', 'lista_atender'];
        if (!allowed.includes(activeTab)) {
          setActiveTab('lista_atender'); // Redirect to default permitted tab
        }
      }
    }
  }, [currentUser, activeTab]);

  // --- LOGGING ENGINE HELPER ---
  const pushAuditLog = (user: string, action: string, details: string) => {
    const dateStr = new Date().toLocaleString('es-PE', {
      timeZone: 'America/Lima',
      hour12: false
    });
    
    const newLog: AuditLog = {
      id: `LOG-${Math.floor(10000 + Math.random() * 90000)}`,
      timestamp: dateStr,
      user,
      action,
      details
    };
    setLogs(prev => [...prev, newLog]);
  };

  // --- HANDLERS CONTROLLER ---

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    // Setting up appropriate entry views
    if (user.role === 'ADMIN') setActiveTab('dashboard');
    else if (user.role === 'VENDEDOR') setActiveTab('pedidos');
    else setActiveTab('lista_atender');

    pushAuditLog(user.name, 'Inicio Sesión', `Colaborador inició sesión con rol de ${user.role}.`);
  };

  const handleLogout = () => {
    if (currentUser) {
      pushAuditLog(currentUser.name, 'Cierre Sesión', 'El colaborador cerró su sesión de forma manual.');
    }
    setCurrentUser(null);
  };

  // Switch role inside App for quick testing
  const handleQuickRoleSwitch = (role: Role) => {
    const matchingStubUser = users.find(u => u.role === role);
    if (matchingStubUser) {
      setCurrentUser(matchingStubUser);
      pushAuditLog(matchingStubUser.name, 'Conmutación Rápida', `Role Switch inmediato aplicado a @${matchingStubUser.username}.`);
    }
  };

  // Quotas modification
  const handleUpdateQuotas = (updatedQuotas: FuelQuota[]) => {
    setQuotas(updatedQuotas);
    if (currentUser) {
      pushAuditLog(currentUser.name, 'Límites Quota', 'Reconfiguró los cupos globales por grupo (Energigas, Petrosur, MCP, etc.)');
    }

    // Automatically trigger snapshot for CALLAO (default quotas)
    const dateStr = new Date().toLocaleString('es-PE', {
      timeZone: 'America/Lima',
      hour12: false
    });
    const newSnapshot: DistributionSnapshot = {
      id: `SNAP-${Math.floor(10000 + Math.random() * 90000)}`,
      timestamp: dateStr,
      user: currentUser?.name || 'Alpha Serrano',
      plant: 'CALLAO',
      datePeriod: 'Junio 2026',
      quotas: JSON.parse(JSON.stringify(updatedQuotas)),
      zones: JSON.parse(JSON.stringify(zones))
    };
    setSnapshots(prev => [newSnapshot, ...prev]);
  };

  // Leaders distribution modification
  const handleUpdateZones = (updatedZones: ZoneAllocation[], plantName?: string) => {
    setZones(updatedZones);
    const activePlant = plantName || 'CALLAO';
    if (currentUser) {
      pushAuditLog(currentUser.name, 'Límites Jefes', `Configuró la distribución de combustibles a Jefes de Zona para la planta ${activePlant}.`);
    }

    // Automatically trigger snapshot for this plant
    const dateStr = new Date().toLocaleString('es-PE', {
      timeZone: 'America/Lima',
      hour12: false
    });
    const newSnapshot: DistributionSnapshot = {
      id: `SNAP-${Math.floor(10000 + Math.random() * 90000)}`,
      timestamp: dateStr,
      user: currentUser?.name || 'Alpha Serrano',
      plant: activePlant,
      datePeriod: 'Junio 2026',
      quotas: JSON.parse(JSON.stringify(quotas)),
      zones: JSON.parse(JSON.stringify(updatedZones))
    };
    setSnapshots(prev => [newSnapshot, ...prev]);
  };

  const handleDeleteSnapshot = (id: string) => {
    setSnapshots(prev => prev.filter(s => s.id !== id));
  };

  // Add order record
  const handleAddOrder = (newOrder: Order) => {
    setOrders(prev => [...prev, newOrder]);
    if (currentUser) {
      pushAuditLog(
        currentUser.name, 
        'Ingreso Pedido', 
        `Ingresó pedido ${newOrder.id} para el cliente "${newOrder.clientName}" por un total de ${(newOrder.dieselQuantity + newOrder.regularQuantity + newOrder.premiumQuantity).toLocaleString()} galones.`
      );
    }
  };

  // Modify order status
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status };
      }
      return o;
    }));
    if (currentUser) {
      pushAuditLog(currentUser.name, 'Modificación Pedido', `Modificó el estado del pedido ${orderId} a "${status}".`);
    }
  };

  // Delete order
  const handleDeleteOrder = (orderId: string) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
    if (currentUser) {
      pushAuditLog(currentUser.name, 'Eliminación Pedido', `Eliminó el registro de pedido ID ${orderId} de la cola.`);
    }
  };

  // Bulk update (save change in editable lists)
  const handleBatchUpdateOrders = (updatedOrders: Order[]) => {
    setOrders(updatedOrders);
    if (currentUser) {
      pushAuditLog(currentUser.name, 'Edición Lotes', 'Realizó modificaciones en lotes sobre los pedidos vigentes.');
    }
  };

  // Dispatch tanker truck
  const handleDispatchOrder = (orderId: string, operatorName: string) => {
    const timeStr = new Date().toLocaleString('es-PE', {
      timeZone: 'America/Lima',
      hour12: false
    });

    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { 
          ...o, 
          status: 'Atendido' as OrderStatus,
          atendidoPor: operatorName,
          fechaAtencion: timeStr
        };
      }
      return o;
    }));

    pushAuditLog(operatorName, 'Despacho Carga', `Autorizó y cargó con éxito el despacho cisterna del pedido ID ${orderId}.`);
  };

  // User additions
  const handleAddUser = (newUser: User) => {
    setUsers(prev => [...prev, newUser]);
    if (currentUser) {
      pushAuditLog(currentUser.name, 'Registro Colaborador', `Registró al colaborador ${newUser.name} (@${newUser.username}) con el rol ${newUser.role}.`);
    }
  };

  // User removals
  const handleDeleteUser = (userId: string) => {
    const targetUser = users.find(u => u.id === userId);
    setUsers(prev => prev.filter(u => u.id !== userId));
    if (currentUser && targetUser) {
      pushAuditLog(currentUser.name, 'Remoción Colaborador', `De-regristró al colaborador ${targetUser.name} de las credenciales activas.`);
    }
  };

  // User passwords modifications
  const handleUpdatePassword = (userId: string, newPass: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, password: newPass };
      }
      return u;
    }));
    
    // Sync session user if self-changing password
    if (currentUser && currentUser.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, password: newPass } : null);
    }

    const targetUser = users.find(u => u.id === userId);
    if (currentUser && targetUser) {
      pushAuditLog(currentUser.name, 'Cambio Contraseña', `Actualizó la contraseña de acceso de ${targetUser.name} (@${targetUser.username}).`);
    }
  };

  // If no user is logged in, show login page
  if (!currentUser) {
    return <LoginScreen users={users} onLogin={handleLogin} />;
  }

  // Else render layout with sidebar and main content views
  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen flex" id="main-layout-container">
      
      {/* Adaptation Sidebar */}
      <Sidebar 
        currentUser={currentUser} 
        onLogout={handleLogout} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        onQuickRoleSwitch={handleQuickRoleSwitch}
      />

      {/* Main Content Dashboard Frame */}
      <div className="flex-1 ml-[280px] flex flex-col min-h-screen relative" id="main-content-flow">
        
        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-100 h-16 sticky top-0 z-20 px-8 flex items-center justify-between shadow-sm" id="top-nav-bar">
          
          {/* Section Indicator */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-450 uppercase tracking-wider">
            <span>Corporación Primax S.A.</span>
            <span>/</span>
            <span className="text-[#FF6B00]">Control de Terminales</span>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-5">
            
            {/* Search Input Simulation wrapper */}
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar cisterna, cliente..." 
                className="bg-slate-50 border border-slate-150 rounded-full pl-9 pr-4 py-1.5 text-xs text-slate-700 outline-none w-64 focus:border-[#FF6B00] transition-colors"
                aria-label="Buscar"
              />
            </div>

            {/* Notification triggers */}
            <button 
              type="button" 
              className="p-1 px-1.5 bg-slate-50 text-slate-500 rounded-full hover:bg-slate-100 transition-colors relative cursor-pointer"
              title="Notificaciones"
            >
              <Bell className="w-4 h-4 text-slate-500" />
              <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-red-500 rounded-full" />
            </button>

            {/* Info guides */}
            <button 
              type="button" 
              className="p-1 px-1.5 bg-slate-50 text-slate-500 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              title="Centro de ayuda"
            >
              <HelpCircle className="w-4 h-4 text-slate-500" />
            </button>

            <div className="h-5 w-px bg-slate-200" />

            {/* Profile initial circle */}
            <div className="flex items-center gap-2" id="user-profile-circle">
              <div className="w-8 h-8 rounded-full bg-slate-150 border border-slate-205 flex items-center justify-center font-bold text-slate-750 text-xs text-center overflow-hidden">
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  currentUser.name.substring(0, 2).toUpperCase()
                )}
              </div>
              <span className="text-xs font-bold text-slate-700 hidden lg:block">{currentUser.name}</span>
            </div>

          </div>
        </header>

        {/* Content Dynamic Canvas Outlet */}
        <main className="flex-1 p-8 overflow-y-auto max-w-[1440px] w-full mx-auto" id="canvas-outlet">
          {activeTab === 'dashboard' && currentUser.role === 'ADMIN' && (
            <DashboardView orders={orders} quotas={quotas} zones={zones} />
          )}

          {activeTab === 'cuotas' && currentUser.role === 'ADMIN' && (
            <QuotaDistributionView quotas={quotas} onUpdateQuotas={handleUpdateQuotas} />
          )}

          {activeTab === 'jefes_zona' && currentUser.role === 'ADMIN' && (
            <ZoneDistributionView zones={zones} onUpdateZones={handleUpdateZones} quotas={quotas} />
          )}

          {activeTab === 'pedidos' && (currentUser.role === 'ADMIN' || currentUser.role === 'VENDEDOR') && (
            <OrderEntryView 
              orders={orders}
              onAddOrder={handleAddOrder}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onDeleteOrder={handleDeleteOrder}
              onBatchUpdateOrders={handleBatchUpdateOrders}
              quotas={quotas}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'lista_atender' && (currentUser.role === 'ADMIN' || currentUser.role === 'TERMINAL') && (
            <ListaAtenderView 
              orders={orders}
              onDispatchOrder={handleDispatchOrder}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'saldos' && (
            <SaldosDisponiblesView quotas={quotas} orders={orders} />
          )}

          {activeTab === 'historial' && currentUser.role === 'ADMIN' && (
            <AuditLogView 
              logs={logs} 
              snapshots={snapshots} 
              onDeleteSnapshot={handleDeleteSnapshot} 
            />
          )}

          {activeTab === 'usuarios' && currentUser.role === 'ADMIN' && (
            <UserManagementView 
              users={users}
              onAddUser={handleAddUser}
              onDeleteUser={handleDeleteUser}
              onUpdateUserPassword={handleUpdatePassword}
            />
          )}
        </main>

        {/* Minimal Bottom Margin clutter check and logo credit per guidelines */}
        <footer className="py-4 border-t border-slate-100 text-center text-[10px] text-slate-400 font-medium">
          Corporación Primax S.A. Portal de Control Despacho &copy; 2026. Licencia Oficial Comercial.
        </footer>

      </div>
    </div>
  );
}
