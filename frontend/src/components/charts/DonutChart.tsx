// =================================================================
// Archivo: src/components/charts/DonutChart.tsx
// Gráfico circular (donut) en SVG puro — sin dependencias externas
// =================================================================
export interface DonutSegment {
  etiqueta: string;
  valor: number;
  color: string;
}

interface DonutChartProps {
  segmentos: DonutSegment[];
  tamano?: number;
  grosor?: number;
  centroTitulo?: string;
  centroSubtitulo?: string;
}

export default function DonutChart({
  segmentos,
  tamano = 160,
  grosor = 22,
  centroTitulo,
  centroSubtitulo,
}: DonutChartProps) {
  const radio = (tamano - grosor) / 2;
  const circunferencia = 2 * Math.PI * radio;
  const total = segmentos.reduce((acc, s) => acc + s.valor, 0);

  let acumulado = 0;

  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0" style={{ width: tamano, height: tamano }}>
        <svg width={tamano} height={tamano} viewBox={`0 0 ${tamano} ${tamano}`}>
          <circle
            cx={tamano / 2}
            cy={tamano / 2}
            r={radio}
            fill="none"
            stroke="#334155"
            strokeWidth={grosor}
          />
          {total > 0 &&
            segmentos.map((seg) => {
              const fraccion = seg.valor / total;
              const largo = fraccion * circunferencia;
              const offset = circunferencia - acumulado;
              acumulado += largo;
              return (
                <circle
                  key={seg.etiqueta}
                  cx={tamano / 2}
                  cy={tamano / 2}
                  r={radio}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={grosor}
                  strokeDasharray={`${largo} ${circunferencia - largo}`}
                  strokeDashoffset={offset}
                  transform={`rotate(-90 ${tamano / 2} ${tamano / 2})`}
                  strokeLinecap="butt"
                  style={{ transition: 'stroke-dasharray 0.6s ease' }}
                />
              );
            })}
        </svg>
        {(centroTitulo || centroSubtitulo) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {centroTitulo && <span className="font-mono text-2xl font-extrabold text-white">{centroTitulo}</span>}
            {centroSubtitulo && (
              <span className="text-[10px] uppercase tracking-wide text-slate-500">{centroSubtitulo}</span>
            )}
          </div>
        )}
      </div>

      <ul className="space-y-2 text-xs">
        {segmentos.map((seg) => (
          <li key={seg.etiqueta} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: seg.color }} />
            <span className="text-slate-300">{seg.etiqueta}</span>
            <span className="font-mono font-bold text-white">{seg.valor}</span>
          </li>
        ))}
        {total === 0 && <li className="text-slate-500">Sin datos aún</li>}
      </ul>
    </div>
  );
}
