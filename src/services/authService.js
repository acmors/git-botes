import { getRawFile, saveRawFile } from './repoService';

export const USERS_FILE_PATH = '_gitnotion/users.json';

export const AVATAR_COLORS = [
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#0ea5e9',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6',
];

async function sha256Hex(text) {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback determinístico caso esteja em contexto HTTP não-localhost
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

export async function hashPassword(password, salt) {
  return sha256Hex(`${salt}::gitnotion::${password}`);
}

function createSalt() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export async function loadUsers(config) {
  try {
    const file = await getRawFile(config, USERS_FILE_PATH);
    const parsed = JSON.parse(file.content);
    return {
      exists: true,
      sha: file.sha,
      users: Array.isArray(parsed.users) ? parsed.users : [],
    };
  } catch (err) {
    if (err.status === 404) {
      return { exists: false, sha: null, users: [] };
    }
    throw err;
  }
}

export async function saveUsers(config, users, sha, actorName = 'Admin') {
  const payload = JSON.stringify(
    {
      version: 1,
      updatedAt: new Date().toISOString(),
      users,
    },
    null,
    2
  );
  const res = await saveRawFile(
    config,
    USERS_FILE_PATH,
    payload,
    sha,
    `[${actorName}] Atualiza membros da equipe`
  );
  return { sha: res.sha, users };
}

export async function ensureDemoUsers(config) {
  const state = await loadUsers(config);
  if (state.exists && state.users.length > 0) return state;

  const salt = createSalt();
  const passwordHash = await hashPassword('123456', salt);
  const initialUsers = [
    {
      id: 'usr_admin',
      username: 'admin',
      name: 'Administrador',
      role: 'admin',
      avatarColor: AVATAR_COLORS[0],
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    },
  ];
  const saved = await saveUsers(config, initialUsers, state.sha, 'Sistema');
  return { exists: true, sha: saved.sha, users: initialUsers };
}

export async function registerFirstAdmin(config, { name, username, password }) {
  const cleanUser = username.trim().toLowerCase();
  if (!cleanUser || !name.trim() || password.length < 4) {
    throw new Error('Preencha nome, usuário e senha (mínimo 4 caracteres).');
  }
  const state = await loadUsers(config);
  const salt = createSalt();
  const passwordHash = await hashPassword(password, salt);
  const adminUser = {
    id: 'usr_' + Date.now().toString(36),
    username: cleanUser,
    name: name.trim(),
    role: 'admin',
    avatarColor: AVATAR_COLORS[0],
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  const saved = await saveUsers(config, [adminUser], state.sha, adminUser.name);
  return { user: toSessionUser(adminUser), sha: saved.sha };
}

export async function authenticate(config, username, password) {
  const cleanUser = username.trim().toLowerCase();
  const state = await loadUsers(config);
  const found = state.users.find((u) => u.username.toLowerCase() === cleanUser);
  if (!found) {
    throw new Error('Usuário ou senha incorretos.');
  }
  const candidate = await hashPassword(password, found.salt);
  if (candidate !== found.passwordHash) {
    throw new Error('Usuário ou senha incorretos.');
  }
  return toSessionUser(found);
}

export async function addTeamMember(config, { name, username, password, role = 'member', avatarColor }, actorName) {
  const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  if (!cleanUser || !name.trim() || password.length < 4) {
    throw new Error('Informe nome, usuário válido e senha (mín. 4 caracteres).');
  }
  const state = await loadUsers(config);
  if (state.users.some((u) => u.username.toLowerCase() === cleanUser)) {
    throw new Error(`O usuário "${cleanUser}" já existe na equipe.`);
  }
  const salt = createSalt();
  const passwordHash = await hashPassword(password, salt);
  const newUser = {
    id: 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
    username: cleanUser,
    name: name.trim(),
    role,
    avatarColor: avatarColor || AVATAR_COLORS[state.users.length % AVATAR_COLORS.length],
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  const updated = [...state.users, newUser];
  const saved = await saveUsers(config, updated, state.sha, actorName);
  return { users: saved.users, sha: saved.sha };
}

export async function removeTeamMember(config, userId, actorName) {
  const state = await loadUsers(config);
  const target = state.users.find((u) => u.id === userId);
  if (!target) return state;
  const admins = state.users.filter((u) => u.role === 'admin');
  if (target.role === 'admin' && admins.length <= 1) {
    throw new Error('Não é possível remover o único administrador da equipe.');
  }
  const updated = state.users.filter((u) => u.id !== userId);
  const saved = await saveUsers(config, updated, state.sha, actorName);
  return { users: saved.users, sha: saved.sha };
}

export async function resetMemberPassword(config, userId, newPassword, actorName) {
  if (!newPassword || newPassword.length < 4) {
    throw new Error('A nova senha precisa ter pelo menos 4 caracteres.');
  }
  const state = await loadUsers(config);
  const salt = createSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  const updated = state.users.map((u) =>
    u.id === userId ? { ...u, salt, passwordHash } : u
  );
  const saved = await saveUsers(config, updated, state.sha, actorName);
  return { users: saved.users, sha: saved.sha };
}

export function toSessionUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    avatarColor: user.avatarColor || AVATAR_COLORS[0],
    loginAt: new Date().toISOString(),
  };
}
