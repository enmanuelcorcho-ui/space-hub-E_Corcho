// =================================================================
// Archivo: src/types/index.ts
// Tipos de dominio compartidos por servicios, contexto y páginas
// =================================================================

export type RolUsuario = 'Administrador' | 'Aprendiz' | 'Instructor';

export interface Usuario {
  id: number;
  nombreCompleto: string;
  email: string;
  role: RolUsuario;
  ficha: string | null;
}

export type EstadoEquipo = 'Operativo' | 'En Mantenimiento';

export interface Equipo {
  id: number;
  placaSena: string;
  marcaModelo: string;
  ram: string;
  ambiente: string;
  estado: EstadoEquipo;
}

export type EstadoPrestamo = 'Activo' | 'Devuelto';

export interface Prestamo {
  id: number;
  ficha: string;
  aprendiz: string;
  equipoPlaca: string;
  hora: string;
  estado: EstadoPrestamo;
}

export type PrioridadTicket = 'Alta' | 'Media' | 'Baja';
export type EstadoTicket = 'Abierto' | 'Resuelto';

export interface Ticket {
  id: number;
  placa: string;
  prioridad: PrioridadTicket;
  descripcion: string;
  estado: EstadoTicket;
}

export interface LaboratorioOcupacion {
  nombre: string;
  porcentaje: number;
  activo: boolean;
  totalEquipos: number;
}

export interface DashboardStats {
  totalEquipos: number;
  equiposOperativos: number;
  equiposMantenimiento: number;
  prestamosActivos: number;
  prestamosDevueltos: number;
  tasaOcupacionGlobal: string;
  incidencias: {
    total: number;
    alta: number;
    media: number;
    baja: number;
    resueltos: number;
  };
  laboratoriosOcupacion: LaboratorioOcupacion[];
}

export interface LoginResponse {
  statusCode: number;
  message: string;
  accessToken: string;
  user: Usuario;
}

export interface ApiErrorPayload {
  statusCode: number;
  error: string;
  message: string;
}
