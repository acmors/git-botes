import React, { useState, useEffect } from 'react';
import {
  X,
  Users,
  UserPlus,
  Trash2,
  KeyRound,
  Copy,
  Check,
  Shield,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  loadUsers,
  addTeamMember,
  removeTeamMember,
  resetMemberPassword,
  AVATAR_COLORS,
} from '../services/authService';
import { encodeInviteCode } from '../services/storage';

export default function TeamModal({ isOpen, config, session, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  // New user form
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('member');
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[1]);

  const isAdmin = session?.role === 'admin';

  useEffect(() => {
    if (isOpen) {
      fetchTeam();
    }
  }, [isOpen]);

  async function fetchTeam() {
    setLoading(true);
    setError('');
    try {
      const state = await loadUsers(config);
      setUsers(state.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await addTeamMember(
        config,
        { name, username, password, role, avatarColor },
        session?.name || 'Admin'
      );
      setUsers(res.users);
      setName('');
      setUsername('');
      setPassword('');
      setRole('member');
      setAvatarColor(AVATAR_COLORS[(res.users.length + 1) % AVATAR_COLORS.length]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (user) => {
    if (!window.confirm(`Remover "${user.name}" (@${user.username}) da equipe?`)) return;
    setError('');
    setSaving(true);
    try {
      const res = await removeTeamMember(config, user.id, session?.name || 'Admin');
      setUsers(res.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (user) => {
    const nextPass = window.prompt(`Digite a nova senha para ${user.name} (mín. 4 caracteres):`);
    if (!nextPass) return;
    setError('');
    setSaving(true);
    try {
      await resetMemberPassword(config, user.id, nextPass, session?.name || 'Admin');
      alert(`Senha de ${user.name} atualizada com sucesso!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyInvite = () => {
    try {
      const code = encodeInviteCode(config);
      navigator.clipboard.writeText(code);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2500);
    } catch {
      alert('Não foi possível copiar o código.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <Users size={18} className="text-indigo-500" />
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">
              Equipe & Acessos
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 font-medium">
              {users.length} {users.length === 1 ? 'membro' : 'membros'} (5+ suportados)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Shareable Team Invite Code (GitHub mode) */}
          {config?.mode === 'github' && isAdmin && (
            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                  Código de Convite Rápido da Equipe
                </div>
                <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 mt-0.5">
                  Envie este código para os outros membros colarem na tela inicial — eles não precisam configurar o PAT manualmente.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                {copiedInvite ? <Check size={14} /> : <Copy size={14} />}
                {copiedInvite ? 'Copiado!' : 'Copiar Convite'}
              </button>
            </div>
          )}

          {/* Members List */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
              Membros Cadastrados
            </div>
            {loading ? (
              <div className="py-6 flex justify-center text-neutral-400">
                <Loader2 size={20} className="animate-spin" />
              </div>
            ) : (
              <div className="space-y-2">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: u.avatarColor || '#6366f1' }}
                      >
                        {(u.name || 'U').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5 truncate">
                          {u.name}
                          {u.role === 'admin' && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 font-semibold">
                              <Shield size={10} /> Admin
                            </span>
                          )}
                          {u.id === session?.id && (
                            <span className="text-[10px] text-neutral-400">(você)</span>
                          )}
                        </div>
                        <div className="text-xs text-neutral-500">@{u.username}</div>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleResetPassword(u)}
                          disabled={saving}
                          title="Redefinir senha"
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-800"
                        >
                          <KeyRound size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(u)}
                          disabled={saving}
                          title="Remover membro"
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add New Member Form (Admin only) */}
          {isAdmin && (
            <form
              onSubmit={handleAddMember}
              className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                <UserPlus size={14} className="text-indigo-500" />
                Adicionar Novo Membro
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome completo (ex: Carlos)"
                  required
                  className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500"
                />
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Usuário de login (ex: carlos)"
                  required
                  className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Senha inicial (mín. 4 chars)"
                  required
                  minLength={4}
                  className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500"
                />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 outline-none focus:border-indigo-500"
                >
                  <option value="member">Membro (Editor)</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-neutral-500 mr-1">Cor:</span>
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatarColor(c)}
                      className={`w-5 h-5 rounded-full transition-transform ${
                        avatarColor === c ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-60"
                >
                  {saving && <Loader2 size={13} className="animate-spin" />}
                  Cadastrar Membro
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
