import React, { useState } from 'react';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from '@tiptap/react';
import { common, createLowlight } from 'lowlight';
import { Copy, Check, Wand2 } from 'lucide-react';

const lowlight = createLowlight(common);

const LANGUAGES = [
  { value: 'java', label: 'Java' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'sql', label: 'SQL' },
  { value: 'xml', label: 'HTML / XML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'bash', label: 'Bash / Shell' },
  { value: 'csharp', label: 'C#' },
  { value: 'go', label: 'Go' },
  { value: 'yaml', label: 'YAML' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'plaintext', label: 'Texto simples' },
];

function formatCodeText(code, language) {
  const raw = (code || '').trim();
  if (!raw) return raw;

  if (language === 'json') {
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      return raw;
    }
  }

  let indent = 0;
  const lines = raw.split(/\r?\n/);
  const out = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      out.push('');
      continue;
    }
    if (/^[}\])]/.test(trimmed)) {
      indent = Math.max(0, indent - 1);
    }
    out.push('  '.repeat(indent) + trimmed);
    const opens = (trimmed.match(/[{([]/g) || []).length;
    const closes = (trimmed.match(/[}\])]/g) || []).length;
    const net = opens - closes;
    if (/^[}\])]/.test(trimmed)) {
      indent = Math.max(0, indent + net + 1);
    } else {
      indent = Math.max(0, indent + net);
    }
  }

  return out.join('\n');
}

function CodeBlockNodeView({ node, updateAttributes, editor, getPos }) {
  const [copied, setCopied] = useState(false);
  const [formatted, setFormatted] = useState(false);
  const currentLang = node.attrs.language || 'javascript';

  const handleCopy = () => {
    navigator.clipboard.writeText(node.textContent || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFormat = () => {
    const pos = typeof getPos === 'function' ? getPos() : null;
    if (pos === null || !editor) return;
    const pretty = formatCodeText(node.textContent || '', currentLang);
    const from = pos + 1;
    const to = pos + node.nodeSize - 1;
    editor
      .chain()
      .focus()
      .insertContentAt({ from, to }, pretty)
      .run();
    setFormatted(true);
    setTimeout(() => setFormatted(false), 1400);
  };

  const isSql = currentLang === 'sql';

  return (
    <NodeViewWrapper
      className={
        isSql
          ? 'code-theme-sql my-4 rounded-xl overflow-hidden border border-[#2c313c] bg-[#16181d] text-[#e5e7eb] shadow-md'
          : 'code-theme-dracula my-4 rounded-xl overflow-hidden border border-[#44475a] bg-[#282a36] text-[#f8f8f2] shadow-md'
      }
    >
      <div
        contentEditable={false}
        className={
          isSql
            ? 'flex items-center justify-between px-3.5 py-2 bg-[#1d2026] border-b border-[#2c313c] text-xs select-none'
            : 'flex items-center justify-between px-3.5 py-2 bg-[#21222c] border-b border-[#44475a]/80 text-xs select-none'
        }
      >
        <div className="flex items-center gap-2.5">
          {!isSql && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5555]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#f1fa8c]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#50fa7b]" />
            </div>
          )}
          <select
            value={currentLang}
            onChange={(e) => updateAttributes({ language: e.target.value })}
            className={
              isSql
                ? 'bg-transparent text-[#60a5fa] hover:text-white font-semibold outline-none cursor-pointer pr-1'
                : 'bg-transparent text-[#bd93f9] hover:text-[#f8f8f2] font-semibold outline-none cursor-pointer pr-1'
            }
          >
            {LANGUAGES.map((lang) => (
              <option
                key={lang.value}
                value={lang.value}
                className={isSql ? 'bg-[#1d2026] text-[#e5e7eb]' : 'bg-[#21222c] text-[#f8f8f2]'}
              >
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleFormat}
            title="Auto-identar / formatar código"
            className={
              isSql
                ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[#60a5fa] hover:bg-white/10 transition-colors'
                : 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[#8be9fd] hover:bg-[#44475a]/60 transition-colors'
            }
          >
            {formatted ? <Check size={12} className="text-[#50fa7b]" /> : <Wand2 size={12} />}
            <span>{formatted ? 'Formatado' : 'Formatar'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className={
              isSql
                ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors'
                : 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[#f8f8f2]/75 hover:text-[#f8f8f2] hover:bg-[#44475a]/60 transition-colors'
            }
          >
            {copied ? <Check size={12} className="text-[#50fa7b]" /> : <Copy size={12} />}
            <span>{copied ? 'Copiado' : 'Copiar'}</span>
          </button>
        </div>
      </div>

      <pre className="!my-0 !p-4 !rounded-none !border-0 !bg-transparent overflow-x-auto text-[13.5px] leading-relaxed selection:bg-[#44475a]">
        <NodeViewContent as="code" className={`language-${currentLang}`} />
      </pre>
    </NodeViewWrapper>
  );
}

export const NotionCodeBlock = CodeBlockLowlight.extend({
  addKeyboardShortcuts() {
    return {
      Tab: () => {
        if (this.editor.isActive('codeBlock')) {
          return this.editor.commands.insertContent('  ');
        }
        return false;
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockNodeView);
  },
}).configure({
  lowlight,
  defaultLanguage: 'javascript',
});
