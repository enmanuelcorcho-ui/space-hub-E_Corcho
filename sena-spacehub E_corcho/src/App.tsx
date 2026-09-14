import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/authcontext'
import { ProtectedRoute } from './routes/ProtectedRoute'
import MainLayout from './Layouts/MainLayout/MainLayout'
import LoginPage from './pages/LoginPage/LoginPage'
import DashboardPage from './pages/DashboardPage/DashboardPage'
import InventarioPage from './pages/InventarioPage/InventarioPage'
import PrestamosPage from './pages/PrestamoaPage/PrestamosPage'
import TicketeraPage from './pages/TicketeraPage/TicketeraPage'
import ModalesEstadosPage from './pages/ModalesEstadosPage/ModalesEstadosPage'
import PerfilPage from './pages/PerfilPage/PerfilPage'

export default function App() {
  return (
    <AuthProvider>
      <MainLayout>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<LoginPage />} />

          {/* Redirección de la raíz */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Rutas protegidas */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventario"
            element={
              <ProtectedRoute>
                <InventarioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/prestamos"
            element={
              <ProtectedRoute>
                <PrestamosPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ticketera"
            element={
              <ProtectedRoute>
                <TicketeraPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/estados"
            element={
              <ProtectedRoute>
                <ModalesEstadosPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute rolPermitido="Administrador">
                <PerfilPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </MainLayout>
    </AuthProvider>
  )
}