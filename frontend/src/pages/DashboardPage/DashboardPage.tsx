// =================================================================
// Archivo: src/pages/DashboardPage/DashboardPage.tsx
// Panel gerencial: consume dashboardService (endpoint analítico) y
// renderiza tarjetas de indicadores + gráficos (dona y barras)
// =================================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import DonutChart from '../../components/charts/DonutChart.tsx';
import BarProgress from '../../components/charts/BarProgress.tsx';
import type { DashboardStats } from '../../types/index.ts';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const cargarStats = () => {
    setLoading(true);
    setError(null);
    dashboardService
      .getStats()
      .then((data) => setStats(data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Error al cargar el dashboard'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargarStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sena-green/40 bg-slate-800 p-6">
        <div>
          <h2 className="text-xl font-bold text-white">
            Bienvenido, {user?.nombreCompleto?.split(' ')[0] ?? 'usuario'} 👋
          </h2>
          <p className="text-xs text-slate-400">
            Panel principal de ambientes y tecnología · SENA SpaceHub
          </p>
        </div>
        <span className="flex items-center gap-2 text-xs font-semibold text-sena-green">
          <span className="h-2 w-2 rounded-full bg-sena-green" />
          Conectado a la API en tiempo real
        </span>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-xs text-rose-200">
          <span>{error}</span>
          <button
            onClick={cargarStats}
            className="shrink-0 rounded-lg border border-rose-400 px-3 py-1 text-[11px] font-bold hover:bg-rose-800"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center font-mono text-xs text-slate-400 animate-pulse">
          Cargando indicadores...
        </div>
      ) : stats ? (
        <>
          {/* Tarjetas de indicadores */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TarjetaEstadistica
              etiqueta="Total Equipos"
              valor={stats.totalEquipos}
              detalle={`${stats.laboratoriosOcupacion.length} ambiente(s) registrados`}
              color="text-white"
            />
            <TarjetaEstadistica
              etiqueta="Operativos"
              valor={stats.equiposOperativos}
              detalle="Disponibles para préstamo"
              color="text-emerald-400"
            />
            <TarjetaEstadistica
              etiqueta="En Mantenimiento"
              valor={stats.equiposMantenimiento}
              detalle="Requieren atención técnica"
              color="text-amber-400"
            />
            <TarjetaEstadistica
              etiqueta="Ocupación Global"
              valor={stats.tasaOcupacionGlobal}
              detalle={`${stats.prestamosActivos} préstamo(s) activo(s)`}
              color="text-sky-400"
            />
          </div>

          {/* Gráficos */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Dona: estado del inventario */}
            <div className="rounded-2xl border border-slate-700 bg-slate-800 p-6">
              <h3 className="mb-4 font-mono text-sm font-bold text-white">Estado del Inventario</h3>
              <DonutChart
                centroTitulo={`${stats.totalEquipos}`}
                centroSubtitulo="equipos"
                segmentos={[
                  { etiqueta: 'Operativos', valor: stats.equiposOperativos, color: '#39A900' },
                  { etiqueta: 'En Mantenimiento', valor: stats.equiposMantenimiento, color: '#f59e0b' },
                ]}
              />
            </div>

            {/* Dona: préstamos */}
            <div className="rounded-2xl border border-slate-700 bg-slate-800 p-6">
              <h3 className="mb-4 font-mono text-sm font-bold text-white">Préstamos Registrados</h3>
              <DonutChart
                centroTitulo={`${stats.prestamosActivos + stats.prestamosDevueltos}`}
                centroSubtitulo="préstamos"
                segmentos={[
                  { etiqueta: 'Activos', valor: stats.prestamosActivos, color: '#0284c7' },
                  { etiqueta: 'Devueltos', valor: stats.prestamosDevueltos, color: '#64748b' },
                ]}
              />
            </div>
          </div>

          {/* Ocupación por ambiente */}
          <div className="rounded-2xl border border-slate-700 bg-slate-800 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-mono text-sm font-bold text-white">Ocupación por Ambiente</h3>
              <Link
                to="/inventario"
                className="rounded-lg bg-sena-green px-3 py-1.5 text-xs font-bold text-slate-900 transition hover:bg-emerald-500"
              >
                Ver Inventario Completo →
              </Link>
            </div>

            {stats.laboratoriosOcupacion.length === 0 ? (
              <p className="font-mono text-xs text-slate-500">No hay ambientes registrados.</p>
            ) : (
              <div className="space-y-4">
                {stats.laboratoriosOcupacion.map((lab) => (
                  <BarProgress
                    key={lab.nombre}
                    etiqueta={lab.nombre}
                    porcentaje={lab.porcentaje}
                    detalle={`${lab.totalEquipos} equipo(s)`}
                    activo={lab.activo}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Incidencias */}
          <div className="rounded-2xl border border-slate-700 bg-slate-800 p-6">
            <h3 className="mb-4 font-mono text-sm font-bold text-white">Incidencias Reportadas (Ticketera)</h3>
            {stats.incidencias.total === 0 ? (
              <p className="font-mono text-xs text-slate-500">
                Sin incidencias abiertas. {stats.incidencias.resueltos} resuelta(s) en total.
              </p>
            ) : (
              <DonutChart
                tamano={140}
                centroTitulo={`${stats.incidencias.total}`}
                centroSubtitulo="abiertas"
                segmentos={[
                  { etiqueta: 'Prioridad Alta', valor: stats.incidencias.alta, color: '#f43f5e' },
                  { etiqueta: 'Prioridad Media', valor: stats.incidencias.media, color: '#f59e0b' },
                  { etiqueta: 'Prioridad Baja', valor: stats.incidencias.baja, color: '#38bdf8' },
                ]}
              />
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

interface TarjetaEstadisticaProps {
  etiqueta: string;
  valor: string | number;
  detalle: string;
  color: string;
}

function TarjetaEstadistica({ etiqueta, valor, detalle, color }: TarjetaEstadisticaProps) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800 p-4">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {etiqueta}
      </span>
      <strong className={`block font-mono text-3xl ${color}`}>{valor}</strong>
      <span className="text-[11px] text-slate-500">{detalle}</span>
    </div>
  );
}
