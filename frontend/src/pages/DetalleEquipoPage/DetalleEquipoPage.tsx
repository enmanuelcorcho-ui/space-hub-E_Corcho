// =================================================================
// Archivo: src/pages/DetalleEquipoPage/DetalleEquipoPage.tsx
// Edición de un equipo existente, capturando :placaSena con useParams()
// =================================================================
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { equiposService } from '../../services/equiposService.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import type { EstadoEquipo } from '../../types/index.ts';

export default function DetalleEquipoPage() {
  const { placaSena } = useParams<{ placaSena: string }>();
  const { isAdmin } = useAuth();
  const [encontrado, setEncontrado] = useState(false);
  const [marcaModelo, setMarcaModelo] = useState('');
  const [ram, setRam] = useState('16GB DDR4');
  const [ambiente, setAmbiente] = useState('');
  const [estado, setEstado] = useState<EstadoEquipo>('Operativo');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!placaSena) return;

    equiposService
      .getOne(placaSena)
      .then((equipo) => {
        setMarcaModelo(equipo.marcaModelo);
        setRam(equipo.ram);
        setAmbiente(equipo.ambiente);
        setEstado(equipo.estado);
        setEncontrado(true);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Error al cargar'));
  }, [placaSena]);

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setGuardando(true);

    try {
      await equiposService.update(placaSena!, { ram, ambiente, estado });
      navigate('/inventario');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al actualizar');
    } finally {
      setGuardando(false);
    }
  };

  if (!encontrado && !error) {
    return (
      <div className="p-6 text-center font-mono text-xs text-white">Cargando recurso...</div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-700 bg-slate-800 p-6 text-white shadow-xl">
      <h2 className="mb-1 text-xl font-bold text-sena-green">
        {isAdmin ? 'Editar Equipo (PUT)' : 'Detalle del Equipo'}
      </h2>
      <p className="mb-4 font-mono text-xs text-slate-400">
        Placa SENA: <span className="font-bold text-white">{placaSena}</span>
      </p>

      {!isAdmin && (
        <div className="mb-4 rounded-xl border border-sky-500/40 bg-sky-900/30 p-3 font-mono text-[11px] text-sky-200">
          Estás en modo de solo lectura. Únicamente el rol Administrador puede modificar equipos.
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-xs text-rose-200">
          {error}
        </div>
      )}

      {encontrado && (
        <form onSubmit={handleUpdate} className="space-y-4 font-mono text-xs">
          <div>
            <label className="mb-1 block font-bold text-slate-300">Marca / Modelo</label>
            <input
              type="text"
              disabled
              value={marcaModelo}
              className="w-full cursor-not-allowed rounded-xl border border-slate-700 bg-slate-900/60 p-2.5 text-slate-400"
            />
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-300">Memoria RAM</label>
            <select
              value={ram}
              disabled={!isAdmin}
              onChange={(event) => setRam(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="8GB DDR4">8GB DDR4</option>
              <option value="16GB DDR4">16GB DDR4</option>
              <option value="32GB DDR5">32GB DDR5</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-300">Estado Técnico</label>
            <select
              value={estado}
              disabled={!isAdmin}
              onChange={(event) => setEstado(event.target.value as EstadoEquipo)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="Operativo">Operativo</option>
              <option value="En Mantenimiento">En Mantenimiento</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-300">Ambiente Asignado</label>
            <input
              type="text"
              disabled={!isAdmin}
              value={ambiente}
              onChange={(event) => setAmbiente(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 font-sans">
            <button
              type="button"
              onClick={() => navigate('/inventario')}
              className="rounded-xl bg-slate-700 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-600"
            >
              Volver
            </button>
            {isAdmin && (
              <button
                type="submit"
                disabled={guardando}
                className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-lg hover:bg-sky-500 disabled:opacity-50"
              >
                {guardando ? 'Actualizando...' : 'Actualizar Recurso (PUT)'}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
