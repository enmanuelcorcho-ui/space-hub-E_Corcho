// =================================================================
// Archivo: src/services/ticketsService.ts
// Capa de servicio del dominio de Ticketera de fallas
// =================================================================
import { apiFetch } from './api.ts';
import type { Ticket } from '../types/index.ts';

export const ticketsService = {
  // GET /api/v1/tickets
  getAll: async (): Promise<Ticket[]> => {
    return apiFetch<Ticket[]>('/tickets');
  },

  // POST /api/v1/tickets
  create: async (data: { placa: string; prioridad: string; descripcion: string }): Promise<Ticket> => {
    return apiFetch<Ticket>('/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // PUT /api/v1/tickets/:id/resolver
  resolver: async (id: number): Promise<Ticket> => {
    return apiFetch<Ticket>(`/tickets/${id}/resolver`, {
      method: 'PUT',
    });
  },
};

export default ticketsService;
