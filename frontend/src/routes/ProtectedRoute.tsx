// =================================================================
// Archivo: src/routes/ProtectedRoute.tsx
// Guardián de rutas con validación de sesión y control de roles (RBAC)
// =================================================================
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import type { RolUsuario } from '../types/index.ts';

interface ProtectedRouteProps {
  requiredRole?: RolUsuario;
}

export default function ProtectedRoute({ requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth();

  // 1. Si no hay token JWT en sessionStorage -> redirigir a Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si la ruta exige un rol y el usuario no lo cumple -> error 403
  if (requiredRole && user?.role !== requiredRole) {
    return (
      <div className="m-6 rounded-2xl border border-rose-500/50 bg-rose-950/40 p-8 text-center font-mono">
        <h2 className="text-xl font-bold text-rose-300">HTTP 403 - Acceso Denegado</h2>
        <p className="mt-2 font-sans text-sm text-slate-300">
          Tu rol actual es <strong>{user?.role}</strong>. Requieres permisos de{' '}
          <strong>{requiredRole}</strong> para esta sección.
        </p>
      </div>
    );
  }

  return <Outlet />;
}
