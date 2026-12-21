import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle, Color } from '@tiptap/extension-text-style';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code2,
  Highlighter,
  Link2,
  Heading1,
  Heading2,
  Heading3,
  CheckSquare,
  List,
  ListOrdered,
  Quote,
  BarChart3,
  LayoutGrid,
  GitBranch,
  Table as TableIcon,
  Minus,
  Type,
  Sparkles,
} from 'lucide-react';
import {
  ChartBlockExtension,
  KpiBlockExtension,
  MermaidBlockExtension,
  CalloutExtension,
} from '../editor/CustomBlocks';
import { NotionCodeBlock } from '../editor/CodeBlockNode';
import { bodyToEditorHtml, editorHtmlToStorageBody } from '../utils/contentCodec';

const TEXT_COLORS = [
  { label: 'Padrão', value: '' },
  { label: 'Cinza', value: '#737373' },
  { label: 'Vermelho', value: '#ef4444' },
  { label: 'Laranja', value: '#f97316' },
  { label: 'Amarelo', value: '#eab308' },
  { label: 'Verde', value: '#10b981' },
  { label: 'Azul', value: '#3b82f6' },
  { label: 'Roxo', value: '#8b5cf6' },
  { label: 'Rosa', value: '#ec4899' },
];

const HIGHLIGHT_COLORS = [
  { label: 'Sem destaque', value: '', dot: 'transparent' },
  { label: 'Amarelo', value: 'rgba(250, 204, 21, 0.35)', dot: '#facc15' },
  { label: 'Verde', value: 'rgba(52, 211, 153, 0.32)', dot: '#34d399' },
  { label: 'Azul', value: 'rgba(56, 189, 248, 0.32)', dot: '#38bdf8' },
  { label: 'Rosa', value: 'rgba(251, 113, 133, 0.32)', dot: '#fb7185' },
  { label: 'Roxo', value: 'rgba(167, 139, 250, 0.32)', dot: '#a78bfa' },
  { label: 'Laranja', value: 'rgba(251, 146, 60, 0.32)', dot: '#fb923c' },
];

const DEFAULT_KPI_JSON = JSON.stringify(
  [
    { label: 'Documentos', value: '24', delta: '+18%', color: 'indigo' },
    { label: 'Equipe', value: '5', delta: 'Ativa', color: 'emerald' },
    { label: 'Entregas', value: '94%', delta: '+6%', color: 'amber' },
    { label: 'Gráficos', value: '∞', delta: 'Ilimitados', color: 'rose' },
  ],
  null,
  2
);

const DEFAULT_MERMAID = `flowchart LR
    A["Ideia"] --> B["Documentação"]
    B --> C["Entrega"]`;

