import '../../Layouts/MainLayout/MainLayout.css'
import '../../components/ModalNovedad/ModalNovedad.css'
import './ModalesEstadosPage.css'

export default function ModalesEstadosPage() {
  return (
    <div>
      <div className="encabezado-seccion">
        <div>
          <h2>Modales y Estados</h2>
          <p>Referencia visual de botones, modales y formularios del sistema</p>
        </div>
      </div>

      <div className="panel modales-botones">
        <button className="btn-login">🔑 Iniciar Sesión</button>
        <button className="btn-register">📝 Registrarse</button>
        <button className="btn btn-green">⇓ Solicitar Préstamo de Equipo</button>
        <button className="btn btn-outline">✓ Registrar Devolución</button>
        <button className="btn btn-green">Confirmar Solicitud de Préstamo</button>
        <button className="btn-aviso-suelto">🛠 Reportar Incidencia</button>
        <button className="btn-generar-ticket">Generar Ticket</button>
      </div>

      <div className="grid-tarjetas" style={{ marginTop: 18 }}>
        <div className="modal-caja modal-estatico">
          <div className="modal-header">
            <h3>🔒 Iniciar Sesión Rápida (Probar Roles)</h3>
            <span className="modal-cerrar">×</span>
          </div>
          <div className="modal-body">
            <p className="aviso-modal">Selecciona un usuario de prueba para cambiar de contexto inmediatamente</p>

            <div className="modal-opcion-rapida">
              <div className="info">
                <strong>Ana María Fajardo</strong>
                <span>Rol: Aprendiz ADSO · Ficha 2879451</span>
              </div>
              <span className="pill pill-aprendiz">Aprendiz</span>
            </div>

            <div className="modal-opcion-rapida">
              <div className="info">
                <strong>Ing. Roberto Gómez (Operario/Admin)</strong>
                <span>Rol: Administrador · Gestión Total</span>
              </div>
              <span className="pill pill-admin">Admin</span>
            </div>

            <div className="modal-divisor">o ingresa manualmente</div>

            <div className="campo-grupo">
              <label>Correo Institucional (@sena.edu.co):</label>
              <input readOnly value="ana.fajardo@sena.edu.co" />
            </div>
            <div className="campo-grupo">
              <label>Contraseña:</label>
              <input readOnly type="password" value="123456" />
            </div>

            <div className="modal-acciones">
              <button className="btn btn-outline">Cancelar</button>
              <button className="btn btn-green">Autenticar (JWT)</button>
            </div>
          </div>
        </div>

        <div className="modal-caja modal-estatico">
          <div className="modal-header">
            <h3>📄 Registro de Usuario (interface `RegistroData`)</h3>
            <span className="modal-cerrar">×</span>
          </div>
          <div className="modal-body">
            <div className="campo-grupo">
              <label>Nombre Completo:</label>
              <input readOnly placeholder="ej. Carlos Eduardo Mendoza" />
            </div>
            <div className="campo-grupo">
              <label>Correo Institucional:</label>
              <input readOnly placeholder="ej. carlos.mendoza@sena.edu.co" />
            </div>
            <div className="campo-fila">
              <div className="campo-grupo">
                <label>Ficha SENA:</label>
                <input readOnly value="2879451" />
              </div>
              <div className="campo-grupo">
                <label>Rol Solicitado:</label>
                <select defaultValue="Aprendiz">
                  <option>Aprendiz</option>
                </select>
              </div>
            </div>
            <div className="campo-grupo">
              <label>Contraseña Segura:</label>
              <input readOnly type="password" value="123456" />
            </div>

            <div className="modal-acciones">
              <button className="btn btn-outline">Cancelar</button>
              <button className="btn-crear-cuenta">Crear Cuenta</button>
            </div>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-titulo">
          <strong>Sesión iniciada (Admin)</strong>
        </div>
        <div className="franja-sesion">
          <span className="franja-usuario">● Ing. Roberto Gómez <span className="pill pill-admin">Administrador</span> <span className="salir">Salir</span></span>
        </div>
        <p className="aviso-modal" style={{ marginTop: 10 }}>
          🛡 Modo Administrador / Operario de Cómputo activo. Tiene permisos para agregar equipos al inventario y asignar préstamos a cualquier aprendiz.
          <span className="cambiar-link"> ⇄ Cambiar a Aprendiz</span>
        </p>
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-titulo">
          <strong>Sesión iniciada (Aprendiz)</strong>
        </div>
        <div className="franja-sesion">
          <span className="franja-usuario">● Ana María Fajardo <span className="pill pill-aprendiz">Aprendiz</span> <span className="salir">Salir</span></span>
        </div>
        <p className="aviso-modal aviso-modal-verde" style={{ marginTop: 10 }}>
          👤 Modo Aprendiz ADSO activo (Ficha: 2879451). Las solicitudes de préstamo autocompletan tus datos personales.
          <span className="cambiar-link"> ⇄ Cambiar a Operador/Admin</span>
        </p>
      </div>
    </div>
  )
}
