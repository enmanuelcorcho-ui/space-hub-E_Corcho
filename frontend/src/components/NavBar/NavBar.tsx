// =================================================================
// Archivo: src/components/NavBar/NavBar.tsx
// Navegación principal de la SPA (React Router v6, NavLink activo)
// Los contadores se obtienen en tiempo real de la API y se refrescan
// cada vez que cambia de ruta (útil tras crear/editar/eliminar recursos)
// =================================================================
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { equiposService } from '../../services/equiposService.ts';
import { prestamosService } from '../../services/prestamosService.ts';
import { ticketsService } from '../../services/ticketsService.ts';

export default function NavBar() {
  const location = useLocation();
  const [totalEquipos, setTotalEquipos] = useState<number | null>(null);
  const [totalPrestamos, setTotalPrestamos] = useState<number | null>(null);
  const [totalTickets, setTotalTickets] = useState<number | null>(null);

  useEffect(() => {
    equiposService.getAll().then((data) => setTotalEquipos(data.length)).catch(() => undefined);
    prestamosService
      .getAll()
      .then((data) => setTotalPrestamos(data.filter((p) => p.estado === 'Activo').length))
      .catch(() => undefined);
    ticketsService
      .getAll()
      .then((data) => setTotalTickets(data.filter((t) => t.estado === 'Abierto').length))
      .catch(() => undefined);
  }, [location.pathname]);

  const enlaces = [
    { to: '/dashboard', label: '📊 Dashboard', contador: null as number | null },
    { to: '/inventario', label: '💻 Inventario', contador: totalEquipos },
    { to: '/prestamos', label: '📋 Préstamos', contador: totalPrestamos },
    { to: '/ticketera', label: '🛠️ Ticketera', contador: totalTickets },
  ];

  const claseEnlace = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-sena-green text-white shadow-sm'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 bg-sena-dark px-6 py-4">
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-sena-green px-2 py-1 font-mono text-xs font-bold text-white">
          SENA
        </span>
        <h1 className="text-lg font-extrabold text-white">SpaceHub</h1>
      </div>

      <nav className="flex flex-wrap gap-2">
        {enlaces.map((enlace) => (
          <NavLink key={enlace.to} to={enlace.to} className={claseEnlace}>
            {enlace.label}
            {enlace.contador !== null && ` (${enlace.contador})`}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
