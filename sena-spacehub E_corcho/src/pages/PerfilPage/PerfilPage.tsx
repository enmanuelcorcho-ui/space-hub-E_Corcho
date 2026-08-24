import '../../Layouts/MainLayout/MainLayout.css'
import '../../components/ModalNovedad/ModalNovedad.css'
import './PerfilPage.css'

export default function PerfilPage() {
  return (
    <div>
      <div className="encabezado-seccion">
        <div>
          <h2>Perfil de Usuario</h2>
          <p>Información de la cuenta y preferencias de rol</p>
        </div>
      </div>

      <div className="panel perfil-card">
        <div className="perfil-avatar">A</div>
        <div>
          <strong className="perfil-nombre">Ana María Fajardo</strong>
          <span className="pill pill-aprendiz">Aprendiz</span>
          <div className="perfil-datos">
            <span>Correo: ana.fajardo@sena.edu.co</span>
            <span>Ficha SENA: 2879451</span>
          </div>
          <button className="btn btn-outline" style={{ marginTop: 12 }}>⇄ Cambiar a Operario/Admin</button>
        </div>
      </div>
    </div>
  )
}
