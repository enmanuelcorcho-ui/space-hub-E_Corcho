// =================================================================
// Archivo: src/pages/PrestamosPage/PrestamosPage.tsx
// Gestión de solicitudes de préstamo, conectada a prestamosService
// Cualquier usuario autenticado puede solicitar y registrar devoluciones
// =================================================================
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Swal from 'sweetalert2';
import { prestamosService } from '../../services/prestamosService.ts';
import { equiposService } from '../../services/equiposService.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import ModalNovedad from '../../components/ModalNovedad/ModalNovedad.tsx';
import type { Equipo, Prestamo } from '../../types/index.ts';

// Paleta consistente con el resto del dashboard (dark theme + verde SENA)
// para que los diálogos de SweetAlert2 no rompan la identidad visual
const swalTema = {
  background: '#1e293b',
  color: '#fff',
  confirmButtonColor: '#39A900',
  cancelButtonColor: '#475569',
} as const;

export default function PrestamosPage() {
  const { user, isAdmin } = useAuth();
  const [prestamos, setPrestamos] = useState<Prestamo[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [nombreSolicitante, setNombreSolicitante] = useState(isAdmin ? '' : user?.nombreCompleto ?? '');
  const [fichaSolicitante, setFichaSolicitante] = useState(isAdmin ? '' : user?.ficha ?? '');
  const [equipoPlaca, setEquipoPlaca] = useState('');

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dataPrestamos, dataEquipos] = await Promise.all([
        prestamosService.getAll(),
        equiposService.getAll(),
      ]);
      setPrestamos(dataPrestamos);
      setEquipos(dataEquipos);
      if (!equipoPlaca && dataEquipos.length > 0) {
        setEquipoPlaca(dataEquipos[0].placaSena);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al cargar préstamos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prestamosActivos = prestamos.filter((p) => p.estado === 'Activo');
  const equiposDisponibles = equipos.filter(
    (eq) => eq.estado === 'Operativo' && !prestamosActivos.some((p) => p.equipoPlaca === eq.placaSena),
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setGuardando(true);

    try {
      await prestamosService.create({
        ficha: fichaSolicitante || 'N/A',
        aprendiz: nombreSolicitante,
        equipoPlaca,
      });
      setModalAbierto(false);
      cargarDatos();
      Swal.fire({
        title: '¡Registrado!',
        text: 'El préstamo se ha creado exitosamente.',
        icon: 'success',
        ...swalTema,
      });
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : 'Error al registrar el préstamo';
      setError(mensaje);
      Swal.fire({ title: 'Error', text: mensaje, icon: 'error', ...swalTema });
    } finally {
      setGuardando(false);
    }
  };

  const handleDevolucion = async (prestamo: Prestamo) => {
    // Modal de confirmación: el usuario decide si confirma la devolución o cancela
    const resultado = await Swal.fire({
      title: '¿Confirmar devolución?',
      html: `El equipo <strong>${prestamo.equipoPlaca}</strong> quedará nuevamente disponible en el inventario.<br/><span style="font-size:11px;color:#94a3b8">Solicitante: ${prestamo.aprendiz} · Ficha ${prestamo.ficha}</span>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, confirmar devolución',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      ...swalTema,
    });

    if (!resultado.isConfirmed) {
      return;
    }

    try {
      await prestamosService.registrarDevolucion(prestamo.id);
      cargarDatos();
      Swal.fire({
        title: '¡Devuelto!',
        text: 'El equipo ha sido devuelto exitosamente.',
        icon: 'success',
        ...swalTema,
      });
    } catch (err: unknown) {
      const mensaje = err instanceof Error ? err.message : 'Error al registrar devolución';
      Swal.fire({ title: 'Error', text: mensaje, icon: 'error', ...swalTema });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-800 p-6">
        <div>
          <h2 className="text-xl font-bold text-sena-green">Gestión de Solicitudes de Préstamo</h2>
          <p className="text-xs text-slate-400">
            Control de entregas y devoluciones para aprendices e instructores
          </p>
        </div>
        <button
          onClick={() => setModalAbierto(true)}
          className="rounded-xl bg-sena-green px-4 py-2.5 text-xs font-extrabold text-slate-900 shadow-lg transition hover:bg-emerald-600"
        >
          ⇓ Solicitar Préstamo (POST)
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-8 text-center font-mono text-xs text-slate-400">Cargando préstamos...</div>
      ) : prestamosActivos.length === 0 ? (
        <div className="py-8 text-center font-mono text-xs text-slate-400">
          No hay préstamos activos en este momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {prestamosActivos.map((p) => (
            <div key={p.id} className="rounded-2xl border border-rose-500/40 bg-slate-800 p-4 text-white">
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-emerald-400">
                <span>Ficha #{p.ficha}</span>
                <span className="text-slate-500">{p.hora}</span>
              </div>
              <strong className="block text-sm">{p.aprendiz}</strong>
              <span className="text-xs text-slate-400">Equipo: {p.equipoPlaca}</span>
              <button
                onClick={() => handleDevolucion(p)}
                className="mt-3 w-full rounded-lg border border-slate-600 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-sena-green hover:text-sena-green"
              >
                ✓ Registrar Devolución (PUT)
              </button>
            </div>
          ))}
        </div>
      )}

      <ModalNovedad titulo="Nueva Solicitud de Préstamo" abierto={modalAbierto} onCerrar={() => setModalAbierto(false)}>
        {isAdmin ? (
          <p className="rounded-xl border border-slate-700 bg-slate-900 p-3 font-mono text-[11px] text-slate-400">
            🛠 Modo Administrador: puedes registrar la entrega física ingresando los datos del solicitante.
          </p>
        ) : (
          <p className="rounded-xl border border-sena-green/40 bg-sena-green/10 p-3 font-mono text-[11px] text-sena-green">
            ⚡ Datos autocompletados: se vinculó a {user?.nombreCompleto} (Ficha {user?.ficha}).
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 font-mono text-xs">
          <div>
            <label className="mb-1 block font-bold text-slate-300">Aprendiz Solicitante</label>
            <input
              type="text"
              required
              disabled={!isAdmin}
              value={nombreSolicitante}
              onChange={(e) => setNombreSolicitante(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-slate-300">Ficha SENA</label>
            <input
              type="text"
              required
              disabled={!isAdmin}
              value={fichaSolicitante ?? ''}
              onChange={(e) => setFichaSolicitante(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-slate-300">Equipo Requerido</label>
            <select
              value={equipoPlaca}
              onChange={(e) => setEquipoPlaca(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
            >
              {equiposDisponibles.length === 0 && <option value="">No hay equipos disponibles</option>}
              {equiposDisponibles.map((eq) => (
                <option key={eq.placaSena} value={eq.placaSena}>
                  {eq.placaSena} - {eq.marcaModelo}
                </option>
              ))}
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
              disabled={guardando || equiposDisponibles.length === 0}
              className="rounded-xl bg-sena-green px-4 py-2 text-xs font-extrabold text-slate-900 shadow-lg hover:bg-emerald-600 disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Confirmar Solicitud'}
            </button>
          </div>
        </form>
      </ModalNovedad>
    </div>
  );
}
