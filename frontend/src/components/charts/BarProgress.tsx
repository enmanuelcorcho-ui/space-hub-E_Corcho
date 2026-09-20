// =================================================================
// Archivo: src/components/charts/BarProgress.tsx
// Barra de progreso horizontal reutilizable (Tailwind), usada para
// mostrar la ocupación por ambiente/laboratorio en el dashboard
// =================================================================
interface BarProgressProps {
  etiqueta: string;
  porcentaje: number;
  detalle?: string;
  activo?: boolean;
}

export default function BarProgress({ etiqueta, porcentaje, detalle, activo }: BarProgressProps) {
  const color = porcentaje >= 75 ? 'bg-rose-500' : porcentaje >= 40 ? 'bg-amber-400' : 'bg-sena-green';

  return (
    <div className="text-xs">
      <div className="mb-1 flex items-center justify-between text-slate-300">
        <span className="flex items-center gap-2">
          {typeof activo === 'boolean' && (
            <span className={`h-1.5 w-1.5 rounded-full ${activo ? 'bg-sena-green' : 'bg-slate-600'}`} />
          )}
          {etiqueta}
        </span>
        <span className="font-mono text-slate-400">
          {detalle ? `${detalle} · ` : ''}
          {porcentaje}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-900">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${Math.min(porcentaje, 100)}%` }}
        />
      </div>
    </div>
  );
}
