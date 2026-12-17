import React, { useState, useRef, useEffect } from 'react';
import {
  Save,
  Star,
  Eye,
  Columns2,
  Edit3,
  BarChart3,
  Image as ImageIcon,
  Smile,
  Check,
  AlertTriangle,
  Loader2,
  Clock,
  Tag,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Minus,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  Link2,
  CheckSquare,
  Quote,
  Table,
  Code2,
  GitBranch,
  LayoutGrid,
  ChevronRight,
  PanelLeftOpen,
  X,
  RefreshCw,
} from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import ChartBuilderModal from './ChartBuilderModal';
import {
  COVER_PRESETS,
  EMOJI_PRESETS,
  resolveCoverStyle,
} from '../utils/frontmatter';

const HIGHLIGHT_COLORS = [
  { id: 'hl-yellow', label: 'Amarelo', dot: '#f59e0b' },
  { id: 'hl-green', label: 'Verde', dot: '#10b981' },
  { id: 'hl-blue', label: 'Azul', dot: '#0ea5e9' },
  { id: 'hl-pink', label: 'Rosa', dot: '#f43f5e' },
  { id: 'hl-purple', label: 'Roxo', dot: '#8b5cf6' },
  { id: 'hl-orange', label: 'Laranja', dot: '#f97316' },
];

const SLASH_ITEMS = [
  {
    id: 'h1',
    keywords: 'titulo h1 heading grande',
    label: 'Título 1',
    desc: 'Título principal de seção (#)',
    icon: Heading1,
    snippet: '# ',
  },
  {
    id: 'h2',
    keywords: 'titulo h2 heading medio subtitulo',
    label: 'Título 2',
    desc: 'Subtítulo de seção (##)',
    icon: Heading2,
    snippet: '## ',
  },
  {
    id: 'h3',
    keywords: 'titulo h3 heading pequeno',
    label: 'Título 3',
    desc: 'Título menor (###)',
    icon: Heading3,
    snippet: '### ',
  },
  {
    id: 'checklist',
    keywords: 'checklist tarefa todo lista',
    label: 'Lista de Tarefas (Checklist)',
    desc: 'Caixas interativas clicáveis',
    icon: CheckSquare,
    snippet: '- [ ] ',
  },
  {
    id: 'bullet',
    keywords: 'lista marcadores bullet topicos',
    label: 'Lista com Marcadores',
    desc: 'Lista simples de tópicos',
    icon: List,
    snippet: '- ',
  },
  {
    id: 'numbered',
    keywords: 'lista numerada passos ordem',
    label: 'Lista Numerada',
    desc: 'Lista ordenada (1, 2, 3...)',
    icon: ListOrdered,
    snippet: '1. ',
  },
  {
    id: 'quote',
    keywords: 'citacao quote frase destaque',
    label: 'Citação',
    desc: 'Destaca uma frase ou referência',
    icon: Quote,
    snippet: '> ',
  },
  {
    id: 'callout',
    keywords: 'callout alerta dica nota aviso',
    label: 'Bloco Callout (Destaque)',
    desc: 'Caixa colorida de Dica, Nota ou Alerta',
    icon: Quote,
    snippet: '> [!TIP]\n> **Dica:** Escreva seu destaque importante aqui.\n',
  },
  {
    id: 'chart',
    keywords: 'grafico chart barra linha pizza rosca radar',
    label: 'Gráfico Interativo (Chart.js)',
    desc: 'Barras, Linha, Área, Rosca, Pizza ou Radar',
    icon: BarChart3,
    action: 'openChartModal',
  },
  {
    id: 'kpi',
    keywords: 'kpi card metrica indicador numero',
    label: 'Cards de KPI / Métricas',
    desc: 'Painel com indicadores destacados',
    icon: LayoutGrid,
    snippet:
      '```kpi\n[\n  { "label": "Receita", "value": "R$ 48k", "delta": "+14%", "color": "emerald" },\n  { "label": "Usuários", "value": "1.240", "delta": "+8%", "color": "indigo" }\n]\n```\n',
  },
  {
    id: 'mermaid',
    keywords: 'diagrama mermaid fluxo fluxograma sequencia',
    label: 'Diagrama Mermaid',
    desc: 'Fluxogramas, sequências e mapas mentais',
    icon: GitBranch,
    snippet:
      '```mermaid\nflowchart LR\n    A["Início"] --> B["Processo"]\n    B --> C["Entrega"]\n```\n',
  },
  {
    id: 'table',
    keywords: 'tabela table coluna linha',
    label: 'Tabela Organizada',
    desc: 'Tabela Markdown estilizada',
    icon: Table,
    snippet:
      '| Coluna 1 | Coluna 2 | Status |\n| :--- | :--- | :--- |\n| Item A | Detalhe | ✅ Feito |\n| Item B | Detalhe | 🚀 Em progresso |\n',
  },
  {
    id: 'toggle',
    keywords: 'toggle expansivel recolhivel details',
    label: 'Bloco Expansível (Toggle)',
    desc: 'Conteúdo recolhível estilo Notion',
    icon: ChevronRight,
    snippet:
      '<details>\n<summary>Clique para expandir</summary>\n\nConteúdo oculto aqui...\n\n</details>\n',
  },
  {
    id: 'code',
    keywords: 'codigo code bloco javascript',
    label: 'Bloco de Código',
    desc: 'Trecho de código formatado',
    icon: Code2,
    snippet: '```javascript\nconsole.log("Olá, GitNotes!");\n```\n',
  },
  {
    id: 'divider',
    keywords: 'divisor linha separador hr',
    label: 'Linha Divisória',
    desc: 'Separa seções visualmente',
    icon: Minus,
    snippet: '\n---\n\n',
  },
];

