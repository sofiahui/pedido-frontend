export interface HourlySales {
  hour: string;
  orders: number;
  amount: number;
}

export interface RecentEvent {
  eventType: string;
  orderId: number;
  status: string;
  occurredAt: string;
  partition: number;
  offset: number;
}

export interface KpiReport {
  generatedAt: string;
  totalOrders: number;
  totalEvents: number;
  totalSales: number;
  salesPerHour: HourlySales[];
  averageLeadTimeMinutes: number | null;
  deliveredOrders: number;
  activeStatuses: Record<string, number>;
  recentEvents: RecentEvent[];
}

export interface AuditRecord {
  eventId: string;
  action: string;
  entityId: number;
  actor: string;
  actorRoles: string;
  source: string;
  occurredAt: string;
  previousStatus: string | null;
  newStatus: string;
  partition: number;
  offset: number;
}

export interface AuditFilters {
  orderId?: string;
  actor?: string;
  action?: string;
  from?: string;
  to?: string;
}
