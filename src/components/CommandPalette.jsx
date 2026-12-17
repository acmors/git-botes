import React, { useState, useEffect, useRef } from 'react';
import { Search, FileText, Plus, X } from 'lucide-react';

export default function CommandPalette({
  isOpen,
  notes,
  onClose,
  onSelectNote,
  onCreateNote,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = notes.filter((n) =>
    n.path.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, Math.max(filtered.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[activeIndex]) {
        onSelectNote(filtered[activeIndex].path);
        onClose();
      } else if (query.trim()) {
        onCreateNote('', query.trim());
        onClose();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] bg-black/50 backdrop-blur-xs px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#242424] border border-neutral-200 dark:border-neutral-700/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
          <Search size={18} className="text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Buscar página por título ou pasta..."
            className="flex-1 bg-transparent text-sm outline-none text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-neutral-500">
              <p className="mb-3">Nenhuma página encontrada para "{query}".</p>
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onCreateNote('', query.trim());
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-500"
                >
                  <Plus size={14} /> Criar página "{query.trim()}"
                </button>
              )}
            </div>
          ) : (
            filtered.map((note, idx) => {
              const parts = note.path.split('/');
              const title = parts.pop().replace(/\.md$/i, '');
              const folder = parts.join(' / ');
              return (
                <button
                  key={note.path}
                  type="button"
                  onClick={() => {
                    onSelectNote(note.path);
                    onClose();
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    idx === activeIndex
                      ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <FileText size={16} className="shrink-0 opacity-70" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{title}</div>
                    {folder && (
                      <div className="text-[11px] text-neutral-400 truncate">
                        {folder}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
