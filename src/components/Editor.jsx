import React, { useState, useRef, useEffect } from 'react';
import {
  Save,
  Star,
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
  CheckSquare,
  Sparkles,
  Code2,
  GitBranch,
  LayoutGrid,
  PanelLeftOpen,
  X,
  RefreshCw,
} from 'lucide-react';
import NotionEditor from './NotionEditor';
import ChartBuilderModal from './ChartBuilderModal';
import {
  COVER_PRESETS,
  EMOJI_CATEGORIES,
  resolveCoverStyle,
} from '../utils/frontmatter';

export default function Editor({
  docId,
  notePath,
  meta,
  body,
  saveStatus,
  saveError,
  isFavorite,
  theme,
  focusTitleToken,
  sidebarCollapsed,
  onExpandSidebar,
  onChangeMeta,
  onTitleFocusChange,
  onTitleCommit,
  onChangeBody,
  onSave,
  onForceOverwrite,
  onReloadFromRemote,
  onToggleFavorite,
}) {
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [customCoverUrl, setCustomCoverUrl] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiCategory, setEmojiCategory] = useState('dev');
  const [customEmoji, setCustomEmoji] = useState('');
  const [showChartModal, setShowChartModal] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);

  const titleInputRef = useRef(null);
  const notionEditorRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const coverPickerRef = useRef(null);

  useEffect(() => {
    setShowCoverPicker(false);
    setShowEmojiPicker(false);
    setShowTagInput(false);
  }, [docId]);

  useEffect(() => {
    if (!showEmojiPicker && !showCoverPicker) return;

    const handleMouseDown = (e) => {
      if (
        showEmojiPicker &&
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(e.target)
      ) {
        setShowEmojiPicker(false);
      }
      if (
        showCoverPicker &&
        coverPickerRef.current &&
        !coverPickerRef.current.contains(e.target)
      ) {
        setShowCoverPicker(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowEmojiPicker(false);
        setShowCoverPicker(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showEmojiPicker, showCoverPicker]);

  useEffect(() => {
    if (focusTitleToken > 0) {
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 20);
    }
  }, [focusTitleToken]);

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

          <button
            type="button"
            onClick={() => setShowChartModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition-colors"
            title="Inserir Gráfico Interativo"
          >
            <BarChart3 size={14} />
            <span className="hidden md:inline">+ Gráfico</span>
          </button>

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

      <div className="flex-1 overflow-y-auto">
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

        {showCoverPicker && (
          <div ref={coverPickerRef} className="max-w-3xl mx-auto px-6 sm:px-12 mt-3 relative z-30">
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

        <div className="max-w-3xl mx-auto px-6 sm:px-12">
          <div className={meta.cover ? '-mt-9 relative z-10' : 'pt-10'}>
            <div ref={emojiPickerRef} className="relative inline-block">
              <button
                type="button"
                onClick={() => setShowEmojiPicker((v) => !v)}
                className="text-5xl leading-none p-2 rounded-2xl hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors bg-white/90 dark:bg-[#191919]/90 backdrop-blur-xs"
                title="Clique para trocar o ícone"
              >
                {meta.icon || '📄'}
              </button>
              {showEmojiPicker && (
                <div className="absolute left-0 top-full mt-2 z-40 p-3 w-80 sm:w-96 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] shadow-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Escolher Ícone
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onChangeMeta({ ...meta, icon: '' });
                          setShowEmojiPicker(false);
                        }}
                        className="px-2 py-0.5 rounded-md text-[11px] text-neutral-400 hover:text-rose-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        Remover
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker(false)}
                        className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        title="Fechar (Esc)"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                    {EMOJI_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setEmojiCategory(cat.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                          emojiCategory === cat.id
                            ? 'bg-indigo-600 text-white'
                            : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-8 gap-1 max-h-48 overflow-y-auto pr-0.5">
                    {(
                      EMOJI_CATEGORIES.find((c) => c.id === emojiCategory) ||
                      EMOJI_CATEGORIES[0]
                    ).emojis.map((emoji, idx) => (
                      <button
                        key={`${emoji}-${idx}`}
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

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (customEmoji.trim()) {
                        onChangeMeta({ ...meta, icon: customEmoji.trim() });
                        setCustomEmoji('');
                        setShowEmojiPicker(false);
                      }
                    }}
                    className="flex gap-1.5 pt-1 border-t border-neutral-200/80 dark:border-neutral-800"
                  >
                    <input
                      value={customEmoji}
                      onChange={(e) => setCustomEmoji(e.target.value)}
                      placeholder="Ou cole qualquer emoji (Win + .)"
                      className="flex-1 px-2.5 py-1.5 rounded-lg text-xs bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500"
                    >
                      Usar
                    </button>
                  </form>
                </div>
              )}
            </div>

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

            <input
              ref={titleInputRef}
              value={meta.title || ''}
              onFocus={() => onTitleFocusChange?.(true)}
              onBlur={() => {
                onTitleFocusChange?.(false);
                onTitleCommit?.();
              }}
              onChange={(e) => onChangeMeta({ ...meta, title: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onTitleFocusChange?.(false);
                  onTitleCommit?.();
                  notionEditorRef.current?.focusStart();
                }
              }}
              placeholder="Sem título"
              className="w-full mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight bg-transparent outline-none text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-300 dark:placeholder:text-neutral-700"
            />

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

          <div className="mt-4 mb-5 flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-neutral-100/70 dark:bg-neutral-900/70 border border-neutral-200/70 dark:border-neutral-800">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                notionEditorRef.current?.toggleHeading(1);
              }}
              className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
              title="Título 1 (H1)"
            >
              <Heading1 size={14} /> H1
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                notionEditorRef.current?.toggleHeading(2);
              }}
              className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
              title="Título 2 (H2)"
            >
              <Heading2 size={14} /> H2
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                notionEditorRef.current?.toggleHeading(3);
              }}
              className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
              title="Título 3 (H3)"
            >
              <Heading3 size={14} /> H3
            </button>
            <span className="h-4 w-px bg-neutral-300 dark:bg-neutral-700 mx-0.5" />
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                notionEditorRef.current?.toggleTaskList();
              }}
              className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
              title="Checklist"
            >
              <CheckSquare size={14} /> Checklist
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                notionEditorRef.current?.toggleCodeBlock();
              }}
              className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
              title="Bloco de Código"
            >
              <Code2 size={14} /> Código
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                notionEditorRef.current?.insertCallout();
              }}
              className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
              title="Callout"
            >
              <Sparkles size={14} /> Callout
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                notionEditorRef.current?.insertKpi();
              }}
              className="px-2 py-1 rounded-lg text-xs text-neutral-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-neutral-800 flex items-center gap-1"
              title="Cards KPI"
            >
              <LayoutGrid size={14} /> KPI
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                notionEditorRef.current?.insertMermaid();
              }}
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

          <div className="pb-32">
            <NotionEditor
              ref={notionEditorRef}
              docId={docId}
              initialBody={body}
              onChangeBody={onChangeBody}
              onOpenChartModal={() => setShowChartModal(true)}
            />
          </div>
        </div>
      </div>

      <ChartBuilderModal
        isOpen={showChartModal}
        theme={theme}
        onClose={() => setShowChartModal(false)}
        onInsert={(configJson) => notionEditorRef.current?.insertChart(configJson)}
      />
    </div>
  );
}
