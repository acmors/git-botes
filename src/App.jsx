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

function getFolderFromPath(path = '') {
  const idx = path.lastIndexOf('/');
  return idx === -1 ? '' : path.slice(0, idx);
}

export default function App() {
  const [config, setConfig] = useState(() => getConfig());
  const [session, setSession] = useState(() => getSession());
  const [theme, setTheme] = useState(() => getTheme());

  const [notes, setNotes] = useState([]);
  const [loadingTree, setLoadingTree] = useState(false);

  const [docId, setDocId] = useState(0);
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
  const [saveStatus, setSaveStatus] = useState('saved');
  const [saveError, setSaveError] = useState('');

  const [favorites, setFavorites] = useState(() => getFavorites());
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  const autosaveTimer = useRef(null);
  const titleFocusedRef = useRef(false);
  const savingInFlightRef = useRef(false);

  const stateRef = useRef({
    config,
    session,
    selectedPath,
    isDraftNew,
    draftFolder,
    activeSha,
    meta,
    body,
    notes,
  });
  stateRef.current = {
    config,
    session,
    selectedPath,
    isDraftNew,
    draftFolder,
    activeSha,
    meta,
    body,
    notes,
  };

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

  const displayedNotes = useMemo(() => {
    if (!selectedPath) return notes;
    const liveName = sanitizeFileName(meta.title);
    const folder = isDraftNew ? draftFolder : getFolderFromPath(selectedPath);
    const livePath = folder ? `${folder}/${liveName}.md` : `${liveName}.md`;

    if (isDraftNew) {
      if (notes.some((n) => n.path === livePath)) return notes;
      return [...notes, { path: livePath, sha: null, isDraft: true }];
    }

    return notes.map((n) =>
      n.path === selectedPath ? { ...n, path: livePath } : n
    );
  }, [notes, isDraftNew, selectedPath, meta.title, draftFolder]);

  const activeDisplayPath = useMemo(() => {
    if (!selectedPath) return '';
    const liveName = sanitizeFileName(meta.title);
    const folder = isDraftNew ? draftFolder : getFolderFromPath(selectedPath);
    return folder ? `${folder}/${liveName}.md` : `${liveName}.md`;
  }, [isDraftNew, selectedPath, meta.title, draftFolder]);

  const tree = useMemo(() => buildNoteTree(displayedNotes), [displayedNotes]);

  const refreshTree = useCallback(async (autoSelectFirst = false) => {
    const { config: cfg, session: sess, selectedPath: sel } = stateRef.current;
    if (!cfg || !sess) return;
    setLoadingTree(true);
    try {
      const list = await listNotes(cfg);
      setNotes(list);
      if (autoSelectFirst && list.length > 0 && !sel) {
        const welcome =
          list.find((n) => n.path.toLowerCase().includes('bem-vindo')) || list[0];
        loadNote(welcome.path, cfg);
      }
    } catch (err) {
      console.error('Erro ao listar árvore:', err);
    } finally {
      setLoadingTree(false);
    }
  }, []);

  useEffect(() => {
    if (config && session) {
      refreshTree(true);
    }
  }, [config, session, refreshTree]);

  async function loadNote(path, cfgOverride) {
    const activeCfg = cfgOverride || stateRef.current.config;
    if (!activeCfg || !path) return;
    if (path === activeDisplayPath) return;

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
      setDocId((id) => id + 1);
    } catch (err) {
      setSaveStatus('error');
      setSaveError(err.message);
    } finally {
      setLoadingNote(false);
    }
  }

  const performSave = useCallback(
    async ({ force = false, allowRename = true } = {}) => {
      const {
        config: cfg,
        session: sess,
        selectedPath: curPath,
        isDraftNew: curIsDraft,
        draftFolder: curFolder,
        activeSha: curSha,
        meta: curMeta,
        body: curBody,
        notes: curNotes,
      } = stateRef.current;

      if (!cfg || !sess || !curPath || savingInFlightRef.current) return;
      clearTimeout(autosaveTimer.current);
      savingInFlightRef.current = true;
      setSaveStatus('saving');
      setSaveError('');

      const today = new Date().toISOString().slice(0, 10);
      const resolvedTitle = (curMeta.title || '').trim() || 'Sem título';

      const nextMeta = {
        ...curMeta,
        title: resolvedTitle,
        author: curMeta.author || sess.name,
        updatedBy: sess.name,
        updatedAt: today,
      };
      const serialized = serializeFrontmatter(nextMeta, curBody);

      const folder = curIsDraft ? curFolder : getFolderFromPath(curPath);
      const desiredBase = sanitizeFileName(resolvedTitle);
      const desiredPath = folder ? `${folder}/${desiredBase}.md` : `${desiredBase}.md`;

      const needsCreate = curIsDraft;
      const needsRename =
        !curIsDraft &&
        allowRename &&
        !titleFocusedRef.current &&
        desiredPath !== curPath;

      let targetPath = curPath;
      if (needsCreate || needsRename) {
        let candidate = desiredPath;
        let counter = 2;
        while (
          curNotes.some(
            (n) =>
              n.path.toLowerCase() === candidate.toLowerCase() &&
              n.path !== curPath
          )
        ) {
          candidate = folder
            ? `${folder}/${desiredBase} (${counter}).md`
            : `${desiredBase} (${counter}).md`;
          counter++;
        }
        targetPath = candidate;
      }

      try {
        let shaToUse = needsCreate || needsRename ? null : curSha;
        if (force && !needsCreate && !needsRename) {
          const latest = await getRawFile(cfg, targetPath);
          shaToUse = latest.sha;
        }

        const res = await saveRawFile(
          cfg,
          targetPath,
          serialized,
          shaToUse,
          `[${sess.name}] ${needsCreate ? 'Cria' : needsRename ? 'Renomeia' : 'Atualiza'} ${targetPath}`
        );

        if (needsRename && curSha) {
          try {
            await deleteRawFile(
              cfg,
              curPath,
              curSha,
              `[${sess.name}] Renomeia ${curPath} para ${targetPath}`
            );
          } catch (delErr) {
            console.warn('Não foi possível remover o caminho antigo:', delErr);
          }
        }

        setActiveSha(res.sha);
        setMeta((prev) => ({
          ...prev,
          author: nextMeta.author,
          updatedBy: nextMeta.updatedBy,
          updatedAt: nextMeta.updatedAt,
        }));
        setSelectedPath(targetPath);

        if (needsCreate || needsRename) {
          setIsDraftNew(false);
          setDraftFolder('');
          setNotes((prev) => {
            const withoutOld = prev.filter((n) => n.path !== curPath && n.path !== targetPath);
            return [...withoutOld, { path: targetPath, sha: res.sha }];
          });
        } else {
          setNotes((prev) =>
            prev.map((n) => (n.path === targetPath ? { ...n, sha: res.sha } : n))
          );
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
      } finally {
        savingInFlightRef.current = false;
      }
    },
    []
  );

  const scheduleAutosave = useCallback(
    (nextMeta, nextBody) => {
      const { selectedPath: curPath, isDraftNew: curIsDraft } = stateRef.current;
      if (!curPath) return;
      setSaveStatus('dirty');
      saveDraft(curPath, serializeFrontmatter(nextMeta, nextBody));
      clearTimeout(autosaveTimer.current);

      autosaveTimer.current = setTimeout(() => {
        if (titleFocusedRef.current) return;
        const latest = stateRef.current;
        if (
          curIsDraft &&
          !(latest.meta.title || '').trim() &&
          !(latest.body || '').trim()
        ) {
          return;
        }
        performSave({ allowRename: true });
      }, 2200);
    },
    [performSave]
  );

  const handleMetaChange = (nextMeta) => {
    setMeta(nextMeta);
    stateRef.current.meta = nextMeta;
    scheduleAutosave(nextMeta, stateRef.current.body);
  };

  const handleBodyChange = (nextBody) => {
    setBody(nextBody);
    stateRef.current.body = nextBody;
    scheduleAutosave(stateRef.current.meta, nextBody);
  };

  const handleTitleCommit = () => {
    const latest = stateRef.current;
    if (!latest.selectedPath) return;
    if (!(latest.meta.title || '').trim() && !(latest.body || '').trim()) return;
    performSave({ allowRename: true });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (stateRef.current.selectedPath) {
          titleFocusedRef.current = false;
          performSave({ allowRename: true });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [performSave]);

  const handleCreateNote = (folderPath = '', suggestedTitle = '') => {
    clearTimeout(autosaveTimer.current);
    const today = new Date().toISOString().slice(0, 10);
    const cleanFolder = (folderPath || '').trim().replace(/^\/+|\/+$/g, '');
    const initialTitle = (suggestedTitle || '').trim();
    const tempPath = cleanFolder
      ? `${cleanFolder}/${sanitizeFileName(initialTitle)}.md`
      : `${sanitizeFileName(initialTitle)}.md`;

    const freshMeta = {
      title: initialTitle,
      icon: '📄',
      cover: '',
      tags: [],
      author: session?.name || 'Usuário',
      updatedBy: session?.name || 'Usuário',
      updatedAt: today,
    };

    setIsDraftNew(true);
    setDraftFolder(cleanFolder);
    setSelectedPath(tempPath);
    setActiveSha(null);
    setMeta(freshMeta);
    setBody('');
    setSaveStatus('dirty');
    setSaveError('');
    setDocId((id) => id + 1);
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
      const realPath = path === activeDisplayPath ? selectedPath : path;
      let sha = notes.find((n) => n.path === realPath)?.sha;
      if (!sha) {
        const file = await getRawFile(config, realPath);
        sha = file.sha;
      }
      await deleteRawFile(config, realPath, sha, `[${session?.name}] Exclui ${realPath}`);
      if (selectedPath === realPath) {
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
          docId={docId}
          notePath={activeDisplayPath}
          meta={meta}
          body={body}
          saveStatus={saveStatus}
          saveError={saveError}
          isFavorite={favorites.includes(selectedPath)}
          theme={theme}
          focusTitleToken={focusTitleToken}
          sidebarCollapsed={sidebarCollapsed}
          onExpandSidebar={() => setSidebarCollapsed(false)}
          onChangeMeta={handleMetaChange}
          onTitleFocusChange={(focused) => {
            titleFocusedRef.current = focused;
          }}
          onTitleCommit={handleTitleCommit}
          onChangeBody={handleBodyChange}
          onSave={() => {
            titleFocusedRef.current = false;
            performSave({ allowRename: true });
          }}
          onForceOverwrite={() => performSave({ force: true, allowRename: false })}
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
