// =================================================================
// Archivo: src/pages/TicketeraPage/TicketeraPage.tsx
// Mesa de ayuda: reporte y resolución de incidencias de hardware
// Cualquier usuario autenticado puede reportar y resolver tickets
// =================================================================
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ticketsService } from '../../services/ticketsService.ts';
import { equiposService } from '../../services/equiposService.ts';
import ModalNovedad from '../../components/ModalNovedad/ModalNovedad.tsx';
import type { Equipo, PrioridadTicket, Ticket } from '../../types/index.ts';

const ESTILOS_PRIORIDAD: Record<PrioridadTicket, string> = {
  Alta: 'bg-rose-500/20 text-rose-400',
  Media: 'bg-amber-500/20 text-amber-400',
  Baja: 'bg-emerald-500/20 text-emerald-400',
};

export default function TicketeraPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [placa, setPlaca] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState<PrioridadTicket>('Alta');

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dataTickets, dataEquipos] = await Promise.all([
        ticketsService.getAll(),
        equiposService.getAll(),
      ]);
      setTickets(dataTickets);
      setEquipos(dataEquipos);
      if (!placa && dataEquipos.length > 0) {
        setPlaca(dataEquipos[0].placaSena);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ticketsAbiertos = tickets.filter((t) => t.estado === 'Abierto');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setGuardando(true);

    try {
      await ticketsService.create({ placa, prioridad, descripcion });
      setDescripcion('');
      setModalAbierto(false);
      cargarDatos();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al generar el ticket');
    } finally {
      setGuardando(false);
    }
  };

  const handleResolver = async (id: number) => {
    try {
      await ticketsService.resolver(id);
      cargarDatos();
    } catch (err: unknown) {
      alert(`Error API: ${err instanceof Error ? err.message : 'Error al resolver ticket'}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-800 p-6">
        <div>
          <h2 className="text-xl font-bold text-sena-green">Mesa de Ayuda y Ticketera de Fallas</h2>
          <p className="text-xs text-slate-400">Reportes de fallas técnicas e incidencias de hardware</p>
        </div>
        <button
          onClick={() => setModalAbierto(true)}
          className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-900 shadow-lg transition hover:bg-amber-400"
        >
          ⚡ Reportar Incidencia (POST)
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-8 text-center font-mono text-xs text-slate-400">Cargando tickets...</div>
      ) : ticketsAbiertos.length === 0 ? (
        <div className="py-8 text-center font-mono text-xs text-slate-400">
          No hay tickets pendientes por resolver.
        </div>
      ) : (
        <div className="space-y-3">
          {ticketsAbiertos.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-500/40 bg-slate-800 p-4 text-white"
            >
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-sena-green">{t.placa}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${ESTILOS_PRIORIDAD[t.prioridad]}`}>
                    Prioridad {t.prioridad}
                  </span>
                </div>
                <p className="text-sm text-slate-200">{t.descripcion}</p>
              </div>
              <button
                onClick={() => handleResolver(t.id)}
                className="rounded-lg bg-sena-green px-3.5 py-1.5 text-xs font-bold text-slate-900 transition hover:bg-emerald-500"
              >
                Resolver Ticket (PUT)
              </button>
            </div>
          ))}
        </div>
      )}

      <ModalNovedad titulo="Ticket de Soporte Técnico" abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        <form onSubmit={handleSubmit} className="space-y-3 font-mono text-xs">
          <div>
            <label className="mb-1 block font-bold text-slate-300">Equipo Afectado</label>
            <select
              value={placa}
              onChange={(e) => setPlaca(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
            >
              {equipos.map((eq) => (
                <option key={eq.placaSena} value={eq.placaSena}>
                  {eq.placaSena} - {eq.marcaModelo}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-bold text-slate-300">Descripción de la Falla</label>
            <input
              type="text"
              required
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción breve de la falla"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-slate-300">Prioridad</label>
            <select
              value={prioridad}
              onChange={(e) => setPrioridad(e.target.value as PrioridadTicket)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
            >
              <option value="Alta">Alta</option>
              <option value="Media">Media</option>
              <option value="Baja">Baja</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2 font-sans">
            <button
              type="button"
              onClick={() => setModalAbierto(false)}
              className="rounded-xl bg-slate-700 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-900 shadow-lg hover:bg-amber-400 disabled:opacity-50"
            >
              {guardando ? 'Generando...' : 'Generar Ticket'}
            </button>
          </div>
        </form>
      </ModalNovedad>
    </div>
  );
}
