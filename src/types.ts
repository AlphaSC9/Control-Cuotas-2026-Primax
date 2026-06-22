/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'ADMIN' | 'VENDEDOR' | 'TERMINAL';

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: Role;
  avatarUrl?: string;
  email: string;
}

export type FuelType = 'DIESEL' | 'REGULAR' | 'PREMIUM';

export interface FuelQuota {
  id: FuelType;
  name: string;
  totalQuota: number; // Galones
  groupLimits: {
    energigas: number;
    petrosur: number;
    mcp: number;
    consorcio: number;
    norte: number;
    sur: number;
  };
}

export interface ZoneAllocation {
  id: string;
  managerName: string;
  initials: string;
  sharePercentage: number;
  diesel: number;
  regular: number;
  premium: number;
}

export type OrderStatus = 'Facturado' | 'Pendiente' | 'Por Confirmar' | 'Atendido';

export interface Order {
  id: string;
  fecha: string;
  planta: string;
  clientName: string;
  zoneManager: string;
  dieselQuantity: number;
  regularQuantity: number;
  premiumQuantity: number;
  status: OrderStatus;
  vendedorId?: string;
  atendidoPor?: string;
  fechaAtencion?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface DistributionSnapshot {
  id: string;
  timestamp: string;
  user: string;
  plant: string;
  datePeriod: string;
  quotas: FuelQuota[];
  zones: ZoneAllocation[];
}

