import TarjetaFicha from '../../components/TarjetaFicha/TarjetaFicha.tsx'
import '../../Layouts/MainLayout/MainLayout.css'

const PRESTAMOS = [
  { ficha: '2879451', aprendiz: 'Ana María Fajardo', equipo: 'SENA-1001', hora: '08:00 AM' },
  { ficha: '2879451', aprendiz: 'Carlos Mendoza', equipo: 'SENA-1003', hora: '09:30 AM' },
  { ficha: '2879432', aprendiz: 'Jennifer Andrea', equipo: 'SENA-1004', hora: '10:15 AM' },
]

export default function PrestamosPage() {
  return (
    <div>
      <div className="encabezado-seccion">
        <div>
          <h2>Gestión de Solicitudes de Préstamo</h2>
          <p>Control de entregas y devoluciones para aprendices e instructores</p>
        </div>
        <button className="btn btn-green">⇓ Solicitar Préstamo de Equipo</button>
      </div>

      <div className="grid-tarjetas">
        {PRESTAMOS.map((p, idx) => (
          <TarjetaFicha
            key={`${p.ficha}-${idx}`}
            etiqueta={`Ficha #${p.ficha}`}
            hora={p.hora}
            titulo={p.aprendiz}
            subtitulo={`Equipo: ${p.equipo}`}
            accion={
              <button className="btn btn-outline" style={{ width: '100%' }}>✓ Registrar Devolución</button>
            }
          />
        ))}
      </div>
    </div>
  )
}
