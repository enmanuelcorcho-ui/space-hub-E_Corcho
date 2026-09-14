// =================================================================
// Archivo: src/layouts/MainLayout/MainLayout.tsx
// Layout shell integrado con NavBar, información de usuario, logout
// y el banner de "Modo activo" con cambio rápido de rol (login real)
// =================================================================
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import NavBar from '../../components/NavBar/NavBar.tsx';
import { useAuth } from '../../context/AuthContext.tsx';

export default function MainLayout() {
  const { user, logout, quickSwitchRole } = useAuth();
  const navigate = useNavigate();
  const [cambiando, setCambiando] = useState(false);

  const handleLogout = () => {
    // 1. Limpia sessionStorage y estado global
    logout();
    // 2. Redirige al login
    navigate('/login');
  };

  const handleCambiarRol = async () => {
    setCambiando(true);
    try {
      // Hace un login real contra la API con el usuario demo del otro rol
      await quickSwitchRole();
      navigate('/dashboard');
    } catch {
      alert('No se pudo cambiar de rol automáticamente.');
    } finally {
      setCambiando(false);
    }
  };

  const esAprendiz = user?.role === 'Aprendiz';
  const esAdmin = user?.role === 'Administrador';

  return (
    <div className="flex min-h-screen flex-col bg-slate-900 text-slate-100">
      {/* 1. Componente NavBar aislado */}
      <NavBar />

      {/* 2. Barra de sesión e información del usuario autenticado */}
      <div className="flex items-center justify-between border-b border-slate-700/60 bg-slate-800/80 px-6 py-2.5 font-mono text-xs shadow-inner">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-sena-green" />
          <strong className="text-white">{user?.nombreCompleto || 'Usuario Autenticado'}</strong>
          <span className="rounded border border-sena-green/30 bg-sena-green/20 px-2 py-0.5 text-[10px] font-bold text-sena-green">
            {user?.role || 'Rol'}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="text-xs font-bold text-rose-400 underline decoration-2 underline-offset-2 transition hover:text-rose-300"
        >
          Salir
        </button>
      </div>

      {/* 3. Banner de "Modo activo" (mensaje según el rol) + switch rápido */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 bg-slate-900/60 px-6 py-2 font-mono text-[11px] text-slate-300">
        <span>
          {esAprendiz && (
            <>
              🎓 Modo <strong className="text-white">Aprendiz ADSO</strong> activo
              {user?.ficha ? ` (Ficha: ${user.ficha})` : ''}. Las solicitudes de préstamo autocompletan tus datos
              personales.
            </>
          )}
          {esAdmin && (
            <>
              🛠 Modo <strong className="text-white">Administrador / Operario de Cómputo</strong> activo. Tienes
              permisos para agregar equipos al inventario y asignar préstamos a cualquier aprendiz.
            </>
          )}
          {!esAprendiz && !esAdmin && (
            <>
              📘 Modo <strong className="text-white">Instructor</strong> activo. Puedes reportar y resolver
              incidencias, y ver el inventario completo.
            </>
          )}
        </span>

        <button
          onClick={handleCambiarRol}
          disabled={cambiando}
          className="whitespace-nowrap font-bold text-amber-400 underline decoration-2 underline-offset-2 transition hover:text-amber-300 disabled:opacity-50"
        >
          {cambiando ? 'Cambiando...' : `⚡ Cambiar a ${esAdmin ? 'Aprendiz' : 'Operador/Admin'}`}
        </button>
      </div>

      {/* 4. Contenedor de vistas principales */}
      <main className="flex-1 p-6">
        {/* Aquí React Router inyecta la página que coincida con la URL */}
        <Outlet />
      </main>
    </div>
  );
}
