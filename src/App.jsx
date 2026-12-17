import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { FilePlus2, BookOpen, Loader2 } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import CommandPalette from './components/CommandPalette';
import AuthGate from './components/AuthGate';
import TeamModal from './components/TeamModal';
import SettingsModal from './components/SettingsModal';
import {
  getConfig,
  saveConfig,
  clearConfig,
  getSession,
  saveSession,
  clearSession,
  getTheme,
  saveTheme,
  getFavorites,
  saveFavorites,
  saveDraft,
  clearDraft,
} from './services/storage';
import {
  listNotes,
  getRawFile,
  saveRawFile,
  deleteRawFile,
} from './services/repoService';
import {
  parseFrontmatter,
  serializeFrontmatter,
  fileNameFromPath,
} from './utils/frontmatter';
import { buildNoteTree } from './utils/treeBuilder';

function sanitizeFileName(title) {
  const cleaned = (title || '')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ');
  return cleaned || 'Sem título';
}

export default function App() {
  const [config, setConfig] = useState(() => getConfig());
  const [session, setSession] = useState(() => getSession());
  const [theme, setTheme] = useState(() => getTheme());

  const [notes, setNotes] = useState([]);
  const [loadingTree, setLoadingTree] = useState(false);
  const [selectedPath, setSelectedPath] = useState('');
  const [isDraftNew, setIsDraftNew] = useState(false);
  const [draftFolder, setDraftFolder] = useState('');
  const [focusTitleToken, setFocusTitleToken] = useState(0);
  const [loadingNote, setLoadingNote] = useState(false);

  const [activeSha, setActiveSha] = useState(null);
  const [meta, setMeta] = useState({
    title: '',
    icon: '📄',
    cover: '',
    tags: [],
    author: '',
    updatedBy: '',
    updatedAt: '',
  });
  const [body, setBody] = useState('');
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'dirty' | 'saving' | 'conflict' | 'error'
  const [saveError, setSaveError] = useState('');

  const [viewMode, setViewMode] = useState('read'); // 'read' | 'edit' | 'split'
  const [favorites, setFavorites] = useState(() => getFavorites());
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  const autosaveTimer = useRef(null);

  // Apply dark/light theme class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  // Include unsaved draft page live in the sidebar tree
  const displayedNotes = useMemo(() => {
    if (!isDraftNew || !selectedPath) return notes;
    const liveName = sanitizeFileName(meta.title);
    const livePath = draftFolder ? `${draftFolder}/${liveName}.md` : `${liveName}.md`;
    if (notes.some((n) => n.path === livePath)) return notes;
    return [...notes, { path: livePath, sha: null, isDraft: true }];
  }, [notes, isDraftNew, selectedPath, meta.title, draftFolder]);

  const activeDisplayPath = useMemo(() => {
    if (!isDraftNew) return selectedPath;
    const liveName = sanitizeFileName(meta.title);
    return draftFolder ? `${draftFolder}/${liveName}.md` : `${liveName}.md`;
  }, [isDraftNew, selectedPath, meta.title, draftFolder]);

  const tree = useMemo(() => buildNoteTree(displayedNotes), [displayedNotes]);

  // Fetch file tree when authenticated
  const refreshTree = useCallback(
    async (autoSelectFirst = false) => {
      if (!config || !session) return;
      setLoadingTree(true);
      try {
        const list = await listNotes(config);
        setNotes(list);
        if (autoSelectFirst && list.length > 0 && !selectedPath) {
          const welcome =
            list.find((n) => n.path.toLowerCase().includes('bem-vindo')) || list[0];
          loadNote(welcome.path, config);
        }
      } catch (err) {
        console.error('Erro ao listar árvore:', err);
      } finally {
        setLoadingTree(false);
      }
    },
    [config, session, selectedPath]
  );

  useEffect(() => {
    if (config && session) {
      refreshTree(true);
    }
  }, [config, session]);

  async function loadNote(path, cfgOverride) {
    const activeCfg = cfgOverride || config;
    if (!activeCfg || !path) return;
    if (isDraftNew && path === activeDisplayPath) return;
    clearTimeout(autosaveTimer.current);
    setLoadingNote(true);
    setSaveError('');
    try {
      const file = await getRawFile(activeCfg, path);
      const parsed = parseFrontmatter(file.content, fileNameFromPath(path));
      setIsDraftNew(false);
      setDraftFolder('');
      setSelectedPath(path);
      setActiveSha(file.sha);
      setMeta(parsed.meta);
      setBody(parsed.body);
      setSaveStatus('saved');
    } catch (err) {
      setSaveStatus('error');
      setSaveError(err.message);
    } finally {
      setLoadingNote(false);
    }
  }

  const performSave = useCallback(
    async ({ force = false, metaOverride, bodyOverride } = {}) => {
      if (!config || !session || !selectedPath) return;
      clearTimeout(autosaveTimer.current);
      setSaveStatus('saving');
      setSaveError('');

      const currentMeta = metaOverride || meta;
      const currentBody = bodyOverride !== undefined ? bodyOverride : body;
      const today = new Date().toISOString().slice(0, 10);
      const resolvedTitle = (currentMeta.title || '').trim() || 'Sem título';

      const nextMeta = {
        ...currentMeta,
        title: resolvedTitle,
        author: currentMeta.author || session.name,
        updatedBy: session.name,
        updatedAt: today,
      };
      const serialized = serializeFrontmatter(nextMeta, currentBody);

      let targetPath = selectedPath;
      if (isDraftNew) {
        const baseName = sanitizeFileName(resolvedTitle);
        let candidate = draftFolder ? `${draftFolder}/${baseName}.md` : `${baseName}.md`;
        let counter = 2;
        while (notes.some((n) => n.path.toLowerCase() === candidate.toLowerCase())) {
          candidate = draftFolder
            ? `${draftFolder}/${baseName} (${counter}).md`
            : `${baseName} (${counter}).md`;
          counter++;
        }
        targetPath = candidate;
      }

      try {
        let shaToUse = isDraftNew ? null : activeSha;
        if (force && !isDraftNew) {
          const latest = await getRawFile(config, targetPath);
          shaToUse = latest.sha;
        }
        const res = await saveRawFile(
          config,
          targetPath,
          serialized,
          shaToUse,
          `[${session.name}] ${isDraftNew ? 'Cria' : 'Atualiza'} ${targetPath}`
        );
        setActiveSha(res.sha);
        setMeta(nextMeta);
        setSelectedPath(targetPath);
        if (isDraftNew) {
          setIsDraftNew(false);
          setDraftFolder('');
          await refreshTree(false);
        }
        setSaveStatus('saved');
        clearDraft(targetPath);
      } catch (err) {
        if (err.status === 409) {
          setSaveStatus('conflict');
        } else {
          setSaveStatus('error');
          setSaveError(err.message);
        }
      }
    },
    [config, session, selectedPath, meta, body, activeSha, isDraftNew, draftFolder, notes, refreshTree]
  );

  // Trigger debounced autosave when dirty
  const scheduleAutosave = useCallback(
    (nextMeta, nextBody) => {
      if (!selectedPath) return;
      setSaveStatus('dirty');
      saveDraft(selectedPath, serializeFrontmatter(nextMeta, nextBody));
      clearTimeout(autosaveTimer.current);
      // Wait slightly longer for brand-new untitled pages so user finishes typing the title first
      const delay = isDraftNew ? 2500 : 2500;
      autosaveTimer.current = setTimeout(() => {
        if (isDraftNew && !(nextMeta.title || '').trim() && !(nextBody || '').trim()) {
          return;
        }
        performSave({ metaOverride: nextMeta, bodyOverride: nextBody });
      }, delay);
    },
    [selectedPath, isDraftNew, performSave]
  );

  const handleMetaChange = (nextMeta) => {
    setMeta(nextMeta);
    scheduleAutosave(nextMeta, body);
  };

  const handleBodyChange = (nextBody) => {
    setBody(nextBody);
    scheduleAutosave(meta, nextBody);
  };

  // Global shortcuts: Ctrl+K and Ctrl+S
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (selectedPath) performSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPath, performSave]);

  // Notion-style instant page creation: no browser prompt!
  const handleCreateNote = (folderPath = '', suggestedTitle = '') => {
    clearTimeout(autosaveTimer.current);
    const today = new Date().toISOString().slice(0, 10);
    const cleanFolder = (folderPath || '').trim().replace(/^\/+|\/+$/g, '');
    const initialTitle = (suggestedTitle || '').trim();
    const tempPath = cleanFolder
      ? `${cleanFolder}/${sanitizeFileName(initialTitle)}.md`
      : `${sanitizeFileName(initialTitle)}.md`;

    setIsDraftNew(true);
    setDraftFolder(cleanFolder);
    setSelectedPath(tempPath);
    setActiveSha(null);
    setMeta({
      title: initialTitle,
      icon: '📄',
      cover: '',
      tags: [],
      author: session?.name || 'Usuário',
      updatedBy: session?.name || 'Usuário',
      updatedAt: today,
    });
    setBody('');
    setSaveStatus('dirty');
    setSaveError('');
    setViewMode('edit');
    setFocusTitleToken((n) => n + 1);
  };

  const handleCreateFolder = (folderName) => {
    if (!folderName) return;
    handleCreateNote(folderName, '');
  };

  const handleDeleteNote = async (path) => {
    if (isDraftNew && path === activeDisplayPath) {
      setIsDraftNew(false);
      setDraftFolder('');
      setSelectedPath('');
      return;
    }
    if (!window.confirm(`Excluir permanentemente "${path}"?`)) return;
    try {
      let sha = notes.find((n) => n.path === path)?.sha;
      if (!sha) {
        const file = await getRawFile(config, path);
        sha = file.sha;
      }
      await deleteRawFile(config, path, sha, `[${session?.name}] Exclui ${path}`);
      if (selectedPath === path) {
        setSelectedPath('');
        setActiveSha(null);
      }
      await refreshTree(false);
    } catch (err) {
      alert(`Erro ao excluir: ${err.message}`);
    }
  };

  const handleToggleFavorite = () => {
    if (!selectedPath || isDraftNew) return;
    const next = favorites.includes(selectedPath)
      ? favorites.filter((f) => f !== selectedPath)
      : [...favorites, selectedPath];
    setFavorites(next);
    saveFavorites(next);
  };

  const handleAuthComplete = (newConfig, newSession) => {
    saveConfig(newConfig);
    saveSession(newSession);
    setConfig(newConfig);
    setSession(newSession);
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setSelectedPath('');
    setIsDraftNew(false);
  };

  const handleResetAll = () => {
    if (!window.confirm('Limpar token e desconectar este navegador do workspace?')) return;
    clearConfig();
    clearSession();
    setConfig(null);
    setSession(null);
    setSelectedPath('');
    setIsDraftNew(false);
    setSettingsModalOpen(false);
  };

  if (!config || !session) {
    return (
      <AuthGate
        initialConfig={config}
        theme={theme}
        onToggleTheme={toggleTheme}
        onComplete={handleAuthComplete}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white dark:bg-[#191919] text-neutral-900 dark:text-neutral-100">
      {!sidebarCollapsed && (
        <Sidebar
          tree={tree}
          notes={displayedNotes}
          selectedPath={activeDisplayPath}
          favorites={favorites}
          session={session}
          config={config}
          theme={theme}
          loadingTree={loadingTree}
          onSelectNote={(p) => loadNote(p)}
          onCreateNote={handleCreateNote}
          onCreateFolder={handleCreateFolder}
          onDeleteNote={handleDeleteNote}
          onOpenSearch={() => setSearchOpen(true)}
          onRefreshTree={() => refreshTree(false)}
          onToggleTheme={toggleTheme}
          onOpenTeamModal={() => setTeamModalOpen(true)}
          onOpenSettings={() => setSettingsModalOpen(true)}
          onLogout={handleLogout}
          onCollapse={() => setSidebarCollapsed(true)}
        />
      )}

      {loadingNote ? (
        <div className="flex-1 flex flex-col items-center justify-center text-neutral-400 gap-2">
          <Loader2 size={24} className="animate-spin text-indigo-500" />
          <span className="text-sm">Carregando página...</span>
        </div>
      ) : selectedPath ? (
        <Editor
          notePath={activeDisplayPath}
          meta={meta}
          body={body}
          saveStatus={saveStatus}
          saveError={saveError}
          isFavorite={favorites.includes(selectedPath)}
          theme={theme}
          viewMode={viewMode}
          focusTitleToken={focusTitleToken}
          sidebarCollapsed={sidebarCollapsed}
          onExpandSidebar={() => setSidebarCollapsed(false)}
          onChangeViewMode={setViewMode}
          onChangeMeta={handleMetaChange}
          onChangeBody={handleBodyChange}
          onSave={() => performSave()}
          onForceOverwrite={() => performSave({ force: true })}
          onReloadFromRemote={() => loadNote(selectedPath)}
          onToggleFavorite={handleToggleFavorite}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center mb-4">
            <BookOpen size={22} />
          </div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
            Bem-vindo, {session.name}!
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-md mt-1.5">
            Selecione uma página na barra lateral ou crie uma nova documentação com banners, checklists e gráficos ilimitados.
          </p>
          <button
            type="button"
            onClick={() => handleCreateNote('')}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shadow-xs"
          >
            <FilePlus2 size={16} /> Criar Nova Página
          </button>
        </div>
      )}

      <CommandPalette
        isOpen={searchOpen}
        notes={notes}
        onClose={() => setSearchOpen(false)}
        onSelectNote={(p) => loadNote(p)}
        onCreateNote={handleCreateNote}
      />

      <TeamModal
        isOpen={teamModalOpen}
        config={config}
        session={session}
        onClose={() => setTeamModalOpen(false)}
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        config={config}
        onClose={() => setSettingsModalOpen(false)}
        onSaveConfig={(nextCfg) => {
          saveConfig(nextCfg);
          setConfig(nextCfg);
          setSettingsModalOpen(false);
          refreshTree(true);
        }}
        onResetAll={handleResetAll}
      />
    </div>
  );
}
