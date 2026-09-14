// =================================================================
// Archivo: src/pages/NuevoEquipoPage/NuevoEquipoPage.tsx
// Formulario de alta de equipo, exclusivo para rol Administrador
// =================================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { equiposService } from '../../services/equiposService.ts';
import type { EstadoEquipo } from '../../types/index.ts';

export default function NuevoEquipoPage() {
  const [placaSena, setPlacaSena] = useState('');
  const [marcaModelo, setMarcaModelo] = useState('');
  const [ram, setRam] = useState('16GB DDR4');
  const [ambiente, setAmbiente] = useState('Ambiente 301 - ADSO');
  const [estado, setEstado] = useState<EstadoEquipo>('Operativo');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setGuardando(true);

    try {
      await equiposService.create({ placaSena, marcaModelo, ram, ambiente, estado });
      navigate('/inventario');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar equipo');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-700 bg-slate-800 p-6 text-white shadow-xl">
      <h2 className="mb-1 text-xl font-bold text-sena-green">Registrar Nuevo Equipo (POST)</h2>
      <p className="mb-4 text-xs text-slate-400">Utilizando equiposService.create()</p>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-xs text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
        <div>
          <label className="mb-1 block font-bold text-slate-300">Placa SENA</label>
          <input
            type="text"
            required
            placeholder="SENA-1006"
            value={placaSena}
            onChange={(event) => setPlacaSena(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block font-bold text-slate-300">Marca / Modelo</label>
          <input
            type="text"
            required
            placeholder="Lenovo ThinkPad L14 G3"
            value={marcaModelo}
            onChange={(event) => setMarcaModelo(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-bold text-slate-300">Memoria RAM</label>
            <select
              value={ram}
              onChange={(event) => setRam(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
            >
              <option value="8GB DDR4">8GB DDR4</option>
              <option value="16GB DDR4">16GB DDR4</option>
              <option value="32GB DDR5">32GB DDR5</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-300">Estado Inicial</label>
            <select
              value={estado}
              onChange={(event) => setEstado(event.target.value as EstadoEquipo)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
            >
              <option value="Operativo">Operativo</option>
              <option value="En Mantenimiento">En Mantenimiento</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block font-bold text-slate-300">Ambiente Asignado</label>
          <input
            type="text"
            required
            value={ambiente}
            onChange={(event) => setAmbiente(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2 font-sans">
          <button
            type="button"
            onClick={() => navigate('/inventario')}
            className="rounded-xl bg-slate-700 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-600"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="rounded-xl bg-sena-green px-4 py-2 text-xs font-extrabold text-slate-900 shadow-lg hover:bg-emerald-600 disabled:opacity-50"
          >
            {guardando ? 'Guardando...' : 'Guardar Equipo (POST)'}
          </button>
        </div>
      </form>
    </div>
  );
}
