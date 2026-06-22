/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, FuelQuota, ZoneAllocation, Order, AuditLog } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: '1',
    username: 'admin',
    name: 'Alpha Serrano',
    role: 'ADMIN',
    email: 'alpha.serrano@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: '2',
    username: 'carlosb',
    name: 'Carlos Balta',
    role: 'VENDEDOR',
    email: 'carlos.balta@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: '3',
    username: 'jorgel',
    name: 'Jorge Lizárraga',
    role: 'VENDEDOR',
    email: 'jorge.lizarraga@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: '4',
    username: 'juancr',
    name: 'Juan Carlos Rodríguez',
    role: 'VENDEDOR',
    email: 'juancarlos.rodriguez@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: '5',
    username: 'lizzyv',
    name: 'Lizzy Villalón',
    role: 'VENDEDOR',
    email: 'lizzy.villalon@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: '6',
    username: 'fredyl',
    name: 'Fredy Linares',
    role: 'VENDEDOR',
    email: 'fredy.linares@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: '7',
    username: 'nathalieh',
    name: 'Nathalie Herrera',
    role: 'VENDEDOR',
    email: 'nathalie.herrera@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: '8',
    username: 'seidac',
    name: 'Seida Cotrina',
    role: 'VENDEDOR',
    email: 'seida.cotrina@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
  },
  {
    id: '9',
    username: 'terminal',
    name: 'Operador Terminal Callao',
    role: 'TERMINAL',
    email: 'terminal.callao@primax.com.pe',
    avatarUrl: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&q=80&w=150'
  }
];

export const INITIAL_QUOTAS: FuelQuota[] = [
  {
    id: 'DIESEL',
    name: 'DIESEL B5 S50',
    totalQuota: 150000,
    groupLimits: {
      energigas: 30000,
      petrosur: 25000,
      mcp: 15000,
      consorcio: 10000,
      norte: 20000,
      sur: 20000
    }
  },
  {
    id: 'REGULAR',
    name: 'GASOLINERA REGULAR 90',
    totalQuota: 80000,
    groupLimits: {
      energigas: 10000,
      petrosur: 15000,
      mcp: 5000,
      consorcio: 5000,
      norte: 10000,
      sur: 10000
    }
  },
  {
    id: 'PREMIUM',
    name: 'GASOLINERA PREMIUM 95/97',
    totalQuota: 50000,
    groupLimits: {
      energigas: 5000,
      petrosur: 8000,
      mcp: 2000,
      consorcio: 3000,
      norte: 5000,
      sur: 7000
    }
  }
];

export const INITIAL_ZONE_ALLOCATION: ZoneAllocation[] = [
  {
    id: 'z1',
    managerName: 'Carlos Balta',
    initials: 'CB',
    sharePercentage: 15.0,
    diesel: 4500,
    regular: 3500,
    premium: 3000
  },
  {
    id: 'z2',
    managerName: 'Jorge Lizárraga',
    initials: 'JL',
    sharePercentage: 20.0,
    diesel: 6000,
    regular: 5000,
    premium: 4000
  },
  {
    id: 'z3',
    managerName: 'Juan Carlos Rodríguez',
    initials: 'JR',
    sharePercentage: 15.0,
    diesel: 4500,
    regular: 3500,
    premium: 3000
  },
  {
    id: 'z4',
    managerName: 'Lizzy Villalón',
    initials: 'LV',
    sharePercentage: 15.0,
    diesel: 4500,
    regular: 4000,
    premium: 3000
  },
  {
    id: 'z5',
    managerName: 'Fredy Linares',
    initials: 'FL',
    sharePercentage: 12.0,
    diesel: 3500,
    regular: 3000,
    premium: 2500
  },
  {
    id: 'z6',
    managerName: 'Nathalie Herrera',
    initials: 'NH',
    sharePercentage: 13.0,
    diesel: 4000,
    regular: 3500,
    premium: 2500
  },
  {
    id: 'z7',
    managerName: 'Seida Cotrina',
    initials: 'SC',
    sharePercentage: 10.0,
    diesel: 3000,
    regular: 2500,
    premium: 2000
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-1001',
    fecha: '2026-06-10',
    planta: 'Callao',
    clientName: 'Transportes Gómez S.A.',
    zoneManager: 'Carlos Balta',
    dieselQuantity: 15000,
    regularQuantity: 5000,
    premiumQuantity: 0,
    status: 'Facturado',
    vendedorId: '2'
  },
  {
    id: 'ORD-1002',
    fecha: '2026-06-11',
    planta: 'Conchán',
    clientName: 'Servicentro Ruta 27',
    zoneManager: 'Lizzy Villalón',
    dieselQuantity: 8000,
    regularQuantity: 12000,
    premiumQuantity: 4000,
    status: 'Pendiente',
    vendedorId: '5'
  },
  {
    id: 'ORD-1003',
    fecha: '2026-06-11',
    planta: 'Callao',
    clientName: 'Agropecuaria El Valle',
    zoneManager: 'Juan Carlos Rodríguez',
    dieselQuantity: 25000,
    regularQuantity: 0,
    premiumQuantity: 0,
    status: 'Por Confirmar',
    vendedorId: '4'
  },
  {
    id: 'ORD-1004',
    fecha: '2026-06-09',
    planta: 'Chimbote',
    clientName: 'Pesquera del Norte',
    zoneManager: 'Jorge Lizárraga',
    dieselQuantity: 20000,
    regularQuantity: 4000,
    premiumQuantity: 3000,
    status: 'Atendido',
    vendedorId: '3',
    atendidoPor: 'Operador Terminal Callao',
    fechaAtencion: '2026-06-10 16:30'
  }
];

export const INITIAL_AUDITS: AuditLog[] = [
  {
    id: 'LOG-001',
    timestamp: '2026-06-11 08:30',
    user: 'Alpha Serrano',
    action: 'Inicialización de Cuotas',
    details: 'Se configuraron las cuotas base de combustible para el cargamento de Junio 2026.'
  },
  {
    id: 'LOG-002',
    timestamp: '2026-06-11 09:15',
    user: 'Lizzy Villalón',
    action: 'Creación de Pedido',
    details: 'Se ingresaron los datos del cliente Servicentro Ruta 27 por 24,000 galones totales.'
  }
];
