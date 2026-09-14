import '../../Layouts/MainLayout/MainLayout.css'
import './TicketeraPage.css'

const TICKETS = [
  { placa: 'SENA-1002', prioridad: 'Alta', descripcion: 'Falla en el teclado y puerto HDMI intermitente' },
  { placa: 'SENA-1005', prioridad: 'Media', descripcion: 'Batería no retiene carga más de 30 minutos' },
]

export default function TicketeraPage() {
  return (
    <div>
      <div className="encabezado-seccion">
        <div>
          <h2>Mesa de Ayuda y Ticketera de Fallas</h2>
          <p>Reportes de fallas técnicas e incidencias de hardware</p>
        </div>
        <button className="btn btn-amber">⚡ Reportar Incidencia</button>
      </div>

      <div className="lista-tickets">
        {TICKETS.map((t, idx) => (
          <div className="ticket-fila" key={`${t.placa}-${idx}`}>
            <div>
              <span className="ticket-placa">{t.placa}</span>
              <span className={`pill-prioridad pill-${t.prioridad.toLowerCase()}`}>Prioridad {t.prioridad}</span>
              <p>{t.descripcion}</p>
            </div>
            <button className="btn btn-green">Resolver Ticket</button>
          </div>
        ))}
      </div>
    </div>
  )
}
