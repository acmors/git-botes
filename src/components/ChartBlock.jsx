import React, { useMemo, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line, Pie, Doughnut, Radar, PolarArea } from 'react-chartjs-2';
import { Download, AlertCircle } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const PALETTE = [
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#0ea5e9',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6',
];

function hexToRgba(hex, alpha) {
  if (!hex || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) {
    return `rgba(99, 102, 241, ${alpha})`;
  }
  let full = hex;
  if (hex.length === 4) {
    full = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }
  const r = parseInt(full.slice(1, 3), 16);
  const g = parseInt(full.slice(3, 5), 16);
  const b = parseInt(full.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function ChartBlock({ rawJson, theme }) {
  const chartRef = useRef(null);
  const isDark = theme === 'dark';

  const parsed = useMemo(() => {
    try {
      const cfg = JSON.parse(rawJson);
      return { ok: true, cfg };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }, [rawJson]);

  if (!parsed.ok) {
    return (
      <div className="my-4 p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
        <AlertCircle size={18} className="shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold">Erro na sintaxe do bloco de gráfico</div>
          <div className="text-xs opacity-80 mt-0.5">{parsed.error}</div>
        </div>
      </div>
    );
  }

  const { cfg } = parsed;
  const chartType = (cfg.type || 'bar').toLowerCase();
  const isCircular = ['pie', 'doughnut', 'polararea'].includes(chartType);
  const isRadar = chartType === 'radar';
  const isArea = chartType === 'area';

  const labels = Array.isArray(cfg.labels) ? cfg.labels : [];
  const rawDatasets = Array.isArray(cfg.datasets) ? cfg.datasets : [];

  const data = {
    labels,
    datasets: rawDatasets.map((ds, idx) => {
      const baseColor = ds.color || PALETTE[idx % PALETTE.length];
      if (isCircular) {
        const sliceColors = labels.map((_, i) => ds.colors?.[i] || PALETTE[i % PALETTE.length]);
        return {
          label: ds.label || `Série ${idx + 1}`,
          data: ds.data || [],
          backgroundColor: sliceColors.map((c) => hexToRgba(c, 0.85)),
          borderColor: isDark ? '#202020' : '#ffffff',
          borderWidth: 2,
          hoverOffset: 8,
        };
      }
      return {
        label: ds.label || `Série ${idx + 1}`,
        data: ds.data || [],
        backgroundColor:
          isArea || isRadar
            ? hexToRgba(baseColor, isDark ? 0.28 : 0.2)
            : hexToRgba(baseColor, 0.85),
        borderColor: baseColor,
        borderWidth: chartType === 'bar' ? 0 : 2.5,
        borderRadius: chartType === 'bar' ? 7 : 0,
        tension: 0.36,
        fill: isArea || isRadar,
        pointRadius: chartType === 'line' || isArea || isRadar ? 4 : 0,
        pointHoverRadius: 6,
        pointBackgroundColor: baseColor,
      };
    }),
  };

  const textColor = isDark ? '#d4d4d8' : '#3f3f46';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: isCircular ? 'right' : 'top',
        labels: {
          color: textColor,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
          font: { size: 12, family: 'Inter, sans-serif' },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#18181b' : '#ffffff',
        titleColor: isDark ? '#f4f4f5' : '#18181b',
        bodyColor: isDark ? '#d4d4d8' : '#3f3f46',
        borderColor: isDark ? '#3f3f46' : '#e4e4e7',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
      },
    },
    scales:
      isCircular
        ? {}
        : isRadar
          ? {
              r: {
                angleLines: { color: gridColor },
                grid: { color: gridColor },
                pointLabels: { color: textColor, font: { size: 12 } },
                ticks: { color: textColor, backdropColor: 'transparent' },
              },
            }
          : {
              x: {
                grid: { display: false },
                ticks: { color: textColor, font: { size: 12 } },
              },
              y: {
                beginAtZero: true,
                grid: { color: gridColor },
                ticks: { color: textColor, font: { size: 12 } },
              },
            },
  };

  const handleDownload = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const url = chart.toBase64Image();
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(cfg.title || 'grafico').toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  };

  const ChartComponent =
    chartType === 'line' || isArea
      ? Line
      : chartType === 'pie'
        ? Pie
        : chartType === 'doughnut'
          ? Doughnut
          : chartType === 'radar'
            ? Radar
            : chartType === 'polararea'
              ? PolarArea
              : Bar;

  return (
    <div className="my-5 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#222222] shadow-xs overflow-hidden">
      <div className="px-4 py-2.5 flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800/80">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 truncate">
            {cfg.title || 'Gráfico Interativo'}
          </span>
          <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            {chartType}
          </span>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          title="Baixar gráfico como PNG"
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <Download size={14} />
        </button>
      </div>
      <div className="p-4 h-72 sm:h-80">
        <ChartComponent ref={chartRef} data={data} options={options} />
      </div>
    </div>
  );
}
