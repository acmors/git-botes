export const COVER_PRESETS = [
  {
    id: 'gradient:aurora',
    label: 'Aurora',
    style: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 45%, #ec4899 100%)',
  },
  {
    id: 'gradient:ocean',
    label: 'Oceano',
    style: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 50%, #312e81 100%)',
  },
  {
    id: 'gradient:sunset',
    label: 'Pôr do Sol',
    style: 'linear-gradient(135deg, #f97316 0%, #ef4444 50%, #9333ea 100%)',
  },
  {
    id: 'gradient:forest',
    label: 'Esmeralda',
    style: 'linear-gradient(135deg, #10b981 0%, #059669 45%, #0f766e 100%)',
  },
  {
    id: 'gradient:midnight',
    label: 'Meia-Noite',
    style: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
  },
  {
    id: 'gradient:rose',
    label: 'Quartzo',
    style: 'linear-gradient(135deg, #f43f5e 0%, #fb7185 50%, #fda4af 100%)',
  },
  {
    id: 'gradient:amber',
    label: 'Dourado',
    style: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 60%, #9a3412 100%)',
  },
  {
    id: 'gradient:cyber',
    label: 'Cyber',
    style: 'linear-gradient(135deg, #06b6d4 0%, #6366f1 50%, #d946ef 100%)',
  },
  {
    id: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80',
    label: 'Montanhas',
    isImage: true,
  },
  {
    id: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80',
    label: 'Espaço',
    isImage: true,
  },
  {
    id: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1600&q=80',
    label: 'Abstrato Azul',
    isImage: true,
  },
  {
    id: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80',
    label: 'Praia Calma',
    isImage: true,
  },
];

export const EMOJI_CATEGORIES = [
  {
    id: 'dev',
    label: 'Dev & Tech',
    emojis: [
      '💻', '🖥️', '⌨️', '🛠️', '⚙️', '🔧', '🔩', '🧪', '🧬', '🔬',
      '📡', '🔌', '🔋', '💾', '💿', '📱', '🤖', '👾', '🐛', '🕸️',
      '🔐', '🔒', '🔑', '🛡️', '⚡', '🔥', '🚀', '🛰️', '☁️', '🌐',
    ],
  },
  {
    id: 'docs',
    label: 'Docs & Trabalho',
    emojis: [
      '📄', '📝', '📃', '📑', '📚', '📖', '📓', '📔', '📒', '📕',
      '📗', '📘', '📙', '🗂️', '📁', '📂', '📌', '📍', '📎', '✂️',
      '📋', '📊', '📈', '📉', '🗓️', '📅', '⏰', '⏳', '💼', '🏢',
    ],
  },
  {
    id: 'status',
    label: 'Ideias & Status',
    emojis: [
      '✨', '💡', '🎯', '🏆', '🥇', '🏅', '🎖️', '💎', '👑', '⭐',
      '🌟', '✅', '❌', '⚠️', '🚨', '🔔', '📣', '💬', '💭', '🧠',
      '❤️', '💜', '💙', '💚', '🧡', '💛', '🖤', '🤍', '💯', '🎉',
    ],
  },
  {
    id: 'life',
    label: 'Geral & Pessoas',
    emojis: [
      '🎨', '🎬', '🎵', '🎧', '🎮', '🧩', '☕', '🍵', '🍕', '🍔',
      '🌱', '🌿', '🌳', '🌸', '🌊', '⛰️', '☀️', '🌙', '🌈', '❄️',
      '🤝', '👋', '👍', '🙌', '👀', '🧑‍💻', '👩‍💻', '👨‍💻', '🚀', '🌍',
    ],
  },
];

export const EMOJI_PRESETS = EMOJI_CATEGORIES.flatMap((c) => c.emojis);

export function resolveCoverStyle(cover) {
  if (!cover) return null;
  const preset = COVER_PRESETS.find((c) => c.id === cover);
  if (preset && !preset.isImage) {
    return { backgroundImage: preset.style };
  }
  if (cover.startsWith('gradient:')) {
    return { backgroundImage: COVER_PRESETS[0].style };
  }
  return {
    backgroundImage: `url("${cover}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
}

export function parseFrontmatter(rawMarkdown = '', fallbackTitle = 'Sem título') {
  const match = rawMarkdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return {
      meta: {
        title: fallbackTitle,
        icon: '📄',
        cover: '',
        tags: [],
        author: '',
        updatedBy: '',
        updatedAt: '',
      },
      body: rawMarkdown,
    };
  }

  const yamlBlock = match[1];
  const body = match[2];
  const meta = {
    title: fallbackTitle,
    icon: '📄',
    cover: '',
    tags: [],
    author: '',
    updatedBy: '',
    updatedAt: '',
  };

  yamlBlock.split(/\r?\n/).forEach((line) => {
    const idx = line.indexOf(':');
    if (idx === -1) return;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (key === 'tags') {
      meta.tags = val
        ? val
            .replace(/^\[|\]$/g, '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
    } else if (key in meta) {
      meta[key] = val.replace(/^["']|["']$/g, '');
    }
  });

  return { meta, body };
}

export function serializeFrontmatter(meta, body) {
  const lines = ['---'];
  if (meta.title) lines.push(`title: ${meta.title.replace(/\r?\n/g, ' ')}`);
  if (meta.icon) lines.push(`icon: ${meta.icon}`);
  if (meta.cover) lines.push(`cover: ${meta.cover}`);
  if (meta.tags && meta.tags.length > 0) lines.push(`tags: ${meta.tags.join(', ')}`);
  if (meta.author) lines.push(`author: ${meta.author}`);
  if (meta.updatedBy) lines.push(`updatedBy: ${meta.updatedBy}`);
  if (meta.updatedAt) lines.push(`updatedAt: ${meta.updatedAt}`);
  lines.push('---', '');
  return lines.join('\n') + (body || '');
}

export function fileNameFromPath(path = '') {
  const parts = path.split('/');
  const last = parts[parts.length - 1] || '';
  return last.replace(/\.md$/i, '');
}