const SLASH_ITEMS = [
  {
    id: 'h1',
    keywords: 'titulo h1 heading grande cabecalho',
    label: 'Título 1',
    desc: 'Título grande de seção',
    icon: Heading1,
    run: (ed) => ed.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    id: 'h2',
    keywords: 'titulo h2 heading medio subtitulo',
    label: 'Título 2',
    desc: 'Subtítulo de seção',
    icon: Heading2,
    run: (ed) => ed.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    id: 'h3',
    keywords: 'titulo h3 heading pequeno',
    label: 'Título 3',
    desc: 'Título menor',
    icon: Heading3,
    run: (ed) => ed.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    id: 'checklist',
    keywords: 'checklist tarefa todo lista caixa',
    label: 'Lista de Tarefas',
    desc: 'Caixas interativas clicáveis',
    icon: CheckSquare,
    run: (ed) => ed.chain().focus().toggleTaskList().run(),
  },
  {
    id: 'bullet',
    keywords: 'lista marcadores bullet topicos',
    label: 'Lista com Marcadores',
    desc: 'Lista simples de tópicos',
    icon: List,
    run: (ed) => ed.chain().focus().toggleBulletList().run(),
  },
  {
    id: 'ordered',
    keywords: 'lista numerada passos ordem',
    label: 'Lista Numerada',
    desc: 'Lista ordenada (1, 2, 3...)',
    icon: ListOrdered,
    run: (ed) => ed.chain().focus().toggleOrderedList().run(),
  },
  {
    id: 'callout',
    keywords: 'callout destaque dica nota aviso',
    label: 'Bloco Callout',
    desc: 'Caixa colorida de destaque',
    icon: Sparkles,
    run: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent({
          type: 'callout',
          attrs: { kind: 'TIP' },
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Escreva seu destaque aqui...' }] }],
        })
        .run(),
  },
  {
    id: 'quote',
    keywords: 'citacao quote frase',
    label: 'Citação',
    desc: 'Destaca uma frase ou referência',
    icon: Quote,
    run: (ed) => ed.chain().focus().toggleBlockquote().run(),
  },
  {
    id: 'chart',
    keywords: 'grafico chart barra linha pizza rosca radar',
    label: 'Gráfico Interativo',
    desc: 'Barras, Linha, Área, Rosca, Pizza ou Radar',
    icon: BarChart3,
    action: 'openChartModal',
  },
  {
    id: 'kpi',
    keywords: 'kpi card metrica indicador numero',
    label: 'Cards de KPI',
    desc: 'Painel de métricas com transparência',
    icon: LayoutGrid,
    run: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent([
          { type: 'kpiBlock', attrs: { config: DEFAULT_KPI_JSON } },
          { type: 'paragraph' },
        ])
        .run(),
  },
  {
    id: 'mermaid',
    keywords: 'diagrama mermaid fluxo fluxograma sequencia',
    label: 'Diagrama Mermaid',
    desc: 'Fluxogramas, sequências e mapas mentais',
    icon: GitBranch,
    run: (ed) =>
      ed
        .chain()
        .focus()
        .insertContent([
          { type: 'mermaidBlock', attrs: { code: DEFAULT_MERMAID } },
          { type: 'paragraph' },
        ])
        .run(),
  },
  {
    id: 'table',
    keywords: 'tabela table coluna linha',
    label: 'Tabela',
    desc: 'Tabela editável 3x3',
    icon: TableIcon,
    run: (ed) =>
      ed.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    id: 'code',
    keywords: 'codigo code bloco javascript',
    label: 'Bloco de Código',
    desc: 'Trecho de código formatado',
    icon: Code2,
    run: (ed) => ed.chain().focus().toggleCodeBlock().run(),
  },
  {
    id: 'divider',
    keywords: 'divisor linha separador hr',
    label: 'Linha Divisória',
    desc: 'Separa seções visualmente',
    icon: Minus,
    run: (ed) => ed.chain().focus().setHorizontalRule().run(),
  },
];

