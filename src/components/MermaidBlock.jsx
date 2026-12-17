import React, { useEffect, useState, useId } from 'react';
import mermaid from 'mermaid';

export default function MermaidBlock({ code, theme }) {
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');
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
        });
        const { svg: rendered } = await mermaid.render(`mmd_${rawId}_${Date.now()}`, code);
        if (!cancelled) {
          setSvg(rendered);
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

  if (error) {
    return (
      <div className="my-4 p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-300">
        <strong>Erro no diagrama Mermaid:</strong> {error}
      </div>
    );
  }

  return (
    <div className="my-5 p-5 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#222222] overflow-x-auto flex justify-center">
      <div
        className="mermaid-container max-w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}
