// =================================================================
// Archivo: src/services/prestamosService.ts
// Capa de servicio del dominio de Préstamos de equipos
// =================================================================
import { apiFetch } from './api.ts';
import type { Prestamo } from '../types/index.ts';

export const prestamosService = {
  // GET /api/v1/prestamos
  getAll: async (): Promise<Prestamo[]> => {
    return apiFetch<Prestamo[]>('/prestamos');
  },

  // POST /api/v1/prestamos
  create: async (data: { ficha: string; aprendiz: string; equipoPlaca: string }): Promise<Prestamo> => {
    return apiFetch<Prestamo>('/prestamos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // PUT /api/v1/prestamos/:id/devolucion
  registrarDevolucion: async (id: number): Promise<Prestamo> => {
    return apiFetch<Prestamo>(`/prestamos/${id}/devolucion`, {
      method: 'PUT',
    });
  },
};

export default prestamosService;
