// =================================================================
// Archivo: src/components/ModalNovedad/ModalNovedad.tsx
// Modal genérico reutilizable (overlay + caja), usado por Préstamos y Tickets
// =================================================================
import type { ReactNode, MouseEvent } from 'react';

interface ModalNovedadProps {
  titulo: string;
  abierto: boolean;
  onCerrar: () => void;
  children: ReactNode;
}

export default function ModalNovedad({ titulo, abierto, onCerrar, children }: ModalNovedadProps) {
  if (!abierto) return null;

  const detenerPropagacion = (event: MouseEvent<HTMLDivElement>) => event.stopPropagation();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-800 text-white shadow-2xl"
        onClick={detenerPropagacion}
      >
        <div className="flex items-center justify-between border-b border-slate-700 px-5 py-3.5">
          <h3 className="font-mono text-sm font-bold">{titulo}</h3>
          <button
            onClick={onCerrar}
            className="text-xl leading-none text-slate-400 transition hover:text-white"
          >
            ×
          </button>
        </div>
        <div className="space-y-3 p-5">{children}</div>
      </div>
    </div>
  );
}