const NotionEditor = forwardRef(function NotionEditor(
  { docId, initialBody, onChangeBody, onOpenChartModal },
  ref
) {
  const containerRef = useRef(null);
  const lastDocIdRef = useRef(docId);

  const [bubble, setBubble] = useState({ visible: false, top: 0, left: 0 });
  const [bubblePanel, setBubblePanel] = useState(null);

  const [slash, setSlash] = useState({
    open: false,
    query: '',
    range: null,
    top: 0,
    left: 0,
    activeIdx: 0,
  });

  const slashRef = useRef(slash);
  slashRef.current = slash;

  const filteredSlash = slash.query
    ? SLASH_ITEMS.filter((item) => {
        const q = slash.query.toLowerCase();
        return (
          item.label.toLowerCase().includes(q) ||
          item.keywords.includes(q) ||
          item.desc.toLowerCase().includes(q)
        );
      })
    : SLASH_ITEMS;

  const filteredSlashRef = useRef(filteredSlash);
  filteredSlashRef.current = filteredSlash;

  const executeSlashItem = (item, ed) => {
    const activeSlash = slashRef.current;
    if (activeSlash.range && ed) {
      ed.chain().focus().deleteRange(activeSlash.range).run();
    }
    setSlash((s) => ({ ...s, open: false, query: '', range: null }));
    if (item.action === 'openChartModal') {
      onOpenChartModal?.();
      return;
    }
    if (item.run && ed) {
      item.run(ed);
    }
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: false,
      }),
      NotionCodeBlock,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder: 'Digite "/" para comandos (títulos, gráficos, KPIs, listas) ou comece a escrever...',
      }),
      ChartBlockExtension,
      KpiBlockExtension,
      MermaidBlockExtension,
      CalloutExtension,
    ],
    content: bodyToEditorHtml(initialBody),
    editorProps: {
      handleKeyDown: (view, event) => {
        const st = slashRef.current;
        const items = filteredSlashRef.current;
        if (!st.open) return false;

        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setSlash((s) => ({
            ...s,
            activeIdx: items.length ? (s.activeIdx + 1) % items.length : 0,
          }));
          return true;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          setSlash((s) => ({
            ...s,
            activeIdx: items.length ? (s.activeIdx - 1 + items.length) % items.length : 0,
          }));
          return true;
        }
        if (event.key === 'Enter') {
          if (items.length > 0) {
            event.preventDefault();
            const chosen = items[st.activeIdx] || items[0];
            executeSlashItem(chosen, editorRef.current);
            return true;
          }
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          setSlash((s) => ({ ...s, open: false, query: '', range: null }));
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChangeBody(editorHtmlToStorageBody(ed.getHTML()));
      detectSlash(ed);
    },
    onSelectionUpdate: ({ editor: ed }) => {
      updateBubbleMenu(ed);
      detectSlash(ed);
    },
    onBlur: () => {
      setTimeout(() => {
        if (!containerRef.current?.contains(document.activeElement)) {
          setBubble((b) => ({ ...b, visible: false }));
          setBubblePanel(null);
        }
      }, 150);
    },
  });

  const editorRef = useRef(editor);
  editorRef.current = editor;

  useEffect(() => {
    if (!editor) return;
    if (lastDocIdRef.current !== docId) {
      lastDocIdRef.current = docId;
      editor.commands.setContent(bodyToEditorHtml(initialBody), false);
      setBubble({ visible: false, top: 0, left: 0 });
      setSlash({ open: false, query: '', range: null, top: 0, left: 0, activeIdx: 0 });
    }
  }, [docId, initialBody, editor]);

  function detectSlash(ed) {
    if (!ed || !containerRef.current) return;
    const { from, empty } = ed.state.selection;
    if (!empty) {
      setSlash((s) => (s.open ? { ...s, open: false, query: '', range: null } : s));
      return;
    }
    const $from = ed.state.selection.$from;
    const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, '\ufffc');
    const match = textBefore.match(/(?:^|\s)\/([a-zA-Z0-9À-ÿ]*)$/);

    if (match) {
      const query = match[1] || '';
      const slashStart = from - query.length - 1;
      try {
        const coords = ed.view.coordsAtPos(from);
        const box = containerRef.current.getBoundingClientRect();
        setSlash({
          open: true,
          query,
          range: { from: slashStart, to: from },
          top: coords.bottom - box.top + 8,
          left: Math.max(0, Math.min(coords.left - box.left, box.width - 320)),
          activeIdx: 0,
        });
      } catch {

      }
    } else {
      setSlash((s) => (s.open ? { ...s, open: false, query: '', range: null } : s));
    }
  }

  function updateBubbleMenu(ed) {
    if (!ed || !containerRef.current) return;
    const { from, to, empty } = ed.state.selection;
    if (empty || from === to) {
      setBubble((b) => (b.visible ? { ...b, visible: false } : b));
      setBubblePanel(null);
      return;
    }
    const selectedText = ed.state.doc.textBetween(from, to, ' ').trim();
    if (!selectedText) {
      setBubble((b) => (b.visible ? { ...b, visible: false } : b));
      return;
    }
    try {
      const startCoords = ed.view.coordsAtPos(from);
      const endCoords = ed.view.coordsAtPos(to);
      const box = containerRef.current.getBoundingClientRect();
      const midX = (startCoords.left + endCoords.right) / 2 - box.left;
      const topY = Math.min(startCoords.top, endCoords.top) - box.top - 50;
      setBubble({
        visible: true,
        top: Math.max(-44, topY),
        left: Math.max(12, Math.min(midX - 165, box.width - 350)),
      });
    } catch {

    }
  }

  useImperativeHandle(
    ref,
    () => ({
      focusStart: () => {
        editor?.chain().focus('start').run();
      },
      insertChart: (configJson) => {
        editor
          ?.chain()
          .focus()
          .insertContent([
            { type: 'chartBlock', attrs: { config: configJson } },
            { type: 'paragraph' },
          ])
          .run();
      },
      insertKpi: () => {
        editor
          ?.chain()
          .focus()
          .insertContent([
            { type: 'kpiBlock', attrs: { config: DEFAULT_KPI_JSON } },
            { type: 'paragraph' },
          ])
          .run();
      },
      insertMermaid: () => {
        editor
          ?.chain()
          .focus()
          .insertContent([
            { type: 'mermaidBlock', attrs: { code: DEFAULT_MERMAID } },
            { type: 'paragraph' },
          ])
          .run();
      },
      insertCallout: () => {
        editor
          ?.chain()
          .focus()
          .insertContent({
            type: 'callout',
            attrs: { kind: 'TIP' },
            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Escreva seu destaque aqui...' }] }],
          })
          .run();
      },
      toggleHeading: (level) => {
        editor?.chain().focus().toggleHeading({ level }).run();
      },
      toggleTaskList: () => {
        editor?.chain().focus().toggleTaskList().run();
      },
      toggleCodeBlock: () => {
        editor?.chain().focus().toggleCodeBlock().run();
      },
    }),
    [editor]
  );

  const handleSetLink = () => {
    if (!editor) return;
    const prev = editor.getAttributes('link').href || '';
    const url = window.prompt('URL do link:', prev || 'https://');
    if (url === null) return;
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  };

  if (!editor) return null;

  return (
    <div ref={containerRef} className="relative notion-editor-content">

      {bubble.visible && (
        <div
          style={{ top: bubble.top, left: bubble.left }}
          className="absolute z-40 flex flex-col items-start gap-1.5"
        >
          <div className="flex items-center gap-0.5 px-1.5 py-1 rounded-xl bg-neutral-900 dark:bg-[#2a2a2a] text-white border border-neutral-700/90 shadow-2xl">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                editor.chain().focus().toggleHeading({ level: 1 }).run();
              }}
              className={`px-1.5 py-1 rounded-lg text-xs font-bold hover:bg-white/15 ${
                editor.isActive('heading', { level: 1 }) ? 'bg-indigo-500/40 text-indigo-200' : ''
              }`}
              title="Título 1 (H1)"
            >
              H1
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                editor.chain().focus().toggleHeading({ level: 2 }).run();
              }}
              className={`px-1.5 py-1 rounded-lg text-xs font-bold hover:bg-white/15 ${
                editor.isActive('heading', { level: 2 }) ? 'bg-indigo-500/40 text-indigo-200' : ''
              }`}
              title="Título 2 (H2)"
            >
              H2
            </button>
            <span className="h-4 w-px bg-neutral-700 mx-0.5" />
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                editor.chain().focus().toggleBold().run();
              }}
              className={`p-1.5 rounded-lg hover:bg-white/15 ${
                editor.isActive('bold') ? 'bg-indigo-500/40 text-indigo-200' : ''
              }`}
              title="Negrito (Ctrl+B)"
            >
              <Bold size={14} />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                editor.chain().focus().toggleItalic().run();
              }}
              className={`p-1.5 rounded-lg hover:bg-white/15 ${
                editor.isActive('italic') ? 'bg-indigo-500/40 text-indigo-200' : ''
              }`}
              title="Itálico (Ctrl+I)"
            >
              <Italic size={14} />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                editor.chain().focus().toggleUnderline().run();
              }}
              className={`p-1.5 rounded-lg hover:bg-white/15 ${
                editor.isActive('underline') ? 'bg-indigo-500/40 text-indigo-200' : ''
              }`}
              title="Sublinhado (Ctrl+U)"
            >
              <UnderlineIcon size={14} />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                editor.chain().focus().toggleStrike().run();
              }}
              className={`p-1.5 rounded-lg hover:bg-white/15 ${
                editor.isActive('strike') ? 'bg-indigo-500/40 text-indigo-200' : ''
              }`}
              title="Tachado"
            >
              <Strikethrough size={14} />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                editor.chain().focus().toggleCode().run();
              }}
              className={`p-1.5 rounded-lg hover:bg-white/15 ${
                editor.isActive('code') ? 'bg-indigo-500/40 text-indigo-200' : ''
              }`}
              title="Código inline"
            >
              <Code2 size={14} />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleSetLink();
              }}
              className={`p-1.5 rounded-lg hover:bg-white/15 ${
                editor.isActive('link') ? 'bg-indigo-500/40 text-indigo-200' : ''
              }`}
              title="Adicionar Link"
            >
              <Link2 size={14} />
            </button>

            <span className="h-4 w-px bg-neutral-700 mx-0.5" />

            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setBubblePanel((p) => (p === 'color' ? null : 'color'));
              }}
              className={`p-1.5 rounded-lg hover:bg-white/15 flex items-center ${
                bubblePanel === 'color' ? 'bg-white/20' : ''
              }`}
              title="Cor do texto"
            >
              <Type size={14} />
            </button>

            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setBubblePanel((p) => (p === 'highlight' ? null : 'highlight'));
              }}
              className={`p-1.5 rounded-lg hover:bg-white/15 flex items-center ${
                bubblePanel === 'highlight' || editor.isActive('highlight')
                  ? 'bg-amber-500/30 text-amber-300'
                  : ''
              }`}
              title="Grifar / Marca-texto"
            >
              <Highlighter size={14} />
            </button>
          </div>

          {bubblePanel === 'color' && (
            <div className="p-2 rounded-xl bg-neutral-900 dark:bg-[#2a2a2a] border border-neutral-700 shadow-2xl flex items-center gap-1.5">
              <span className="text-[10px] text-neutral-400 px-1">Cor:</span>
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!c.value) editor.chain().focus().unsetColor().run();
                    else editor.chain().focus().setColor(c.value).run();
                    setBubblePanel(null);
                  }}
                  title={c.label}
                  className="w-5 h-5 rounded-full border border-white/20 hover:scale-115 transition-transform flex items-center justify-center text-[10px] font-bold"
                  style={{
                    backgroundColor: c.value || '#262626',
                    color: '#fff',
                  }}
                >
                  {!c.value ? 'A' : ''}
                </button>
              ))}
            </div>
          )}

          {bubblePanel === 'highlight' && (
            <div className="p-2 rounded-xl bg-neutral-900 dark:bg-[#2a2a2a] border border-neutral-700 shadow-2xl flex items-center gap-1.5">
              <span className="text-[10px] text-neutral-400 px-1">Grifar:</span>
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (!c.value) editor.chain().focus().unsetHighlight().run();
                    else editor.chain().focus().toggleHighlight({ color: c.value }).run();
                    setBubblePanel(null);
                  }}
                  title={c.label}
                  className="w-5 h-5 rounded-full border border-white/25 hover:scale-115 transition-transform flex items-center justify-center text-[10px] text-neutral-300"
                  style={{ backgroundColor: c.dot }}
                >
                  {!c.value ? '×' : ''}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {slash.open && filteredSlash.length > 0 && (
        <div
          style={{ top: slash.top, left: slash.left }}
          className="absolute z-40 w-80 max-h-96 overflow-y-auto rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#242424] shadow-2xl p-1.5 space-y-0.5"
        >
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center justify-between">
            <span>Inserir Bloco</span>
            {slash.query && <span className="font-mono">/{slash.query}</span>}
          </div>
          {filteredSlash.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setSlash((s) => ({ ...s, activeIdx: idx }))}
                onMouseDown={(e) => {
                  e.preventDefault();
                  executeSlashItem(item, editor);
                }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors ${
                  idx === slash.activeIdx ? 'bg-indigo-500/12' : 'hover:bg-indigo-500/10'
                }`}
              >
                <div className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400">
                  <Icon size={15} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-100">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-neutral-500 truncate">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
});

export default NotionEditor;
