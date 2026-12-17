import React, { useState } from 'react';
import { X, Plus, Trash2, BarChart3 } from 'lucide-react';
import ChartBlock from './ChartBlock';

const CHART_TYPES = [
  { id: 'bar', label: 'Barras' },
  { id: 'line', label: 'Linha' },
  { id: 'area', label: 'Área' },
  { id: 'doughnut', label: 'Rosca' },
  { id: 'pie', label: 'Pizza' },
  { id: 'radar', label: 'Radar' },
];

const DEFAULT_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9', '#8b5cf6'];

export default function ChartBuilderModal({ isOpen, theme, onClose, onInsert }) {
  const [type, setType] = useState('bar');
  const [title, setTitle] = useState('Resultados do Trimestre');
  const [labelsInput, setLabelsInput] = useState('Jan, Fev, Mar, Abr, Mai, Jun');
  const [datasets, setDatasets] = useState([
    { label: 'Meta', values: '20, 28, 35, 40, 48, 60', color: '#6366f1' },
    { label: 'Realizado', values: '22, 31, 33, 45, 52, 68', color: '#10b981' },
  ]);

  if (!isOpen) return null;

  const labels = labelsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const builtConfig = {
    type,
    title: title.trim() || 'Gráfico',
    labels,
    datasets: datasets.map((ds) => ({
      label: ds.label || 'Série',
      data: ds.values
        .split(',')
        .map((v) => Number(v.trim()))
        .map((n) => (Number.isFinite(n) ? n : 0)),
      color: ds.color,
    })),
  };

  const jsonPreview = JSON.stringify(builtConfig, null, 2);

  const addSeries = () => {
    setDatasets((prev) => [
      ...prev,
      {
        label: `Série ${prev.length + 1}`,
        values: labels.map(() => Math.floor(Math.random() * 50 + 10)).join(', '),
        color: DEFAULT_COLORS[prev.length % DEFAULT_COLORS.length],
      },
    ]);
  };

  const updateSeries = (idx, field, value) => {
    setDatasets((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeSeries = (idx) => {
    setDatasets((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleInsert = () => {
    onInsert(`\n\`\`\`chart\n${jsonPreview}\n\`\`\`\n`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-neutral-100">
            <BarChart3 size={18} className="text-indigo-500" />
            Criar Gráfico Interativo (Ilimitado)
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Controls */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                Tipo de Gráfico
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {CHART_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setType(t.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                      type === t.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                Título do Gráfico
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
                Rótulos / Eixo X (separados por vírgula)
              </label>
              <input
                value={labelsInput}
                onChange={(e) => setLabelsInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Séries de Dados
                </label>
                <button
                  type="button"
                  onClick={addSeries}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <Plus size={13} /> Adicionar série
                </button>
              </div>

              {datasets.map((ds, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200/80 dark:border-neutral-800 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={ds.color}
                      onChange={(e) => updateSeries(idx, 'color', e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      value={ds.label}
                      onChange={(e) => updateSeries(idx, 'label', e.target.value)}
                      placeholder="Nome da série"
                      className="flex-1 px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none"
                    />
                    {datasets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSeries(idx)}
                        className="p-1.5 text-neutral-400 hover:text-rose-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <input
                    value={ds.values}
                    onChange={(e) => updateSeries(idx, 'values', e.target.value)}
                    placeholder="Valores separados por vírgula (ex: 10, 20, 30)"
                    className="w-full px-2.5 py-1.5 rounded-lg text-xs font-mono bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Live Preview */}
          <div className="flex flex-col justify-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              Pré-visualização em Tempo Real
            </div>
            <ChartBlock rawJson={jsonPreview} theme={theme} />
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleInsert}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs"
          >
            Inserir Gráfico na Página
          </button>
        </div>
      </div>
    </div>
  );
}
