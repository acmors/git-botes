const KEYS = {
  CONFIG: 'gitnotion_config_v1',
  SESSION: 'gitnotion_session_v1',
  THEME: 'gitnotion_theme_v1',
  FAVORITES: 'gitnotion_favorites_v1',
  DRAFTS: 'gitnotion_drafts_v1',
  LOCAL_FILES: 'gitnotion_local_files_v1',
};

export function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToUtf8(base64) {
  const clean = (base64 || '').replace(/\s/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

export function getConfig() {
  try {
    const raw = localStorage.getItem(KEYS.CONFIG);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveConfig(config) {
  localStorage.setItem(KEYS.CONFIG, JSON.stringify(config));
}

export function clearConfig() {
  localStorage.removeItem(KEYS.CONFIG);
}

export function getSession() {
  try {
    const raw = localStorage.getItem(KEYS.SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(KEYS.SESSION);
}

export function getTheme() {
  const saved = localStorage.getItem(KEYS.THEME);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveTheme(theme) {
  localStorage.setItem(KEYS.THEME, theme);
}

export function getFavorites() {
  try {
    const raw = localStorage.getItem(KEYS.FAVORITES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(list) {
  localStorage.setItem(KEYS.FAVORITES, JSON.stringify(list));
}

export function getDraft(path) {
  try {
    const raw = localStorage.getItem(KEYS.DRAFTS);
    const all = raw ? JSON.parse(raw) : {};
    return all[path] || null;
  } catch {
    return null;
  }
}

export function saveDraft(path, content) {
  try {
    const raw = localStorage.getItem(KEYS.DRAFTS);
    const all = raw ? JSON.parse(raw) : {};
    all[path] = { content, updatedAt: Date.now() };
    localStorage.setItem(KEYS.DRAFTS, JSON.stringify(all));
  } catch {
    // ignore quota errors
  }
}

export function clearDraft(path) {
  try {
    const raw = localStorage.getItem(KEYS.DRAFTS);
    if (!raw) return;
    const all = JSON.parse(raw);
    delete all[path];
    localStorage.setItem(KEYS.DRAFTS, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function getLocalFiles() {
  try {
    const raw = localStorage.getItem(KEYS.LOCAL_FILES);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalFiles(files) {
  localStorage.setItem(KEYS.LOCAL_FILES, JSON.stringify(files));
}

export function encodeInviteCode(config) {
  const payload = {
    mode: 'github',
    owner: config.owner,
    repo: config.repo,
    branch: config.branch || 'main',
    token: config.token,
  };
  return 'GN1_' + utf8ToBase64(JSON.stringify(payload));
}

export function decodeInviteCode(code) {
  const trimmed = (code || '').trim();
  if (!trimmed.startsWith('GN1_')) {
    throw new Error('Código de convite inválido. Deve começar com GN1_');
  }
  const parsed = JSON.parse(base64ToUtf8(trimmed.slice(4)));
  if (!parsed.owner || !parsed.repo || !parsed.token) {
    throw new Error('Código de convite incompleto.');
  }
  return {
    mode: 'github',
    owner: parsed.owner,
    repo: parsed.repo,
    branch: parsed.branch || 'main',
    token: parsed.token,
  };
}
