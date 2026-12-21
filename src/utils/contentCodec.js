import { marked } from 'marked';

marked.setOptions({
  gfm: true,
  breaks: true,
});

function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function convertTaskListsToTipTap(html) {
  return html.replace(
    /<ul>([\s\S]*?)<\/ul>/g,
    (match, inner) => {
      if (!inner.includes('type="checkbox"')) return match;
      const converted = inner.replace(
        /<li>\s*<input([^>]*?)type="checkbox"([^>]*?)>\s*([\s\S]*?)<\/li>/g,
        (_, before, after, content) => {
          const isChecked = /checked/i.test(before + after);
          return `<li data-type="taskItem" data-checked="${isChecked}"><p>${content.trim()}</p></li>`;
        }
      );
      return `<ul data-type="taskList">${converted}</ul>`;
    }
  );
}

export function bodyToEditorHtml(rawBody = '') {
  const trimmed = (rawBody || '').trim();
  if (!trimmed) return '<p></p>';

  if (trimmed.startsWith('<!-- gitnotes:rich -->')) {
    return trimmed.replace(/^<!-- gitnotes:rich -->\s*/, '');
  }

  const placeholders = [];
  let working = rawBody;

  working = working.replace(/```(chart|mermaid|kpi)\r?\n([\s\S]*?)```/g, (_, type, content) => {
    const idx = placeholders.length;
    const clean = content.trim();
    if (type === 'chart') {
      placeholders.push(`<div data-type="chart-block" data-config="${escapeAttr(clean)}"></div>`);
    } else if (type === 'kpi') {
      placeholders.push(`<div data-type="kpi-block" data-config="${escapeAttr(clean)}"></div>`);
    } else {
      placeholders.push(`<div data-type="mermaid-block" data-code="${escapeAttr(clean)}"></div>`);
    }
    return `\n\n@@GN_BLOCK_${idx}@@\n\n`;
  });

  working = working.replace(
    /(^> \[!(NOTE|TIP|WARNING|IMPORTANT)\]\r?\n(?:>.*\r?\n?)*)/gm,
    (_, full, kind) => {
      const idx = placeholders.length;
      const innerMd = full
        .replace(/^> \[!(NOTE|TIP|WARNING|IMPORTANT)\]\r?\n?/, '')
        .replace(/^> ?/gm, '')
        .trim();
      const innerHtml = marked.parse(innerMd || '');
      placeholders.push(`<div data-type="callout" data-kind="${kind}">${innerHtml}</div>`);
      return `\n\n@@GN_BLOCK_${idx}@@\n\n`;
    }
  );

  let html = marked.parse(working);
  html = convertTaskListsToTipTap(html);

  placeholders.forEach((blockHtml, idx) => {
    html = html.replace(new RegExp(`<p>@@GN_BLOCK_${idx}@@</p>|@@GN_BLOCK_${idx}@@`, 'g'), blockHtml);
  });

  return html;
}

export function editorHtmlToStorageBody(html = '') {
  const cleaned = (html || '').trim();
  if (!cleaned || cleaned === '<p></p>') return '';
  return `<!-- gitnotes:rich -->\n${cleaned}`;
}
