// =================================================================
// Archivo: src/pages/EquiposPage/EquiposPage.tsx
// Componente que consume exclusivamente equiposService (SoC)
// =================================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { equiposService } from '../../services/equiposService.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import type { Equipo } from '../../types/index.ts';

export default function EquiposPage() {
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAdmin } = useAuth();

  const loadEquipos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await equiposService.getAll();
      setEquipos(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEquipos();
  }, []);

  const handleDelete = async (placaSena: string) => {
    if (!window.confirm(`¿Eliminar el equipo ${placaSena}?`)) return;

    try {
      await equiposService.remove(placaSena);
      loadEquipos();
    } catch (err: unknown) {
      alert(`Error API: ${err instanceof Error ? err.message : 'Error al eliminar'}`);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-700 bg-slate-800 p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-sena-green">Inventario de Equipos SENA</h2>
          <p className="text-xs text-slate-400">
            Datos obtenidos a través de la capa de servicio (equiposService.ts)
          </p>
        </div>

        {isAdmin && (
          <Link
            to="/inventario/nuevo"
            className="rounded-xl bg-sena-green px-4 py-2.5 text-xs font-extrabold text-slate-900 shadow-lg transition hover:bg-emerald-600"
          >
            + Registrar Equipo (POST)
          </Link>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-8 text-center font-mono text-xs text-slate-400">
          Cargando inventario...
        </div>
      ) : equipos.length === 0 ? (
        <div className="py-8 text-center font-mono text-xs text-slate-400">
          No hay equipos registrados todavía.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-slate-900 uppercase text-slate-400">
              <tr>
                <th className="p-3">Placa SENA</th>
                <th className="p-3">Marca/Modelo</th>
                <th className="p-3">RAM</th>
                <th className="p-3">Ambiente</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60">
              {equipos.map((equipo) => (
                <tr key={equipo.placaSena} className="hover:bg-slate-700/40">
                  <td className="p-3 font-bold text-sena-green">{equipo.placaSena}</td>
                  <td className="p-3 font-sans text-white">{equipo.marcaModelo}</td>
                  <td className="p-3">{equipo.ram}</td>
                  <td className="p-3 font-sans">{equipo.ambiente}</td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        equipo.estado === 'Operativo'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {equipo.estado}
                    </span>
                  </td>
                  <td className="space-x-2 p-3 text-right font-sans">
                    <Link
                      to={`/inventario/${equipo.placaSena}`}
                      className="inline-block rounded-lg bg-slate-700 px-2.5 py-1 text-xs transition hover:bg-sky-600"
                    >
                      {isAdmin ? 'Editar' : 'Ver detalle'}
                    </Link>
                    {isAdmin && (
                      <button
                        onClick={() => handleDelete(equipo.placaSena)}
                        className="rounded-lg bg-rose-800 px-2.5 py-1 text-xs transition hover:bg-rose-600"
                      >
                        Eliminar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
