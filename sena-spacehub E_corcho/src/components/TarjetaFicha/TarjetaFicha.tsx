import type { ReactNode } from 'react'
import './TarjetaFicha.css'

interface TarjetaFichaProps {
  etiqueta?: string
  hora?: string
  titulo: string
  subtitulo?: string
  pillTexto?: string
  pillTipo?: 'alta' | 'media' | 'baja' | 'operativo' | 'mantenimiento'
  accion?: ReactNode
}

const PILL_ESTILOS: Record<string, string> = {
  alta: 'pill-tarjeta pill-alta',
  media: 'pill-tarjeta pill-media',
  baja: 'pill-tarjeta pill-baja',
  operativo: 'pill-tarjeta pill-operativo',
  mantenimiento: 'pill-tarjeta pill-mantenimiento',
}

export default function TarjetaFicha({
  etiqueta,
  hora,
  titulo,
  subtitulo,
  pillTexto,
  pillTipo,
  accion,
}: TarjetaFichaProps) {
  return (
    <div className="tarjeta-ficha">
      <div className="tarjeta-ficha-top">
        {etiqueta && <span className="tarjeta-ficha-etiqueta">{etiqueta}</span>}
        {hora && <span className="tarjeta-ficha-hora">{hora}</span>}
        {pillTexto && pillTipo && (
          <span className={PILL_ESTILOS[pillTipo]}>{pillTexto}</span>
        )}
      </div>
      <strong className="tarjeta-ficha-titulo">{titulo}</strong>
      {subtitulo && <span className="tarjeta-ficha-subtitulo">{subtitulo}</span>}
      {accion && <div className="tarjeta-ficha-accion">{accion}</div>}
    </div>
  )
}
