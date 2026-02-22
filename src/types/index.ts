export type Role = 'ADMIN' | 'MANAGER' | 'VIEWER';

export interface JWTPayload {
  id: string;
  email: string;
  role: Role;
  name: string;
  iat?: number;
  exp?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  avatar?: string | null;
  createdAt: string;
}

export interface RevenueRecord {
  id: string;
  amount: number;
  date: string;
  source: string;
  plan?: string | null;
  createdAt: string;
}

export interface MetricRecord {
  id: string;
  activeUsers: number;
  newUsers: number;
  churnedUsers: number;
  churnRate: number;
  conversionRate: number;
  mrr: number;
  arr: number;
  trialUsers: number;
  paidUsers: number;
  date: string;
}

export interface DashboardMetrics {
  totalRevenue: number;
  mrr: number;
  activeUsers: number;
  churnRate: number;
  conversionRate: number;
  revenueGrowth: number;
  userGrowth: number;
}

export interface ChartDataPoint {
  date: string;
  label: string;
  [key: string]: string | number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface DateRange {
  from: string;
  to: string;
}

export interface FunnelData {
  stage: string;
  value: number;
  fill: string;
}
