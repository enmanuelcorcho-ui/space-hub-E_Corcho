export type RolUsuario = 'Aprendiz' | 'Administrador'

export interface Usuario {
  nombre: string
  rol: RolUsuario
  ficha: string | null
  email: string
}

export interface Equipo {
  placa: string
  modelo: string
  especificacion: string
  estado: 'Operativo' | 'En Mantenimiento'
}

export interface Prestamo {
  ficha: string
  aprendiz: string
  equipo: string
  hora: string
}

export interface Ticket {
  placa: string
  prioridad: 'Alta' | 'Media' | 'Baja'
  descripcion: string
}
