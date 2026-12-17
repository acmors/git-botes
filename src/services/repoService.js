import * as githubApi from './githubApi';
import { getLocalFiles, saveLocalFiles } from './storage';
import { DEMO_FILES } from './demoData';

function makeLocalSha(content) {
  let hash = 5381;
  for (let i = 0; i < content.length; i++) {
    hash = (hash * 33) ^ content.charCodeAt(i);
  }
  return 'local_' + (hash >>> 0).toString(16) + '_' + content.length;
}

function ensureLocalStore() {
  let store = getLocalFiles();
  if (!store) {
    store = {};
    Object.entries(DEMO_FILES).forEach(([path, content]) => {
      store[path] = { content, sha: makeLocalSha(content) };
    });
    saveLocalFiles(store);
  } else if (store['Bem-vindo ao GitNotion.md'] && !store['Bem-vindo ao GitNotes.md']) {
    const oldContent = store['Bem-vindo ao GitNotion.md'].content || '';
    const migrated = oldContent.replace(/GitNotion/g, 'GitNotes');
    store['Bem-vindo ao GitNotes.md'] = { content: migrated, sha: makeLocalSha(migrated) };
    delete store['Bem-vindo ao GitNotion.md'];
    saveLocalFiles(store);
  }
  return store;
}

export async function testConnection(config) {
  if (config.mode === 'local') {
    ensureLocalStore();
    return { full_name: 'Workspace Local (Offline)', default_branch: 'main', private: true };
  }
  return githubApi.testConnection(config);
}

export async function listNotes(config) {
  if (config.mode === 'local') {
    const store = ensureLocalStore();
    return Object.keys(store)
      .filter((p) => p.endsWith('.md') && !p.startsWith('_gitnotion/'))
      .sort()
      .map((path) => ({ path, sha: store[path].sha }));
  }
  return githubApi.listTree(config);
}

export async function getRawFile(config, path) {
  if (config.mode === 'local') {
    const store = ensureLocalStore();
    const item = store[path];
    if (!item) {
      const err = new Error(`Arquivo não encontrado: ${path}`);
      err.status = 404;
      throw err;
    }
    return { path, sha: item.sha, content: item.content };
  }
  return githubApi.getFile(config, path);
}

export async function saveRawFile(config, path, content, sha, message) {
  if (config.mode === 'local') {
    const store = ensureLocalStore();
    const existing = store[path];
    if (existing && sha && existing.sha !== sha) {
      const err = new Error('Conflito: o arquivo foi alterado em outra aba.');
      err.status = 409;
      throw err;
    }
    const newSha = makeLocalSha(content);
    store[path] = { content, sha: newSha };
    saveLocalFiles(store);
    return { path, sha: newSha };
  }
  return githubApi.saveFile(config, path, content, sha, message);
}

export async function deleteRawFile(config, path, sha, message) {
  if (config.mode === 'local') {
    const store = ensureLocalStore();
    delete store[path];
    saveLocalFiles(store);
    return true;
  }
  return githubApi.deleteFile(config, path, sha, message);
}
