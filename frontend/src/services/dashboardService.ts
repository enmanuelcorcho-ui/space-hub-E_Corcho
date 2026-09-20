// =================================================================
// Archivo: src/services/dashboardService.ts
// Capa de servicio del panel analítico gerencial
// =================================================================
import { apiFetch } from './api.ts';
import type { DashboardStats } from '../types/index.ts';

export const dashboardService = {
  // GET /api/v1/dashboard/stats
  getStats: async (): Promise<DashboardStats> => {
    return apiFetch<DashboardStats>('/dashboard/stats');
  },
};

export default dashboardService;