export default function Editor({
  notePath,
  meta,
  body,
  saveStatus, // 'saved' | 'dirty' | 'saving' | 'conflict' | 'error'
  saveError,
  isFavorite,
  theme,
  viewMode,
  focusTitleToken,
  sidebarCollapsed,
  onExpandSidebar,
  onChangeViewMode,
  onChangeMeta,
  onChangeBody,
  onSave,
  onForceOverwrite,
  onReloadFromRemote,
  onToggleFavorite,
}) {
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [customCoverUrl, setCustomCoverUrl] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showChartModal, setShowChartModal] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState('');
  const [slashActiveIdx, setSlashActiveIdx] = useState(0);
  const [hasSelection, setHasSelection] = useState(false);
  const [showHighlightMenu, setShowHighlightMenu] = useState(false);

  const titleInputRef = useRef(null);
  const textareaRef = useRef(null);

  const filteredSlashItems = slashQuery
    ? SLASH_ITEMS.filter((item) => {
        const q = slashQuery.toLowerCase();
        return (
          item.label.toLowerCase().includes(q) ||
          (item.keywords || '').includes(q) ||
          item.desc.toLowerCase().includes(q)
        );
      })
    : SLASH_ITEMS;

  useEffect(() => {
    setShowCoverPicker(false);
    setShowEmojiPicker(false);
    setSlashOpen(false);
    setSlashQuery('');
    setHasSelection(false);
    setShowHighlightMenu(false);
  }, [notePath]);

  // Auto-focus title when creating a brand new page (Notion style)
  useEffect(() => {
    if (focusTitleToken > 0) {
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 20);
    }
  }, [focusTitleToken]);

  // Auto-grow textarea in single-pane Notion edit mode
  useEffect(() => {
    const el = textareaRef.current;
    if (!el || viewMode !== 'edit') return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 420)}px`;
  }, [body, viewMode, notePath]);

  const insertAtCursor = (snippet) => {
    const el = textareaRef.current;
    if (!el) {
      onChangeBody((body || '') + '\n' + snippet);
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const before = body.slice(0, start);
    const after = body.slice(end);
    const next = before + snippet + after;
    onChangeBody(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const wrapSelection = (prefix, suffix, placeholder = 'texto') => {
    const el = textareaRef.current;
    if (!el) {
      onChangeBody((body || '') + `${prefix}${placeholder}${suffix}`);
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const selected = body.slice(start, end);
    const inner = selected || placeholder;
    const next = body.slice(0, start) + prefix + inner + suffix + body.slice(end);
    onChangeBody(next);
    setShowHighlightMenu(false);
    setHasSelection(false);
    requestAnimationFrame(() => {
      el.focus();
      const selStart = start + prefix.length;
      const selEnd = selStart + inner.length;
      el.setSelectionRange(selStart, selEnd);
    });
  };

  const handleSelectionCheck = () => {
    const el = textareaRef.current;
    if (!el) return;
    setHasSelection(el.selectionEnd > el.selectionStart);
  };

  const handleTextareaChange = (e) => {
    const val = e.target.value;
    onChangeBody(val);
    const cursor = e.target.selectionStart;
    const lineStart = val.lastIndexOf('\n', cursor - 1) + 1;
    const currentLine = val.slice(lineStart, cursor);
    const slashMatch = currentLine.match(/^\/([a-zA-Z0-9À-ÿ]*)$/);
    if (slashMatch) {
      setSlashOpen(true);
      setSlashQuery(slashMatch[1] || '');
      setSlashActiveIdx(0);
    } else {
      setSlashOpen(false);
      setSlashQuery('');
    }
  };

  const handleSlashSelect = (item) => {
    setSlashOpen(false);
    setSlashQuery('');
    const el = textareaRef.current;
    if (el) {
      const cursor = el.selectionStart;
      const lineStart = body.lastIndexOf('\n', cursor - 1) + 1;
      const currentLine = body.slice(lineStart, cursor);
      if (currentLine.startsWith('/')) {
        const before = body.slice(0, lineStart);
        const after = body.slice(cursor);
        if (item.action === 'openChartModal') {
          onChangeBody(before + after);
          setShowChartModal(true);
          return;
        }
        const next = before + item.snippet + after;
        onChangeBody(next);
        requestAnimationFrame(() => {
          el.focus();
          const pos = before.length + item.snippet.length;
          el.setSelectionRange(pos, pos);
        });
        return;
      }
    }
    if (item.action === 'openChartModal') {
      setShowChartModal(true);
    } else if (item.snippet) {
      insertAtCursor(item.snippet);
    }
  };

  const handleEditorKeyDown = (e) => {
    if (slashOpen && filteredSlashItems.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashActiveIdx((prev) => (prev + 1) % filteredSlashItems.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashActiveIdx(
          (prev) => (prev - 1 + filteredSlashItems.length) % filteredSlashItems.length
        );
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSlashSelect(filteredSlashItems[slashActiveIdx] || filteredSlashItems[0]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setSlashOpen(false);
        return;
      }
    }

    // Inline formatting shortcuts (Notion style)
    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase();
      if (key === 'b') {
        e.preventDefault();
        wrapSelection('**', '**', 'negrito');
      } else if (key === 'i') {
        e.preventDefault();
        wrapSelection('*', '*', 'itálico');
      } else if (key === 'u') {
        e.preventDefault();
        wrapSelection('<u>', '</u>', 'sublinhado');
      } else if (key === 'e') {
        e.preventDefault();
        wrapSelection('`', '`', 'código');
      } else if (e.shiftKey && key === 'h') {
        e.preventDefault();
        wrapSelection('<mark class="hl-yellow">', '</mark>', 'destaque');
      }
    }
  };

  const handleToggleCheckbox = (checkboxIndex) => {
    let seen = 0;
    const updated = body.replace(
      /^(\s*[-*+]\s+\[)([ xX])(\])/gm,
      (full, prefix, mark, suffix) => {
        if (seen === checkboxIndex) {
          seen++;
          return `${prefix}${mark === ' ' ? 'x' : ' '}${suffix}`;
        }
        seen++;
        return full;
      }
    );
    if (updated !== body) {
      onChangeBody(updated);
    }
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    const t = tagInput.trim();
    if (!t) return;
    if (!(meta.tags || []).includes(t)) {
      onChangeMeta({ ...meta, tags: [...(meta.tags || []), t] });
    }
    setTagInput('');
    setShowTagInput(false);
  };

  const handleRemoveTag = (tagToRemove) => {
    onChangeMeta({
      ...meta,
      tags: (meta.tags || []).filter((t) => t !== tagToRemove),
    });
  };

  const coverStyle = resolveCoverStyle(meta.cover);
  const pathParts = (notePath || '').split('/');

  return (
    <div className="flex-1 flex flex-col h-screen min-w-0 bg-white dark:bg-[#191919]">
      {/* Top Bar */}
      <header className="h-12 px-4 flex items-center justify-between gap-2 border-b border-neutral-200/80 dark:border-neutral-800 shrink-0 bg-white/90 dark:bg-[#191919]/90 backdrop-blur-sm z-20">
        <div className="flex items-center gap-2 min-w-0">
          {sidebarCollapsed && (
            <button
              type="button"
              onClick={onExpandSidebar}
              title="Mostrar barra lateral"
              className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <PanelLeftOpen size={16} />
            </button>
          )}
          <div className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400 truncate">
            {pathParts.map((part, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="opacity-40">/</span>}
                <span
                  className={
                    i === pathParts.length - 1
                      ? 'font-medium text-neutral-800 dark:text-neutral-200 truncate'
                      : 'truncate'
                  }
                >
                  {part.replace(/\.md$/i, '')}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Save Status Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300">
            {saveStatus === 'saving' && (
              <>
                <Loader2 size={12} className="animate-spin text-indigo-500" />
                <span>Salvando...</span>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <Check size={12} className="text-emerald-500" />
                <span>Salvo</span>
              </>
            )}
            {saveStatus === 'dirty' && (
              <>
                <Clock size={12} className="text-amber-500" />
                <span>Não salvo</span>
              </>
            )}
            {saveStatus === 'conflict' && (
              <>
                <AlertTriangle size={12} className="text-rose-500" />
                <span className="text-rose-600 dark:text-rose-400 font-medium">Conflito</span>
              </>
            )}
            {saveStatus === 'error' && (
              <>
                <AlertTriangle size={12} className="text-rose-500" />
                <span className="text-rose-600 dark:text-rose-400">Erro</span>
              </>
            )}
          </div>

          {/* Add Chart shortcut */}
          <button
            type="button"
            onClick={() => {
              if (viewMode === 'read') onChangeViewMode('edit');
              setShowChartModal(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition-colors"
            title="Inserir Gráfico Interativo"
          >
            <BarChart3 size={14} />
            <span className="hidden md:inline">+ Gráfico</span>
          </button>

          {/* View Mode Switcher */}
          <div className="flex items-center rounded-lg p-0.5 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/70 dark:border-neutral-700/70">
            {[
              { id: 'edit', icon: Edit3, label: 'Editar' },
              { id: 'read', icon: Eye, label: 'Leitura' },
              { id: 'split', icon: Columns2, label: 'Dividido' },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeViewMode(m.id)}
                  title={m.label}
                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                    viewMode === m.id
                      ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                  }`}
                >
                  <Icon size={13} />
                  <span className="hidden lg:inline">{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Favorite */}
          <button
            type="button"
            onClick={onToggleFavorite}
            title={isFavorite ? 'Remover dos favoritos' : 'Favoritar página'}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <Star
              size={16}
              className={isFavorite ? 'text-amber-500 fill-amber-500' : ''}
            />
          </button>

          {/* Save Now */}
          <button
            type="button"
            onClick={onSave}
            disabled={saveStatus === 'saving'}
            title="Salvar agora (Ctrl+S)"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <Save size={13} />
            <span className="hidden sm:inline">Salvar</span>
          </button>
        </div>
      </header>

      {/* Conflict or Error Banner */}
      {saveStatus === 'conflict' && (
        <div className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/50 border-b border-rose-200 dark:border-rose-800 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-800 dark:text-rose-200">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} className="shrink-0" />
            <span>
              <strong>Conflito detectado (409):</strong> esta página foi editada por outra pessoa ou aba no GitHub.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReloadFromRemote}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-rose-300 dark:border-rose-700 font-medium hover:bg-rose-100 dark:hover:bg-rose-900/40"
            >
              <RefreshCw size={12} /> Recarregar versão remota
            </button>
            <button
              type="button"
              onClick={onForceOverwrite}
              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-medium hover:bg-rose-500"
            >
              Sobrescrever com minha versão
            </button>
          </div>
        </div>
      )}

      {saveStatus === 'error' && saveError && (
        <div className="px-4 py-2 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          Erro ao salvar: {saveError}
        </div>
      )}

      {/* Main Scrollable Document Area */}
      <div className="flex-1 overflow-y-auto">
        {/* Cover Banner */}
        {meta.cover && (
          <div
            className="relative w-full h-44 sm:h-52 group transition-all"
            style={coverStyle}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
            <div className="absolute bottom-3 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowCoverPicker((v) => !v)}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-black/60 hover:bg-black/75 text-white backdrop-blur-xs"
              >
                Trocar capa
              </button>
              <button
                type="button"
                onClick={() => onChangeMeta({ ...meta, cover: '' })}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-black/60 hover:bg-rose-600/90 text-white backdrop-blur-xs"
              >
                Remover
              </button>
            </div>
          </div>
        )}

        {/* Cover Picker Popover */}
        {showCoverPicker && (
          <div className="max-w-4xl mx-auto px-6 sm:px-10 mt-3">
            <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Escolher Banner / Capa
                </span>
                <button
                  type="button"
                  onClick={() => setShowCoverPicker(false)}
                  className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onChangeMeta({ ...meta, cover: preset.id });
                      setShowCoverPicker(false);
                    }}
                    className="h-12 rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700 hover:scale-[1.03] transition-transform relative group"
                    style={
                      preset.isImage
                        ? {
                            backgroundImage: `url("${preset.id}")`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : { backgroundImage: preset.style }
                    }
                    title={preset.label}
                  >
                    <span className="absolute inset-x-0 bottom-0 bg-black/45 text-[10px] text-white py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (customCoverUrl.trim()) {
                    onChangeMeta({ ...meta, cover: customCoverUrl.trim() });
                    setCustomCoverUrl('');
                    setShowCoverPicker(false);
                  }
                }}
                className="flex gap-2"
              >
                <input
                  value={customCoverUrl}
                  onChange={(e) => setCustomCoverUrl(e.target.value)}
                  placeholder="Ou cole a URL de qualquer imagem para o banner..."
                  className="flex-1 px-3 py-1.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  Aplicar URL
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Document Header (Icon, Title, Meta Controls) */}
        <div
          className={`mx-auto px-6 sm:px-12 ${
            viewMode === 'split' ? 'max-w-7xl' : 'max-w-3xl'
          }`}
        >
          <div className={meta.cover ? '-mt-9 relative z-10' : 'pt-10'}>
            {/* Emoji Icon */}
            <div className="relative inline-block">
              <button
                type="button"
                onClick={() => setShowEmojiPicker((v) => !v)}
                className="text-5xl leading-none p-2 rounded-2xl hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors bg-white/90 dark:bg-[#191919]/90 backdrop-blur-xs"
                title="Clique para trocar o ícone"
              >
                {meta.icon || '📄'}
              </button>
              {showEmojiPicker && (
                <div className="absolute left-0 top-full mt-2 z-30 p-3 w-72 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] shadow-xl grid grid-cols-6 gap-1">
                  {EMOJI_PRESETS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        onChangeMeta({ ...meta, icon: emoji });
                        setShowEmojiPicker(false);
                      }}
                      className="text-xl p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Subtle Notion-style quick controls (cleanly below cover/icon, never overlapping) */}
            <div className="flex items-center gap-1.5 mt-2 mb-1 text-xs text-neutral-400">
              {!meta.cover && (
                <button
                  type="button"
                  onClick={() => setShowCoverPicker((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
                >
                  <ImageIcon size={13} /> Adicionar capa
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowEmojiPicker((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
              >
                <Smile size={13} /> Trocar ícone
              </button>
              <button
                type="button"
                onClick={() => setShowTagInput((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
              >
                <Tag size={13} /> Adicionar tag
              </button>
            </div>

            {/* Editable Title */}
            <input
              ref={titleInputRef}
              value={meta.title || ''}
              onChange={(e) => onChangeMeta({ ...meta, title: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  textareaRef.current?.focus();
                }
              }}
              placeholder="Sem título"
              className="w-full mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight bg-transparent outline-none text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-300 dark:placeholder:text-neutral-700"
            />

            {/* Tags & Metadata row */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              {(meta.tags || []).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-rose-500"
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}

              {showTagInput && (
                <form onSubmit={handleAddTag} className="inline-flex">
                  <input
                    autoFocus
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onBlur={() => setShowTagInput(false)}
                    placeholder="nova-tag + Enter"
                    className="px-2 py-0.5 rounded-full text-xs bg-neutral-100 dark:bg-neutral-800 border border-indigo-400 outline-none w-32"
                  />
                </form>
              )}

              {meta.updatedBy && (
                <span className="ml-auto text-[11px] opacity-75">
                  Atualizado por <strong>{meta.updatedBy}</strong>
                  {meta.updatedAt ? ` em ${meta.updatedAt}` : ''}
                </span>
              )}
            </div>
          </div>

          {/* Formatting Toolbar (shown in Edit or Split mode) */}
          {viewMode !== 'read' && (
            <div className="mt-5 mb-3 flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-neutral-100/80 dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-neutral-800 relative">
              {/* Inline Phrase Formatting (Notion style) */}
              <button
                type="button"
                onClick={() => wrapSelection('**', '**', 'negrito')}
                className="p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800"
                title="Negrito (Ctrl+B)"
              >
                <Bold size={14} />
              </button>
              <button
                type="button"
                onClick={() => wrapSelection('*', '*', 'itálico')}
                className="p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800"
                title="Itálico (Ctrl+I)"
              >
                <Italic size={14} />
              </button>
              <button
                type="button"
                onClick={() => wrapSelection('<u>', '</u>', 'sublinhado')}
                className="p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800"
                title="Sublinhado (Ctrl+U)"
              >
                <Underline size={14} />
              </button>
              <button
                type="button"
                onClick={() => wrapSelection('~~', '~~', 'tachado')}
                className="p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800"
                title="Tachado"
              >
                <Strikethrough size={14} />
              </button>
              <button
                type="button"
                onClick={() => wrapSelection('`', '`', 'código')}
                className="p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800"
                title="Código inline (Ctrl+E)"
              >
                <Code2 size={14} />
              </button>
              <button
                type="button"
                onClick={() => wrapSelection('[', '](https://)', 'link')}
                className="p-1.5 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800"
                title="Inserir Link"
              >
                <Link2 size={14} />
              </button>

              {/* Highlight Color Picker */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowHighlightMenu((v) => !v)}
                  className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
                  title="Marcar frase com cor (Ctrl+Shift+H)"
                >
                  <Highlighter size={14} className="text-amber-500" />
                  <span className="hidden sm:inline">Marcar</span>
                </button>
                {showHighlightMenu && (
                  <div className="absolute left-0 top-full mt-1.5 z-30 p-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#242424] shadow-xl flex items-center gap-1.5">
                    {HIGHLIGHT_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          wrapSelection(`<mark class="${c.id}">`, '</mark>', 'frase marcada')
                        }
                        title={`Marcar em ${c.label}`}
                        className="w-5 h-5 rounded-full hover:scale-115 transition-transform border border-black/10"
                        style={{ backgroundColor: c.dot }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <span className="h-4 w-px bg-neutral-300 dark:bg-neutral-700 mx-0.5" />

              {/* Block Inserts */}
              <button
                type="button"
                onClick={() => insertAtCursor('\n## Título\n')}
                className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
                title="Título H2"
              >
                <Heading2 size={14} /> H2
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('\n- [ ] Nova tarefa\n')}
                className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
                title="Checklist"
              >
                <CheckSquare size={14} /> Checklist
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor('\n> [!TIP]\n> **Dica:** Escreva seu destaque aqui.\n')
                }
                className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
                title="Callout"
              >
                <Quote size={14} /> Callout
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor(
                    '\n```kpi\n[\n  { "label": "Indicador", "value": "98%", "delta": "+5%", "color": "emerald" }\n]\n```\n'
                  )
                }
                className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
                title="Cards KPI"
              >
                <LayoutGrid size={14} /> KPI
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor(
                    '\n```mermaid\nflowchart LR\n    A["Ideia"] --> B["Execução"] --> C["Sucesso"]\n```\n'
                  )
                }
                className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
                title="Diagrama Mermaid"
              >
                <GitBranch size={14} /> Diagrama
              </button>
              <button
                type="button"
                onClick={() => setShowChartModal(true)}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1 ml-auto"
              >
                <BarChart3 size={14} /> Inserir Gráfico
              </button>
            </div>
          )}

          {/* Floating Bubble Bar when text is selected (Notion style) */}
          {viewMode !== 'read' && hasSelection && (
            <div className="mb-2 inline-flex flex-wrap items-center gap-1 px-2 py-1 rounded-xl bg-neutral-900 dark:bg-[#2a2a2a] text-white border border-neutral-700 shadow-lg text-xs">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 px-1">
                Marcar seleção:
              </span>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  wrapSelection('**', '**');
                }}
                className="p-1 rounded hover:bg-white/15"
                title="Negrito"
              >
                <Bold size={13} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  wrapSelection('*', '*');
                }}
                className="p-1 rounded hover:bg-white/15"
                title="Itálico"
              >
                <Italic size={13} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  wrapSelection('<u>', '</u>');
                }}
                className="p-1 rounded hover:bg-white/15"
                title="Sublinhado"
              >
                <Underline size={13} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  wrapSelection('~~', '~~');
                }}
                className="p-1 rounded hover:bg-white/15"
                title="Tachado"
              >
                <Strikethrough size={13} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  wrapSelection('`', '`');
                }}
                className="p-1 rounded hover:bg-white/15"
                title="Código"
              >
                <Code2 size={13} />
              </button>
              <span className="h-3.5 w-px bg-neutral-700 mx-0.5" />
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    wrapSelection(`<mark class="${c.id}">`, '</mark>');
                  }}
                  title={`Destacar em ${c.label}`}
                  className="w-4 h-4 rounded-full hover:scale-115 transition-transform"
                  style={{ backgroundColor: c.dot }}
                />
              ))}
            </div>
          )}

          {/* Body: Single-pane Notion Edit / Read / Split (fallback) */}
          <div
            className={`mt-4 pb-28 ${
              viewMode === 'split' ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 items-start' : ''
            }`}
          >
            {(viewMode === 'edit' || viewMode === 'split') && (
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={body}
                  onChange={handleTextareaChange}
                  onKeyDown={handleEditorKeyDown}
                  onSelect={handleSelectionCheck}
                  onMouseUp={handleSelectionCheck}
                  onKeyUp={handleSelectionCheck}
                  placeholder="Comece a escrever ou digite / para inserir títulos, blocos, gráficos, KPIs e diagramas..."
                  className={
                    viewMode === 'edit'
                      ? 'w-full min-h-[55vh] py-2 bg-transparent border-0 text-[15.5px] leading-relaxed outline-none resize-none text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-600'
                      : 'w-full min-h-[58vh] p-4 rounded-2xl bg-neutral-50/80 dark:bg-[#202020] border border-neutral-200/80 dark:border-neutral-800 text-sm font-mono leading-relaxed outline-none focus:border-indigo-500/70 resize-y text-neutral-800 dark:text-neutral-200'
                  }
                />

                {/* Slash Command Popover */}
                {slashOpen && filteredSlashItems.length > 0 && (
                  <div className="absolute left-0 top-12 z-30 w-80 max-h-96 overflow-y-auto rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#242424] shadow-2xl p-1.5 space-y-0.5">
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center justify-between">
                      <span>Inserir Bloco</span>
                      {slashQuery && <span className="font-mono">/{slashQuery}</span>}
                    </div>
                    {filteredSlashItems.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setSlashActiveIdx(idx)}
                          onClick={() => handleSlashSelect(item)}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors ${
                            idx === slashActiveIdx
                              ? 'bg-indigo-500/12'
                              : 'hover:bg-indigo-500/10'
                          }`}
                        >
                          <div className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400">
                            <Icon size={15} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-100">
                              {item.label}
                            </div>
                            <div className="text-[11px] text-neutral-500 truncate">
                              {item.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {(viewMode === 'read' || viewMode === 'split') && (
              <div
                className={
                  viewMode === 'split'
                    ? 'p-5 rounded-2xl border border-neutral-200/70 dark:border-neutral-800/90 bg-white dark:bg-[#1c1c1c] min-h-[58vh]'
                    : ''
                }
              >
                <MarkdownRenderer
                  content={body}
                  theme={theme}
                  onToggleCheckbox={handleToggleCheckbox}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visual Chart Builder Modal */}
      <ChartBuilderModal
        isOpen={showChartModal}
        theme={theme}
        onClose={() => setShowChartModal(false)}
        onInsert={(block) => insertAtCursor(block)}
      />
    </div>
  );
}
