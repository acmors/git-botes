import React, { useEffect, useState, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import mermaid from 'mermaid';
import { Maximize2, ZoomIn, ZoomOut, RotateCcw, Download, X } from 'lucide-react';

function normalizeSvg(rawSvg) {
  return rawSvg.replace(/<svg\b([^>]*)>/i, (full, attrs) => {
    const cleaned = attrs
      .replace(/\sstyle="[^"]*"/gi, '')
      .replace(/\swidth="[^"]*"/gi, '')
      .replace(/\sheight="[^"]*"/gi, '');
    return `<svg${cleaned} style="width:100%;height:auto;display:block;">`;
  });
}

export default function MermaidBlock({ code, theme }) {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1.25);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const rawId = useId().replace(/:/g, '');

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: theme === 'dark' ? 'dark' : 'default',
          securityLevel: 'loose',
          fontFamily: 'Inter, sans-serif',
          flowchart: {
            useMaxWidth: false,
            htmlLabels: true,
            nodeSpacing: 45,
            rankSpacing: 55,
          },
          sequence: {
            useMaxWidth: false,
          },
          themeVariables: {
            fontSize: '15px',
          },
        });
        const { svg: rendered } = await mermaid.render(`mmd_${rawId}_${Date.now()}`, code);
        if (!cancelled) {
          setSvg(normalizeSvg(rendered));
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Erro ao renderizar diagrama Mermaid.');
        }
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [code, theme, rawId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)));
      if (e.key === '-') setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)));
      if (e.key === '0') {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const openModal = () => {
    setZoom(1.25);
    setPan({ x: 0, y: 0 });
    setIsOpen(true);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setZoom((z) => Math.max(0.5, Math.min(4, +(z + delta).toFixed(2))));
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    setPan({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'diagrama-gitnotes.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (error) {
    return (
      <div className="my-4 p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-300">
        <strong>Erro no diagrama Mermaid:</strong> {error}
      </div>
    );
  }

  return (
    <>
      <div
        onClick={openModal}
        title="Clique para ampliar e dar zoom no diagrama"
        className="my-5 p-6 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#222222] hover:border-indigo-400/70 dark:hover:border-indigo-500/60 transition-colors cursor-zoom-in relative group/zoom overflow-x-auto"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openModal();
          }}
          className="absolute top-2.5 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-neutral-100/90 dark:bg-neutral-800/90 text-neutral-600 dark:text-neutral-300 hover:bg-indigo-600 hover:text-white opacity-80 group-hover/zoom:opacity-100 transition-all shadow-2xs"
        >
          <Maximize2 size={12} />
          <span>Ampliar / Zoom</span>
        </button>

        <div
          className="mermaid-container w-full pt-5 flex justify-center"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col"
            onClick={() => setIsOpen(false)}
          >
            <div
              className="h-14 px-4 sm:px-6 flex items-center justify-between border-b border-white/10 bg-[#18181b]/95 text-white shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-xs sm:text-sm font-semibold text-neutral-200 flex items-center gap-2">
                <span>Visualizador de Diagrama</span>
                <span className="hidden md:inline text-[11px] font-normal text-neutral-400">
                  (Scroll para zoom • Arraste para mover • Esc para sair)
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                  title="Diminuir zoom (-)"
                >
                  <ZoomOut size={15} />
                </button>
                <span className="w-14 text-center text-xs font-mono text-neutral-200">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)))}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                  title="Aumentar zoom (+)"
                >
                  <ZoomIn size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                  title="Resetar visualização (0)"
                >
                  <RotateCcw size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                  title="Baixar SVG"
                >
                  <Download size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="ml-2 p-2 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition-colors"
                  title="Fechar (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div
              className={`flex-1 overflow-hidden flex items-center justify-center select-none ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              onClick={(e) => e.stopPropagation()}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <div
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className="w-[85vw] max-w-5xl p-8 rounded-2xl bg-white dark:bg-[#1e1e22] border border-neutral-200 dark:border-neutral-700/80 shadow-2xl transition-transform duration-75"
              >
                <div
                  className="mermaid-modal-svg w-full"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
