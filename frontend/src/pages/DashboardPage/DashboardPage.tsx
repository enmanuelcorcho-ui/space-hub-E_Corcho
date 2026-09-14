// =================================================================
// Archivo: src/pages/DashboardPage/DashboardPage.tsx
// Panel principal: consume equiposService y calcula indicadores reales
// =================================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { equiposService } from '../../services/equiposService.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import type { Equipo } from '../../types/index.ts';

export default function DashboardPage() {
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    let activo = true;

    equiposService
      .getAll()
      .then((data) => {
        if (activo) setEquipos(data);
      })
      .catch((err: unknown) => {
        if (activo) setError(err instanceof Error ? err.message : 'Error al cargar el dashboard');
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const total = equipos.length;
  const operativos = equipos.filter((e) => e.estado === 'Operativo').length;
  const enMantenimiento = total - operativos;
  const porcentajeOperativo = total > 0 ? Math.round((operativos / total) * 100) : 0;

  const ambientes = Array.from(new Set(equipos.map((e) => e.ambiente)));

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
        <div className="rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center font-mono text-xs text-slate-400">
          Cargando indicadores...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TarjetaEstadistica
              etiqueta="Total Equipos"
              valor={total}
              detalle={`${ambientes.length} ambiente(s) registrados`}
              color="text-white"
            />
            <TarjetaEstadistica
              etiqueta="Operativos"
              valor={operativos}
              detalle="Disponibles para préstamo"
              color="text-emerald-400"
            />
            <TarjetaEstadistica
              etiqueta="En Mantenimiento"
              valor={enMantenimiento}
              detalle="Requieren atención técnica"
              color="text-amber-400"
            />
            <TarjetaEstadistica
              etiqueta="Disponibilidad"
              valor={`${porcentajeOperativo}%`}
              detalle="Tasa de operatividad general"
              color="text-sky-400"
            />
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-800 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-mono text-sm font-bold text-white">
                Distribución por Ambiente
              </h3>
              <Link
                to="/inventario"
                className="rounded-lg bg-sena-green px-3 py-1.5 text-xs font-bold text-slate-900 transition hover:bg-emerald-500"
              >
                Ver Inventario Completo →
              </Link>
            </div>

            <div className="space-y-3">
              {ambientes.map((ambiente) => {
                const equiposAmbiente = equipos.filter((e) => e.ambiente === ambiente);
                const porcentaje = Math.round((equiposAmbiente.length / total) * 100);

                return (
                  <div key={ambiente} className="text-xs">
                    <div className="mb-1 flex justify-between text-slate-300">
                      <span>{ambiente}</span>
                      <span>{equiposAmbiente.length} equipo(s)</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-900">
                      <div
                        className="h-full rounded-full bg-sena-green"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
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
