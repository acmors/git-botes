import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  FileText,
  Folder,
  FolderOpen,
  Plus,
  FolderPlus,
  Search,
  Star,
  Trash2,
  Sun,
  Moon,
  Users,
  Settings,
  LogOut,
  RefreshCw,
  PanelLeftClose,
  Cloud,
  HardDrive,
} from 'lucide-react';

function TreeNode({
  node,
  depth,
  selectedPath,
  expandedFolders,
  onToggleFolder,
  onSelectNote,
  onCreateNoteInFolder,
  onDeleteNote,
  favorites,
}) {
  const isFolder = node.type === 'folder';
  const isExpanded = expandedFolders[node.path] ?? true;
  const isSelected = !isFolder && node.path === selectedPath;
  const isFav = !isFolder && favorites.includes(node.path);

  if (isFolder) {
    return (
      <div>
        <div
          className="group flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-sm cursor-pointer text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/80 transition-colors"
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          onClick={() => onToggleFolder(node.path)}
        >
          <span className="text-neutral-400">
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
          <span className="text-indigo-500/80 dark:text-indigo-400/80">
            {isExpanded ? <FolderOpen size={15} /> : <Folder size={15} />}
          </span>
          <span className="truncate font-medium flex-1">{node.name}</span>
          <button
            type="button"
            title={`Nova página em ${node.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onCreateNoteInFolder(node.path);
            }}
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-neutral-300/70 dark:hover:bg-neutral-700 text-neutral-500 dark:text-neutral-400 transition-opacity"
          >
            <Plus size={13} />
          </button>
        </div>
        {isExpanded &&
          node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              expandedFolders={expandedFolders}
              onToggleFolder={onToggleFolder}
              onSelectNote={onSelectNote}
              onCreateNoteInFolder={onCreateNoteInFolder}
              onDeleteNote={onDeleteNote}
              favorites={favorites}
            />
          ))}
      </div>
    );
  }

  return (
    <div
      onClick={() => onSelectNote(node.path)}
      style={{ paddingLeft: `${depth * 14 + 22}px` }}
      className={`group flex items-center gap-2 pr-2 py-1.5 rounded-lg text-sm cursor-pointer transition-colors ${
        isSelected
          ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-medium'
          : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/80'
      }`}
    >
      <FileText
        size={14}
        className={
          isSelected
            ? 'text-indigo-600 dark:text-indigo-400 shrink-0'
            : 'text-neutral-400 shrink-0'
        }
      />
      <span className="truncate flex-1">{node.name}</span>
      {isFav && <Star size={12} className="text-amber-500 fill-amber-500 shrink-0" />}
      <button
        type="button"
        title="Excluir página"
        onClick={(e) => {
          e.stopPropagation();
          onDeleteNote(node.path);
        }}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 text-neutral-400 transition-opacity"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}

export default function Sidebar({
  tree,
  notes,
  selectedPath,
  favorites,
  session,
  config,
  theme,
  loadingTree,
  onSelectNote,
  onCreateNote,
  onCreateFolder,
  onDeleteNote,
  onOpenSearch,
  onRefreshTree,
  onToggleTheme,
  onOpenTeamModal,
  onOpenSettings,
  onLogout,
  onCollapse,
}) {
  const [expandedFolders, setExpandedFolders] = useState({});
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const handleConfirmFolder = (e) => {
    e.preventDefault();
    const clean = newFolderName.trim().replace(/^\/+|\/+$/g, '');
    if (clean) {
      onCreateFolder(clean);
    }
    setNewFolderName('');
    setCreatingFolder(false);
  };

  const toggleFolder = (path) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [path]: !(prev[path] ?? true),
    }));
  };

  const favoriteNotes = notes.filter((n) => favorites.includes(n.path));

  return (
    <aside className="w-64 lg:w-72 shrink-0 h-screen flex flex-col border-r border-neutral-200/80 dark:border-neutral-800 bg-[#f7f7f5] dark:bg-[#202020] select-none">
      {/* Workspace Header */}
      <div className="px-3.5 py-3 flex items-center justify-between border-b border-neutral-200/70 dark:border-neutral-800/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0"
            style={{ backgroundColor: session?.avatarColor || '#6366f1' }}
          >
            {(session?.name || 'G').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate text-neutral-900 dark:text-neutral-100">
              GitNotes
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1 truncate">
              {config?.mode === 'github' ? (
                <>
                  <Cloud size={11} className="text-emerald-500 shrink-0" />
                  <span className="truncate">{config.repo}</span>
                </>
              ) : (
                <>
                  <HardDrive size={11} className="text-amber-500 shrink-0" />
                  <span>Modo Local</span>
                </>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCollapse}
          title="Recolher barra lateral"
          className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors"
        >
          <PanelLeftClose size={16} />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="p-2.5 space-y-1">
        <button
          type="button"
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm text-neutral-600 dark:text-neutral-300 bg-white/80 dark:bg-neutral-800/60 border border-neutral-200/80 dark:border-neutral-700/70 hover:border-indigo-400/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Search size={14} className="text-neutral-400" />
            <span>Buscar páginas...</span>
          </span>
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-700 text-neutral-500 dark:text-neutral-300 font-mono">
            Ctrl+K
          </kbd>
        </button>

        <div className="flex items-center gap-1 pt-1">
          <button
            type="button"
            onClick={() => onCreateNote('')}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-colors"
          >
            <Plus size={14} />
            Nova Página
          </button>
          <button
            type="button"
            onClick={() => setCreatingFolder((v) => !v)}
            title="Nova Pasta"
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-neutral-700 dark:text-neutral-200 bg-neutral-200/70 dark:bg-neutral-800 hover:bg-neutral-300/70 dark:hover:bg-neutral-700 transition-colors"
          >
            <FolderPlus size={14} />
          </button>
          <button
            type="button"
            onClick={onRefreshTree}
            title="Sincronizar árvore"
            className="px-2 py-1.5 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors"
          >
            <RefreshCw size={14} className={loadingTree ? 'animate-spin' : ''} />
          </button>
        </div>

        {creatingFolder && (
          <form onSubmit={handleConfirmFolder} className="pt-1 flex items-center gap-1">
            <input
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setCreatingFolder(false);
                  setNewFolderName('');
                }
              }}
              placeholder="Nome da pasta + Enter"
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#191919] border border-indigo-500/70 outline-none text-neutral-900 dark:text-neutral-100"
            />
          </form>
        )}
      </div>

      {/* Navigation Tree */}
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-4">
        {favoriteNotes.length > 0 && (
          <div>
            <div className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Favoritos
            </div>
            <div className="space-y-0.5">
              {favoriteNotes.map((n) => (
                <div
                  key={n.path}
                  onClick={() => onSelectNote(n.path)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm cursor-pointer transition-colors ${
                    selectedPath === n.path
                      ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-medium'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800/80'
                  }`}
                >
                  <Star size={13} className="text-amber-500 fill-amber-500 shrink-0" />
                  <span className="truncate">{n.path.split('/').pop().replace(/\.md$/i, '')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="px-2.5 pb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
            <span>Páginas & Pastas</span>
            <span>{notes.length}</span>
          </div>
          {tree.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-neutral-400">
              Nenhuma página encontrada. Clique em <strong>Nova Página</strong> para começar.
            </div>
          ) : (
            <div className="space-y-0.5">
              {tree.map((node) => (
                <TreeNode
                  key={node.path}
                  node={node}
                  depth={0}
                  selectedPath={selectedPath}
                  expandedFolders={expandedFolders}
                  onToggleFolder={toggleFolder}
                  onSelectNote={onSelectNote}
                  onCreateNoteInFolder={onCreateNote}
                  onDeleteNote={onDeleteNote}
                  favorites={favorites}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer: User & Actions */}
      <div className="p-2.5 border-t border-neutral-200/80 dark:border-neutral-800 space-y-1">
        <div className="px-2 py-1.5 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
          <div className="truncate">
            <span className="font-medium text-neutral-800 dark:text-neutral-200">
              {session?.name}
            </span>{' '}
            <span className="opacity-70">
              ({session?.role === 'admin' ? 'Admin' : 'Membro'})
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Tema Claro' : 'Tema Escuro'}
            className="p-1.5 rounded-lg hover:bg-neutral-200/80 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={onOpenTeamModal}
            className="flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/80 dark:hover:bg-neutral-800 transition-colors"
            title="Gerenciar Equipe (5+ pessoas)"
          >
            <Users size={13} />
            <span>Equipe</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/80 dark:hover:bg-neutral-800 transition-colors"
            title="Configurações GitHub"
          >
            <Settings size={13} />
            <span>Config</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Sair da conta"
          >
            <LogOut size={13} />
            <span>Sair</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
