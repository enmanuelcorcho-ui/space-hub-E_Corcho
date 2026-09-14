// =================================================================
// Archivo: src/App.tsx
// Árbol de rutas de la SPA: pública (login), protegida (autenticado)
// y protegida con RBAC (exclusiva para Administrador)
// =================================================================
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout/MainLayout.tsx';
import DashboardPage from './pages/DashboardPage/DashboardPage.tsx';
import EquiposPage from './pages/EquiposPage/EquiposPage.tsx';
import NuevoEquipoPage from './pages/NuevoEquipoPage/NuevoEquipoPage.tsx';
import DetalleEquipoPage from './pages/DetalleEquipoPage/DetalleEquipoPage.tsx';
import PrestamosPage from './pages/PrestamosPage/PrestamosPage.tsx';
import TicketeraPage from './pages/TicketeraPage/TicketeraPage.tsx';
import LoginPage from './pages/LoginPage/LoginPage.tsx';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage.tsx';
import ProtectedRoute from './routes/ProtectedRoute.tsx';

export default function App() {
  return (
    <Routes>
      {/* 1. Ruta pública (accesible para cualquiera) */}
      <Route path="/login" element={<LoginPage />} />

      {/* 2. Nivel 1 de protección: requiere cualquier usuario autenticado */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="inventario" element={<EquiposPage />} />
          <Route path="inventario/:placaSena" element={<DetalleEquipoPage />} />
          <Route path="prestamos" element={<PrestamosPage />} />
          <Route path="ticketera" element={<TicketeraPage />} />

          {/* 3. Nivel 2 de protección (RBAC): exclusivo para el rol Administrador */}
          <Route element={<ProtectedRoute requiredRole="Administrador" />}>
            <Route path="inventario/nuevo" element={<NuevoEquipoPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      {/* Ruta comodín fuera del layout: redirige al login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
