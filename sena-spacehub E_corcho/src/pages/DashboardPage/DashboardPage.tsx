import '../../Layouts/MainLayout/MainLayout.css'
import './DashboardPage.css'

const LABORATORIOS = [
  { nombre: 'Ambiente 301 - Desarrollo Web (ADSO)', porcentaje: 90, color: 'var(--green)' },
  { nombre: 'Ambiente 302 - Redes y Bases de Datos', porcentaje: 75, color: 'var(--blue)' },
  { nombre: 'Ambiente 303 - Mantenimiento Hardware', porcentaje: 40, color: 'var(--amber)' },
]

export default function DashboardPage() {
  return (
    <div>
      <div className="encabezado-seccion">
        <div>
          <h2>Panel Principal de Ambientes y Tecnología</h2>
          <p>Indicadores en tiempo real de laboratorios de cómputo</p>
        </div>
        <span className="estado-sistema">● Estado del Sistema: Óptimo</span>
      </div>

      <div className="grid-tarjetas">
        <div className="stat-card">
          <span className="stat-label">Total Equipos Cómputo</span>
          <strong className="stat-valor">5</strong>
          <span className="stat-detalle">▸ 10 Operativos / 2 Mantenimiento</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Préstamos Activos</span>
          <strong className="stat-valor" style={{ color: 'var(--blue)' }}>3</strong>
          <span className="stat-detalle">En uso por aprendices ADSO</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Ocupación Ambientes</span>
          <strong className="stat-valor" style={{ color: 'var(--blue)' }}>85%</strong>
          <span className="stat-detalle">Laboratorios 301 y 302 activos</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Incidencias de Hardware</span>
          <strong className="stat-valor" style={{ color: 'var(--amber)' }}>0</strong>
          <span className="stat-detalle">1 Prioridad Alta / 1 Media</span>
        </div>
      </div>

      <div className="grid-tarjetas" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
        <div className="panel">
          <div className="panel-titulo">
            <strong>▤ Tasa de Ocupación por Laboratorio</strong>
            <span className="tag">EN TIEMPO REAL</span>
          </div>
          {LABORATORIOS.map((lab) => (
            <div className="fila-lab" key={lab.nombre}>
              <div className="fila-lab-top">
                <span>{lab.nombre}</span>
                <span>{lab.porcentaje}%</span>
              </div>
              <div className="barra-progreso">
                <div
                  className="barra-progreso-fill"
                  style={{ width: `${lab.porcentaje}%`, background: lab.color }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-titulo">
            <strong>▥ Distribución de Estado e Historial</strong>
            <span className="tag">SEMANA ACTUAL</span>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <span>12</span>
              <small>EQUIPOS</small>
            </div>
            <div className="donut-leyenda">
              <span><i style={{ background: 'var(--green)' }} /> Operativos (10)</span>
              <span><i style={{ background: 'var(--amber)' }} /> Mantenimiento (2)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
