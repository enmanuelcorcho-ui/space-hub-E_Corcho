import type { ReactNode, MouseEvent } from 'react'
import './ModalNovedad.css'

interface ModalNovedadProps {
  titulo: string
  icono?: string
  abierto: boolean
  onCerrar: () => void
  children: ReactNode
  ancho?: string
}

export default function ModalNovedad({ titulo, icono, abierto, onCerrar, children, ancho }: ModalNovedadProps) {
  if (!abierto) return null

  const detenerPropagacion = (e: MouseEvent<HTMLDivElement>) => e.stopPropagation()

  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div
        className="modal-caja"
        style={ancho ? { maxWidth: ancho } : undefined}
        onClick={detenerPropagacion}
      >
        <div className="modal-header">
          <h3>{icono ? `${icono} ` : ''}{titulo}</h3>
          <button className="modal-cerrar" onClick={onCerrar}>×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
