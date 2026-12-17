import React, { useState, useEffect } from 'react';
import {
  Github,
  KeyRound,
  Lock,
  User,
  Sparkles,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Loader2,
  HardDrive,
  Ticket,
  ArrowLeft,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';
import { testConnection } from '../services/repoService';
import {
  loadUsers,
  ensureDemoUsers,
  registerFirstAdmin,
  authenticate,
} from '../services/authService';
import { decodeInviteCode } from '../services/storage';

const LOGIN_STYLE_KEY = 'gitnotion_login_style_v1';

export default function AuthGate({
  initialConfig,
  theme,
  onToggleTheme,
  onComplete,
}) {
  // 'connect' | 'login' | 'setup-admin'
  const [step, setStep] = useState(initialConfig ? 'login' : 'connect');
  const [connectTab, setConnectTab] = useState('github'); // 'github' | 'invite'

  // 'notion' (default clean Notion/Confluence look) | 'vibrant' (original fallback)
  const [loginStyle, setLoginStyle] = useState(() => {
    return localStorage.getItem(LOGIN_STYLE_KEY) || 'notion';
  });

  // Config state
  const [config, setConfig] = useState(
    initialConfig || {
      mode: 'github',
      owner: '',
      repo: '',
      branch: 'main',
      token: '',
    }
  );
  const [inviteCode, setInviteCode] = useState('');

  // Auth form state
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const isVibrant = loginStyle === 'vibrant';

  const toggleLoginStyle = () => {
    const next = isVibrant ? 'notion' : 'vibrant';
    setLoginStyle(next);
    localStorage.setItem(LOGIN_STYLE_KEY, next);
  };

  useEffect(() => {
    if (initialConfig) {
      checkUsersForConfig(initialConfig);
    }
  }, []);

  async function checkUsersForConfig(cfg) {
    setLoading(true);
    setError('');
    try {
      if (cfg.mode === 'local') {
        await ensureDemoUsers(cfg);
        setStep('login');
      } else {
        const state = await loadUsers(cfg);
        if (!state.exists || state.users.length === 0) {
          setStep('setup-admin');
        } else {
          setStep('login');
        }
      }
    } catch (err) {
      setError(err.message || 'Erro ao verificar usuários do workspace.');
      setStep('connect');
    } finally {
      setLoading(false);
    }
  }

  const handleConnectGitHub = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setLoading(true);
    try {
      const cfg = {
        mode: 'github',
        owner: config.owner.trim(),
        repo: config.repo.trim(),
        branch: config.branch.trim() || 'main',
        token: config.token.trim(),
      };
      if (!cfg.owner || !cfg.repo || !cfg.token) {
        throw new Error('Preencha usuário GitHub, nome do repositório e token PAT.');
      }
      const info = await testConnection(cfg);
      if (info?.default_branch && !config.branch.trim()) {
        cfg.branch = info.default_branch;
      }
      setConfig(cfg);
      setStatusMsg(`Conectado a ${info.full_name}!`);
      await checkUsersForConfig(cfg);
    } catch (err) {
      setError(err.message || 'Não foi possível conectar ao repositório.');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectInvite = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const cfg = decodeInviteCode(inviteCode);
      await testConnection(cfg);
      setConfig(cfg);
      await checkUsersForConfig(cfg);
    } catch (err) {
      setError(err.message || 'Código de convite inválido ou expirado.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseLocalDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const localCfg = {
        mode: 'local',
        owner: 'local',
        repo: 'workspace-local',
        branch: 'main',
        token: '',
      };
      await testConnection(localCfg);
      await ensureDemoUsers(localCfg);
      setConfig(localCfg);
      setUsername('admin');
      setPassword('123456');
      setStep('login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterAdmin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user } = await registerFirstAdmin(config, { name, username, password });
      onComplete(config, user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await authenticate(config, username, password);
      onComplete(config, session);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const primaryBtnClass = isVibrant
    ? 'w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 transition-colors'
    : 'w-full py-2.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] dark:bg-[#3b82f6] dark:hover:bg-[#2563eb] text-white text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60 transition-colors';

  const inputClass = isVibrant
    ? 'w-full px-3 py-2 rounded-xl text-sm bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500'
    : 'w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-[#191919] border border-neutral-300/90 dark:border-neutral-700/90 outline-none focus:border-[#2563eb] dark:focus:border-[#3b82f6] transition-colors';

  return (
    <div
      className={
        isVibrant
          ? 'min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-neutral-50 via-indigo-50/30 to-neutral-100 dark:from-[#141414] dark:via-[#191924] dark:to-[#141414] relative'
          : 'min-h-screen flex flex-col items-center justify-center p-4 bg-[#fbfbfa] dark:bg-[#191919] relative'
      }
    >
      {/* Top-right controls: Visual style fallback + Theme toggle */}
      <div className="absolute top-5 right-5 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleLoginStyle}
          title="Alternar entre visual limpo (Notion/Confluence) e visual vibrante (fallback)"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#232323] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
        >
          <Palette size={13} />
          <span>{isVibrant ? 'Visual: Vibrante' : 'Visual: Clássico'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          className="p-2 rounded-lg bg-white dark:bg-[#232323] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
          title="Alternar tema"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>

      <div className="w-full max-w-[410px]">
        {/* Brand Header */}
        <div className={isVibrant ? 'text-center mb-6' : 'mb-6 flex items-center gap-3 px-1'}>
          {isVibrant ? (
            <>
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25 mb-3">
                <Sparkles size={22} />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
                GitNotes
              </h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                Documentação estilo Notion, gráficos ilimitados & equipe no GitHub
              </p>
            </>
          ) : (
            <>
              <div className="w-9 h-9 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center shrink-0">
                <BookOpen size={18} />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100 leading-tight">
                  GitNotes
                </h1>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Workspace de documentação & dados no GitHub
                </p>
              </div>
            </>
          )}
        </div>

        {/* Main Card */}
        <div
          className={
            isVibrant
              ? 'rounded-3xl bg-white/95 dark:bg-[#202020]/95 backdrop-blur-md border border-neutral-200/90 dark:border-neutral-800 shadow-xl p-6'
              : 'rounded-2xl bg-white dark:bg-[#202020] border border-neutral-200/90 dark:border-neutral-800 shadow-sm p-6'
          }
        >
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {statusMsg && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* STEP 1: CONNECT REPO */}
          {step === 'connect' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#191919] border border-neutral-200/60 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setConnectTab('github')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    connectTab === 'github'
                      ? 'bg-white dark:bg-[#2a2a2a] text-neutral-900 dark:text-white shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
                  }`}
                >
                  <Github size={13} /> Repositório GitHub
                </button>
                <button
                  type="button"
                  onClick={() => setConnectTab('invite')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    connectTab === 'invite'
                      ? 'bg-white dark:bg-[#2a2a2a] text-neutral-900 dark:text-white shadow-2xs'
                      : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
                  }`}
                >
                  <Ticket size={13} /> Código de Convite
                </button>
              </div>

              {connectTab === 'github' ? (
                <form onSubmit={handleConnectGitHub} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Usuário GitHub
                      </label>
                      <input
                        value={config.owner}
                        onChange={(e) => setConfig({ ...config, owner: e.target.value })}
                        placeholder="seu-usuario"
                        required
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Repo Privado
                      </label>
                      <input
                        value={config.repo}
                        onChange={(e) => setConfig({ ...config, repo: e.target.value })}
                        placeholder="minhas-notas"
                        required
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Branch (padrão: main)
                    </label>
                    <input
                      value={config.branch}
                      onChange={(e) => setConfig({ ...config, branch: e.target.value })}
                      placeholder="main"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Fine-grained Personal Access Token (PAT)
                    </label>
                    <div className="relative">
                      <KeyRound
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                      />
                      <input
                        type="password"
                        value={config.token}
                        onChange={(e) => setConfig({ ...config, token: e.target.value })}
                        placeholder="github_pat_..."
                        required
                        className={`${inputClass} pl-9 font-mono`}
                      />
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Salvo apenas no seu navegador. Permissão: Contents (Read & Write).
                    </p>
                  </div>

                  <button type="submit" disabled={loading} className={primaryBtnClass}>
                    {loading && <Loader2 size={15} className="animate-spin" />}
                    Conectar & Continuar
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConnectInvite} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Cole o Código de Convite da sua equipe
                    </label>
                    <textarea
                      rows={3}
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="GN1_..."
                      required
                      className={`${inputClass} text-xs font-mono`}
                    />
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Peça ao administrador o código em <strong>Equipe → Código de Convite</strong>.
                    </p>
                  </div>
                  <button type="submit" disabled={loading} className={primaryBtnClass}>
                    {loading && <Loader2 size={15} className="animate-spin" />}
                    Entrar com Convite
                  </button>
                </form>
              )}

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-200 dark:border-neutral-800" />
                </div>
                <div className="relative flex justify-center text-[11px]">
                  <span className="px-2 bg-white dark:bg-[#202020] text-neutral-400">
                    ou acesse sem configurar GitHub
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUseLocalDemo}
                disabled={loading}
                className="w-full py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 text-neutral-700 dark:text-neutral-300 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <HardDrive size={14} className="text-neutral-500" />
                Usar Modo Local / Demo (Offline)
              </button>
            </div>
          )}

          {/* STEP 2A: FIRST ADMIN SETUP */}
          {step === 'setup-admin' && (
            <form onSubmit={handleRegisterAdmin} className="space-y-3.5">
              <div>
                <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Criar conta do Administrador
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Primeiro acesso neste repositório. Depois você poderá cadastrar os demais membros (5+ pessoas).
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Seu Nome
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Maria Silva"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Usuário de Login
                </label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ex: maria"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Senha (mínimo 4 caracteres)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  required
                  minLength={4}
                  className={inputClass}
                />
              </div>

              <button type="submit" disabled={loading} className={primaryBtnClass}>
                {loading && <Loader2 size={15} className="animate-spin" />}
                Criar Conta Admin & Entrar
              </button>
            </form>
          )}

          {/* STEP 2B: TEAM LOGIN */}
          {step === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                    Entrar no Workspace
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {config.mode === 'local'
                      ? 'Modo Local (demo: admin / 123456)'
                      : `${config.owner}/${config.repo}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('connect');
                  }}
                  className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
                >
                  <ArrowLeft size={13} /> Trocar repo
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Usuário
                </label>
                <div className="relative">
                  <User
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="seu-usuario"
                    required
                    autoFocus
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Senha
                </label>
                <div className="relative">
                  <Lock
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                  />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    required
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className={primaryBtnClass}>
                {loading && <Loader2 size={15} className="animate-spin" />}
                Entrar
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
