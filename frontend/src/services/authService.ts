// =================================================================
// Archivo: src/services/authService.ts
// Capa de servicio del dominio de autenticación (login / logout)
// =================================================================
import { apiFetch } from './api.ts';
import type { LoginResponse, RolUsuario } from '../types/index.ts';

interface RegisterPayload {
  nombreCompleto: string;
  email: string;
  password: string;
  ficha?: string;
  role: RolUsuario;
}

interface RegisterResponse {
  statusCode: number;
  message: string;
  user: {
    id: number;
    nombreCompleto: string;
    email: string;
    role: RolUsuario;
    ficha: string | null;
  };
}

export const authService = {
  // POST /api/v1/auth/login
  login: async (email: string, password: string): Promise<LoginResponse> => {
    return apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  // POST /api/v1/auth/register
  register: async (data: RegisterPayload): Promise<RegisterResponse> => {
    return apiFetch<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // POST /api/v1/auth/logout
  logout: async (): Promise<{ statusCode: number; message: string }> => {
    return apiFetch<{ statusCode: number; message: string }>('/auth/logout', {
      method: 'POST',
    });
  },
};

export default authService;
