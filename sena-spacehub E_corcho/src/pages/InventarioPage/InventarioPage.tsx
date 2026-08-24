import '../../Layouts/MainLayout/MainLayout.css'
import './InventarioPage.css'

const EQUIPOS = [
  { placa: 'SENA-1001', modelo: 'Lenovo ThinkPad L14 G3', especificacion: '16GB DDR4', estado: 'Operativo' },
  { placa: 'SENA-1002', modelo: 'HP ProBook 440 G8', especificacion: '16GB DDR4', estado: 'En Mantenimiento' },
  { placa: 'SENA-1003', modelo: 'Dell Latitude 3420', especificacion: '32GB DDR5', estado: 'Operativo' },
  { placa: 'SENA-1004', modelo: 'Lenovo ThinkPad L14 G3', especificacion: '16GB DDR4', estado: 'Operativo' },
  { placa: 'SENA-1005', modelo: 'ASUS ExpertBook P2', especificacion: '8GB DDR4', estado: 'Operativo' },
]

export default function InventarioPage() {
  return (
    <div>
      <div className="encabezado-seccion">
        <div>
          <h2>Inventario de Equipos de Cómputo</h2>
          <p>Control individualizado por Placa SENA e interface `EquipoData`</p>
        </div>
        <button className="btn btn-green">+ Registrar Nuevo Equipo</button>
      </div>

      <div className="form-inventario">
        <span className="form-inventario-label">FORMULARIO: NUEVO EQUIPO (interface `EquipoData`)</span>
        <div className="form-inventario-fila">
          <input placeholder="Placa SENA (ej. SENA-8942)" readOnly />
          <input placeholder="Marca / Modelo (ej. Lenovo ThinkPad L14)" readOnly />
          <select defaultValue="16GB RAM DDR4">
            <option>16GB RAM DDR4</option>
            <option>32GB RAM DDR5</option>
            <option>8GB RAM DDR4</option>
          </select>
        </div>
        <div className="form-inventario-acciones">
          <button className="btn btn-outline">Cancelar</button>
          <button className="btn btn-green">Guardar en Inventario</button>
        </div>
      </div>

      <div className="lista-inventario">
        <div className="lista-inventario-header">
          <span>Placa SENA</span>
          <span>Equipo / Modelo</span>
          <span>Especificación</span>
          <span>Estado</span>
          <span>Acciones</span>
        </div>
        {EQUIPOS.map((eq) => (
          <div className="lista-inventario-fila" key={eq.placa}>
            <span className="placa">{eq.placa}</span>
            <span>{eq.modelo}</span>
            <span>{eq.especificacion}</span>
            <span>
              <span className={`pill-estado ${eq.estado === 'Operativo' ? 'pill-op' : 'pill-mant'}`}>
                {eq.estado}
              </span>
            </span>
            <span className="acciones">Solo Operarios</span>
          </div>
        ))}
      </div>
    </div>
  )
}
