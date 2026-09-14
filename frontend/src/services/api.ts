// =================================================================
// Archivo: src/services/api.ts
// Helper central de peticiones HTTP, consumiendo VITE_API_URL del .env
// Usa sessionStorage por buenas prácticas de seguridad en laboratorios SENA
// =================================================================
import type { ApiErrorPayload } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // BUENA PRÁCTICA: usar sessionStorage para aislar el token a la pestaña actual
  const token = sessionStorage.getItem('token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  // Adjuntar token JWT en cabecera Bearer si existe en sessionStorage
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'No se pudo conectar con la API. Verifica que el backend esté corriendo en ' + API_BASE_URL,
    );
  }

  // Algunas respuestas (204 No Content) no traen cuerpo JSON
  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const errorPayload = data as ApiErrorPayload | null;
    throw new Error(errorPayload?.message || `Error HTTP ${response.status}`);
  }

  return data as T;
}
