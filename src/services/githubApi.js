import { utf8ToBase64, base64ToUtf8 } from './storage';

const API_BASE = 'https://api.github.com';

function buildHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

function encodePath(path) {
  return path
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

async function handleResponse(res) {
  if (res.ok) {
    if (res.status === 204) return null;
    return res.json();
  }
  let message = `Erro GitHub API (${res.status})`;
  try {
    const data = await res.json();
    if (data?.message) message = data.message;
  } catch {
    // ignore json parse error
  }
  const err = new Error(message);
  err.status = res.status;
  throw err;
}

export async function testConnection(config) {
  const { owner, repo, token } = config;
  const res = await fetch(`${API_BASE}/repos/${owner}/${repo}`, {
    headers: buildHeaders(token),
    cache: 'no-store',
  });
  return handleResponse(res);
}

export async function listTree(config) {
  const { owner, repo, branch = 'main', token } = config;
  const res = await fetch(
    `${API_BASE}/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    {
      headers: buildHeaders(token),
      cache: 'no-store',
    }
  );
  const data = await handleResponse(res);
  return (data.tree || []).filter(
    (item) =>
      item.type === 'blob' &&
      item.path.endsWith('.md') &&
      !item.path.startsWith('_gitnotion/')
  );
}

export async function getFile(config, path) {
  const { owner, repo, branch = 'main', token } = config;
  const res = await fetch(
    `${API_BASE}/repos/${owner}/${repo}/contents/${encodePath(path)}?ref=${encodeURIComponent(branch)}`,
    {
      headers: buildHeaders(token),
      cache: 'no-store',
    }
  );
  const data = await handleResponse(res);
  return {
    path: data.path,
    sha: data.sha,
    content: base64ToUtf8(data.content || ''),
  };
}

export async function saveFile(config, path, content, sha, message) {
  const { owner, repo, branch = 'main', token } = config;
  const body = {
    message: message || `Atualiza ${path}`,
    content: utf8ToBase64(content),
    branch,
  };
  if (sha) body.sha = sha;

  const res = await fetch(
    `${API_BASE}/repos/${owner}/${repo}/contents/${encodePath(path)}`,
    {
      method: 'PUT',
      headers: buildHeaders(token),
      body: JSON.stringify(body),
    }
  );
  const data = await handleResponse(res);
  return {
    path: data.content?.path || path,
    sha: data.content?.sha,
  };
}

export async function deleteFile(config, path, sha, message) {
  const { owner, repo, branch = 'main', token } = config;
  const res = await fetch(
    `${API_BASE}/repos/${owner}/${repo}/contents/${encodePath(path)}`,
    {
      method: 'DELETE',
      headers: buildHeaders(token),
      body: JSON.stringify({
        message: message || `Remove ${path}`,
        sha,
        branch,
      }),
    }
  );
  return handleResponse(res);
}
