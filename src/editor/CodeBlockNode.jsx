import React, { useState } from 'react';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from '@tiptap/react';
import { common, createLowlight } from 'lowlight';
import { Copy, Check } from 'lucide-react';

const lowlight = createLowlight(common);

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'java', label: 'Java' },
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

function CodeBlockNodeView({ node, updateAttributes }) {
  const [copied, setCopied] = useState(false);
  const currentLang = node.attrs.language || 'javascript';

  const handleCopy = () => {
    navigator.clipboard.writeText(node.textContent || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <NodeViewWrapper className="my-4 rounded-xl overflow-hidden border border-neutral-800 bg-[#141416] text-neutral-100">
      <div
        contentEditable={false}
        className="flex items-center justify-between px-3.5 py-2 bg-[#1c1c20] border-b border-neutral-800/90 text-xs select-none"
      >
        <select
          value={currentLang}
          onChange={(e) => updateAttributes({ language: e.target.value })}
          className="bg-transparent text-neutral-300 hover:text-white font-medium outline-none cursor-pointer pr-2"
        >
          {LANGUAGES.map((lang) => (
            <option
              key={lang.value}
              value={lang.value}
              className="bg-[#1c1c20] text-neutral-100"
            >
              {lang.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          <span>{copied ? 'Copiado' : 'Copiar'}</span>
        </button>
      </div>

      <pre className="!my-0 !p-4 !rounded-none !border-0 !bg-transparent overflow-x-auto text-[13.5px] leading-relaxed">
        <NodeViewContent as="code" className={`language-${currentLang}`} />
      </pre>
    </NodeViewWrapper>
  );
}

export const NotionCodeBlock = CodeBlockLowlight.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockNodeView);
  },
}).configure({
  lowlight,
  defaultLanguage: 'javascript',
});
