import React, { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { Info, Lightbulb, AlertTriangle, Flame } from 'lucide-react';
import ChartBlock from './ChartBlock';
import MermaidBlock from './MermaidBlock';

marked.setOptions({
  gfm: true,
  breaks: true,
});

const CALLOUT_STYLES = {
  NOTE: {
    icon: Info,
    label: 'Nota',
    classes:
      'border-sky-300/80 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/35 text-sky-900 dark:text-sky-200',
    iconColor: 'text-sky-600 dark:text-sky-400',
  },
  TIP: {
    icon: Lightbulb,
    label: 'Dica',
    classes:
      'border-emerald-300/80 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  WARNING: {
    icon: AlertTriangle,
    label: 'Atenção',
    classes:
      'border-amber-300/80 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  IMPORTANT: {
    icon: Flame,
    label: 'Importante',
    classes:
      'border-violet-300/80 dark:border-violet-800 bg-violet-50/80 dark:bg-violet-950/35 text-violet-900 dark:text-violet-200',
    iconColor: 'text-violet-600 dark:text-violet-400',
  },
};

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

function KpiBlock({ rawJson }) {
  const [defaultOpacity, setDefaultOpacity] = React.useState(() => {
    const saved = Number(localStorage.getItem(KPI_OPACITY_KEY));
    return Number.isFinite(saved) && saved >= 0 && saved <= 1 ? saved : 0.1;
  });

  const handleOpacityChange = (e) => {
    const val = Number(e.target.value);
    setDefaultOpacity(val);
    localStorage.setItem(KPI_OPACITY_KEY, String(val));
  };

  try {
    const items = JSON.parse(rawJson);
    if (!Array.isArray(items)) return null;
    return (
      <div className="my-5 group/kpi">
        <div className="flex justify-end mb-1.5 opacity-0 group-hover/kpi:opacity-100 transition-opacity">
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
        </div>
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
      </div>
    );
  } catch {
    return null;
  }
}

function splitMarkdownBlocks(markdown = '') {
  const blocks = [];
  const regex = /```(chart|mermaid|kpi)\r?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(markdown)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({
        type: 'markdown',
        content: markdown.slice(lastIndex, match.index),
      });
    }
    blocks.push({
      type: match[1],
      content: match[2].trim(),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < markdown.length) {
    blocks.push({
      type: 'markdown',
      content: markdown.slice(lastIndex),
    });
  }

  // Sub-split markdown segments for Notion callouts (> [!NOTE] ... )
  const expanded = [];
  const calloutRegex = /(^> \[!(NOTE|TIP|WARNING|IMPORTANT)\]\r?\n(?:>.*\r?\n?)*)/gm;

  for (const blk of blocks) {
    if (blk.type !== 'markdown') {
      expanded.push(blk);
      continue;
    }
    let subLast = 0;
    let cMatch;
    while ((cMatch = calloutRegex.exec(blk.content)) !== null) {
      if (cMatch.index > subLast) {
        expanded.push({
          type: 'markdown',
          content: blk.content.slice(subLast, cMatch.index),
        });
      }
      const kind = cMatch[2];
      const inner = cMatch[1]
        .replace(/^> \[!(NOTE|TIP|WARNING|IMPORTANT)\]\r?\n?/, '')
        .replace(/^> ?/gm, '')
        .trim();
      expanded.push({ type: 'callout', kind, content: inner });
      subLast = calloutRegex.lastIndex;
    }
    if (subLast < blk.content.length) {
      expanded.push({
        type: 'markdown',
        content: blk.content.slice(subLast),
      });
    }
  }

  return expanded;
}

export default function MarkdownRenderer({ content, theme, onToggleCheckbox }) {
  const blocks = useMemo(() => splitMarkdownBlocks(content || ''), [content]);

  // Keep track of global checkbox index across markdown chunks
  let checkboxCounter = 0;

  return (
    <div className="notion-prose">
      {blocks.map((block, index) => {
        if (block.type === 'chart') {
          return <ChartBlock key={index} rawJson={block.content} theme={theme} />;
        }
        if (block.type === 'mermaid') {
          return <MermaidBlock key={index} code={block.content} theme={theme} />;
        }
        if (block.type === 'kpi') {
          return <KpiBlock key={index} rawJson={block.content} />;
        }
        if (block.type === 'callout') {
          const style = CALLOUT_STYLES[block.kind] || CALLOUT_STYLES.NOTE;
          const IconComp = style.icon;
          const html = DOMPurify.sanitize(marked.parse(block.content || ''));
          return (
            <div
              key={index}
              className={`my-4 rounded-xl border px-4 py-3 flex items-start gap-3 ${style.classes}`}
            >
              <IconComp size={18} className={`shrink-0 mt-1 ${style.iconColor}`} />
              <div
                className="flex-1 text-sm [&>p]:my-0.5 [&>p]:text-inherit"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </div>
          );
        }

        if (!block.content.trim()) return null;

        let rawHtml = marked.parse(block.content);
        // Enable checkboxes and tag them with sequential data-checkbox-idx
        rawHtml = rawHtml.replace(
          /<input([^>]*?)type="checkbox"([^>]*?)>/g,
          (full, before, after) => {
            const idx = checkboxCounter++;
            const cleaned = (before + after).replace(/\s*disabled(?:="")?/g, '');
            return `<input type="checkbox" data-checkbox-idx="${idx}" ${cleaned}>`;
          }
        );

        const safeHtml = DOMPurify.sanitize(rawHtml, {
          ADD_TAGS: ['mark', 'u'],
          ADD_ATTR: ['data-checkbox-idx', 'open', 'class'],
        });

        const handleClick = (e) => {
          if (
            e.target.tagName === 'INPUT' &&
            e.target.type === 'checkbox' &&
            onToggleCheckbox
          ) {
            const idx = Number(e.target.getAttribute('data-checkbox-idx'));
            if (Number.isFinite(idx)) {
              onToggleCheckbox(idx);
            }
          }
        };

        return (
          <div
            key={index}
            onClick={handleClick}
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        );
      })}
    </div>
  );
}
