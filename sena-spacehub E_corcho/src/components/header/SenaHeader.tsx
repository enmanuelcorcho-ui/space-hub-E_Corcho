import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authcontext'
import './SenaHeader.css'

export default function SenaHeader() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const linkClase = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'nav-link active' : 'nav-link'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sena-header">
      <div className="header-top">
        <div className="header-brand">
          <span className="logo-badge">SENA SpaceHub</span>
          <p className="header-sub">Centro de Gestión de Mercados, Logística y TI</p>
        </div>

        <nav className="header-nav">
          <NavLink to="/dashboard" className={linkClase}>📊 Dashboard</NavLink>
          <NavLink to="/inventario" className={linkClase}>💻 Inventario</NavLink>
          <NavLink to="/prestamos" className={linkClase}>📋 Préstamos</NavLink>
          <NavLink to="/ticketera" className={linkClase}>🛠️ Ticketera</NavLink>
          {user?.rol === 'Administrador' && (
            <NavLink to="/estados" className={linkClase}>⚙️ Modales</NavLink>
          )}
        </nav>
      </div>

      <div className="header-actions">
        {isAuthenticated ? (
          <>
            <NavLink to="/perfil" className="btn-login" style={{ textDecoration: 'none' }}>
              👤 {user?.nombre} · {user?.rol}
            </NavLink>
            <button className="btn-register" type="button" onClick={handleLogout}>
              🚪 Salir
            </button>
          </>
        ) : (
          <>
            <button className="btn-login" type="button" onClick={() => navigate('/login')}>
              🔑 Iniciar Sesión
            </button>
            <button className="btn-register" type="button" onClick={() => navigate('/login')}>
              📝 Registrarse
            </button>
          </>
        )}
      </div>

      {!isAuthenticated && (
        <div className="header-aviso">
          ⚠ No has iniciado sesión. Para solicitar préstamos de equipos, inicia sesión como Aprendiz u Operario.
          <button className="btn-aviso" type="button" onClick={() => navigate('/login')}>
            Iniciar Sesión Ahora
          </button>
        </div>
      )}
    </header>
  )
}