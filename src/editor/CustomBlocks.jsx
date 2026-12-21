import React, { useState } from 'react';
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from '@tiptap/react';
import { Info, Lightbulb, AlertTriangle, Flame, Pencil, Trash2, Check, X } from 'lucide-react';
import ChartBlock from '../components/ChartBlock';
import MermaidBlock from '../components/MermaidBlock';

const KPI_COLORS = {
  indigo: { rgb: '99, 102, 241', text: 'text-indigo-600 dark:text-indigo-400' },
  emerald: { rgb: '16, 185, 129', text: 'text-emerald-600 dark:text-emerald-400' },
  amber: { rgb: '245, 158, 11', text: 'text-amber-600 dark:text-amber-400' },
  rose: { rgb: '244, 63, 94', text: 'text-rose-600 dark:text-rose-400' },
  sky: { rgb: '14, 165, 233', text: 'text-sky-600 dark:text-sky-400' },
  neutral: { rgb: '115, 115, 115', text: 'text-neutral-600 dark:text-neutral-400' },
};

const KPI_OPACITY_KEY = 'gitnotion_kpi_opacity_v1';

function hexToRgbTuple(hex) {
  if (!hex || !hex.startsWith('#')) return null;
  let full = hex;
  if (hex.length === 4) {
    full = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }
  if (full.length !== 7) return null;
  const r = parseInt(full.slice(1, 3), 16);
  const g = parseInt(full.slice(3, 5), 16);
  const b = parseInt(full.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

function getCurrentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function ChartNodeView({ node, updateAttributes, deleteNode }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(node.attrs.config || '{}');
  const theme = getCurrentTheme();

  const handleSave = () => {
    updateAttributes({ config: draft });
    setEditing(false);
  };

  return (
    <NodeViewWrapper className="my-4 relative group/node" contentEditable={false}>
      <div className="absolute top-2.5 right-12 z-10 opacity-0 group-hover/node:opacity-100 transition-opacity flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            setDraft(node.attrs.config || '{}');
            setEditing((v) => !v);
          }}
          className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700"
          title="Editar dados do gráfico"
        >
          <Pencil size={13} />
        </button>
        <button
          type="button"
          onClick={deleteNode}
          className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-rose-500 hover:bg-rose-500/15"
          title="Remover gráfico"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {editing ? (
        <div className="p-4 rounded-2xl border border-indigo-400/60 bg-neutral-50 dark:bg-[#222222] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-neutral-600 dark:text-neutral-300">
            <span>Editar JSON do Gráfico</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-2 py-1 rounded-lg text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-800 flex items-center gap-1"
              >
                <X size={13} /> Cancelar
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1"
              >
                <Check size={13} /> Aplicar
              </button>
            </div>
          </div>
          <textarea
            rows={10}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full p-3 rounded-xl font-mono text-xs bg-white dark:bg-[#191919] border border-neutral-200 dark:border-neutral-700 outline-none"
          />
        </div>
      ) : (
        <ChartBlock rawJson={node.attrs.config || '{}'} theme={theme} />
      )}
    </NodeViewWrapper>
  );
}

export const ChartBlockExtension = Node.create({
  name: 'chartBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      config: {
        default: '{}',
        parseHTML: (el) => el.getAttribute('data-config') || '{}',
        renderHTML: (attrs) => ({ 'data-config': attrs.config }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="chart-block"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes({ 'data-type': 'chart-block' }, HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ChartNodeView);
  },
});

function KpiNodeView({ node, updateAttributes, deleteNode }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(node.attrs.config || '[]');
  const [defaultOpacity, setDefaultOpacity] = useState(() => {
    const saved = Number(localStorage.getItem(KPI_OPACITY_KEY));
    return Number.isFinite(saved) && saved >= 0 && saved <= 1 ? saved : 0.1;
  });

  const handleOpacityChange = (e) => {
    const val = Number(e.target.value);
    setDefaultOpacity(val);
    localStorage.setItem(KPI_OPACITY_KEY, String(val));
  };

  let items = [];
  try {
    const parsed = JSON.parse(node.attrs.config || '[]');
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    items = [];
  }

  return (
    <NodeViewWrapper className="my-5 group/kpi" contentEditable={false}>
      <div className="flex items-center justify-end gap-2 mb-1.5 opacity-0 group-hover/kpi:opacity-100 transition-opacity">
        <label className="inline-flex items-center gap-2 text-[11px] text-neutral-400 bg-neutral-100/80 dark:bg-neutral-800/80 px-2.5 py-1 rounded-lg">
          <span>Transparência: {Math.round(defaultOpacity * 100)}%</span>
          <input
            type="range"
            min="0"
            max="0.5"
            step="0.02"
            value={defaultOpacity}
            onChange={handleOpacityChange}
            className="w-20 accent-indigo-500 cursor-pointer"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setDraft(node.attrs.config || '[]');
            setEditing((v) => !v);
          }}
          className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700"
          title="Editar cards KPI"
        >
          <Pencil size={13} />
        </button>
        <button
          type="button"
          onClick={deleteNode}
          className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-rose-500 hover:bg-rose-500/15"
          title="Remover KPIs"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {editing ? (
        <div className="p-4 rounded-2xl border border-indigo-400/60 bg-neutral-50 dark:bg-[#222222] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-neutral-600 dark:text-neutral-300">
            <span>Editar JSON dos KPIs</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-2 py-1 rounded-lg text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  updateAttributes({ config: draft });
                  setEditing(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
              >
                Aplicar
              </button>
            </div>
          </div>
          <textarea
            rows={7}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full p-3 rounded-xl font-mono text-xs bg-white dark:bg-[#191919] border border-neutral-200 dark:border-neutral-700 outline-none"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {items.map((item, idx) => {
            const preset = KPI_COLORS[item.color] || KPI_COLORS.indigo;
            const rgb = hexToRgbTuple(item.color) || preset.rgb;
            const rawOp = item.opacity !== undefined ? Number(item.opacity) : defaultOpacity;
            const alpha = Number.isFinite(rawOp)
              ? rawOp > 1
                ? Math.min(rawOp / 100, 1)
                : Math.max(0, Math.min(rawOp, 1))
              : defaultOpacity;
            const borderAlpha = Math.min(alpha + 0.18, 0.65);

            return (
              <div
                key={idx}
                className="rounded-xl border p-4 transition-colors"
                style={{
                  backgroundColor: `rgba(${rgb}, ${alpha})`,
                  borderColor: `rgba(${rgb}, ${borderAlpha})`,
                }}
              >
                <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  {item.label}
                </div>
                <div className="text-2xl font-bold tracking-tight mt-1 text-neutral-900 dark:text-neutral-100">
                  {item.value}
                </div>
                {item.delta && (
                  <div
                    className={`text-xs font-medium mt-1.5 ${
                      hexToRgbTuple(item.color) ? '' : preset.text
                    }`}
                    style={hexToRgbTuple(item.color) ? { color: item.color } : undefined}
                  >
                    {item.delta}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </NodeViewWrapper>
  );
}

export const KpiBlockExtension = Node.create({
  name: 'kpiBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      config: {
        default: '[]',
        parseHTML: (el) => el.getAttribute('data-config') || '[]',
        renderHTML: (attrs) => ({ 'data-config': attrs.config }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="kpi-block"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes({ 'data-type': 'kpi-block' }, HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(KpiNodeView);
  },
});

function MermaidNodeView({ node, updateAttributes, deleteNode }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(node.attrs.code || '');
  const theme = getCurrentTheme();

  return (
    <NodeViewWrapper className="my-4 relative group/mmd" contentEditable={false}>
      <div className="absolute top-2.5 right-3 z-10 opacity-0 group-hover/mmd:opacity-100 transition-opacity flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            setDraft(node.attrs.code || '');
            setEditing((v) => !v);
          }}
          className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700"
          title="Editar diagrama Mermaid"
        >
          <Pencil size={13} />
        </button>
        <button
          type="button"
          onClick={deleteNode}
          className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-rose-500 hover:bg-rose-500/15"
          title="Remover diagrama"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {editing ? (
        <div className="p-4 rounded-2xl border border-indigo-400/60 bg-neutral-50 dark:bg-[#222222] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-neutral-600 dark:text-neutral-300">
            <span>Editar Diagrama Mermaid</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-2 py-1 rounded-lg text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  updateAttributes({ code: draft });
                  setEditing(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
              >
                Aplicar
              </button>
            </div>
          </div>
          <textarea
            rows={7}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full p-3 rounded-xl font-mono text-xs bg-white dark:bg-[#191919] border border-neutral-200 dark:border-neutral-700 outline-none"
          />
        </div>
      ) : (
        <MermaidBlock code={node.attrs.code || ''} theme={theme} />
      )}
    </NodeViewWrapper>
  );
}

export const MermaidBlockExtension = Node.create({
  name: 'mermaidBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      code: {
        default: '',
        parseHTML: (el) => el.getAttribute('data-code') || '',
        renderHTML: (attrs) => ({ 'data-code': attrs.code }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="mermaid-block"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes({ 'data-type': 'mermaid-block' }, HTMLAttributes)];
  },

  addNodeView() {
    return ReactNodeViewRenderer(MermaidNodeView);
  },
});

const CALLOUT_KINDS = ['TIP', 'NOTE', 'WARNING', 'IMPORTANT'];
const CALLOUT_STYLES = {
  NOTE: {
    icon: Info,
    classes:
      'border-sky-300/80 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/35 text-sky-950 dark:text-sky-100',
    iconColor: 'text-sky-600 dark:text-sky-400',
  },
  TIP: {
    icon: Lightbulb,
    classes:
      'border-emerald-300/80 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  WARNING: {
    icon: AlertTriangle,
    classes:
      'border-amber-300/80 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  IMPORTANT: {
    icon: Flame,
    classes:
      'border-violet-300/80 dark:border-violet-800 bg-violet-50/70 dark:bg-violet-950/35 text-violet-950 dark:text-violet-100',
    iconColor: 'text-violet-600 dark:text-violet-400',
  },
};

function CalloutNodeView({ node, updateAttributes, deleteNode }) {
  const kind = node.attrs.kind || 'TIP';
  const style = CALLOUT_STYLES[kind] || CALLOUT_STYLES.TIP;
  const IconComp = style.icon;

  const cycleKind = () => {
    const idx = CALLOUT_KINDS.indexOf(kind);
    const next = CALLOUT_KINDS[(idx + 1) % CALLOUT_KINDS.length];
    updateAttributes({ kind: next });
  };

  return (
    <NodeViewWrapper
      className={`my-4 rounded-xl border px-4 py-3 flex items-start gap-3 relative group/callout ${style.classes}`}
    >
      <button
        type="button"
        contentEditable={false}
        onClick={cycleKind}
        title="Clique para trocar o estilo do Callout"
        className={`shrink-0 mt-1 p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 ${style.iconColor}`}
      >
        <IconComp size={18} />
      </button>
      <NodeViewContent className="flex-1 min-w-0 text-sm [&>p]:my-0.5" />
      <button
        type="button"
        contentEditable={false}
        onClick={deleteNode}
        title="Remover callout"
        className="opacity-0 group-hover/callout:opacity-100 p-1 rounded text-neutral-400 hover:text-rose-500 transition-opacity"
      >
        <Trash2 size={13} />
      </button>
    </NodeViewWrapper>
  );
}

export const CalloutExtension = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      kind: {
        default: 'TIP',
        parseHTML: (el) => el.getAttribute('data-kind') || 'TIP',
        renderHTML: (attrs) => ({ 'data-kind': attrs.kind }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="callout"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes({ 'data-type': 'callout' }, HTMLAttributes), 0];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutNodeView);
  },
});
