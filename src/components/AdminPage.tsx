import React, { useCallback, useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Edit3,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { BEAN_COLORS, BEAN_FACES } from '../types';
import { BeanAvatar } from './BeanAvatar';

interface AccountRow {
  code: string;
  note: string;
  is_active: number;
  created_at: string;
  profile_count: number;
  vote_count: number;
}

interface AdminProfileRow {
  id: number;
  creator_code: string;
  nickname: string;
  real_name: string;
  exam_type: string;
  persona_tag: string;
  manifesto: string;
  confidence: number;
  bean_color: string;
  bean_face: string;
  created_at: string;
  pass_count: number;
  fail_count: number;
}

interface AdminPageProps {
  onBack: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onBack }) => {
  const [secret, setSecret] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<'accounts' | 'profiles'>('accounts');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Accounts state
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [batchCount, setBatchCount] = useState(10);
  const [batchPrefix, setBatchPrefix] = useState('BEAN');
  const [batchNote, setBatchNote] = useState('');
  const [newCodes, setNewCodes] = useState<string[]>([]);
  const [accountQuery, setAccountQuery] = useState('');

  // Profiles state
  const [profiles, setProfiles] = useState<AdminProfileRow[]>([]);
  const [profileQuery, setProfileQuery] = useState('');
  const [editing, setEditing] = useState<AdminProfileRow | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 2500);
  };

  const fetchAll = useCallback(async (sec: string) => {
    setError('');
    try {
      const [accRes, profRes] = await Promise.all([
        fetch('/api/admin/accounts', { headers: { 'X-Admin-Secret': sec } }),
        fetch('/api/admin/profiles', { headers: { 'X-Admin-Secret': sec } }),
      ]);
      const accData = await accRes.json();
      const profData = await profRes.json();

      if (!accRes.ok) {
        setError(accData.error || '口令错误');
        return;
      }
      if (!profRes.ok) {
        setError(profData.error || '读取档案失败');
        return;
      }

      setAccounts(accData.accounts || []);
      setProfiles(profData.profiles || []);
      setUnlocked(true);
    } catch {
      setError('请求失败，请检查网络连接或 D1 数据库状态');
    }
  }, []);

  const handleGenerate = async () => {
    setError('');
    try {
      const res = await fetch('/api/admin/accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Secret': secret,
        },
        body: JSON.stringify({
          action: 'batch',
          count: batchCount,
          prefix: batchPrefix,
          note: batchNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '生成失败');
        return;
      }
      setNewCodes(data.created || []);
      showNotice(`成功生成 ${(data.created || []).length} 个新账号`);
      fetchAll(secret);
    } catch {
      setError('生成失败');
    }
  };

  const toggleAccount = async (code: string, currentActive: number) => {
    await fetch('/api/admin/accounts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Secret': secret,
      },
      body: JSON.stringify({
        action: 'toggle',
        code,
        is_active: currentActive ? 0 : 1,
      }),
    });
    showNotice(`账号 ${code} 状态已更新`);
    fetchAll(secret);
  };

  const deleteAccount = async (code: string) => {
    if (!window.confirm(`确定要彻底删除账号 ${code} 及其投票记录吗？`)) return;
    await fetch('/api/admin/accounts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Secret': secret,
      },
      body: JSON.stringify({ action: 'delete', code }),
    });
    showNotice(`已删除账号 ${code}`);
    fetchAll(secret);
  };

  const deleteProfile = async (id: number, nickname: string) => {
    if (!window.confirm(`确定要下架并删除考生档案「${nickname}」(#${id}) 吗？`)) return;
    await fetch('/api/admin/profiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Secret': secret,
      },
      body: JSON.stringify({ action: 'delete', id }),
    });
    showNotice(`已删除档案「${nickname}」`);
    fetchAll(secret);
  };

  const saveProfileEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const res = await fetch('/api/admin/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Secret': secret,
        },
        body: JSON.stringify({
          action: 'update',
          ...editing,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '保存修改失败');
      } else {
        setEditing(null);
        showNotice('档案修改已保存');
        fetchAll(secret);
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const filteredAccounts = accounts.filter((a) => {
    const q = accountQuery.trim().toLowerCase();
    return !q || a.code.toLowerCase().includes(q) || (a.note || '').toLowerCase().includes(q);
  });

  const filteredProfiles = profiles.filter((p) => {
    const q = profileQuery.trim().toLowerCase();
    return (
      !q ||
      p.nickname.toLowerCase().includes(q) ||
      (p.real_name || '').toLowerCase().includes(q) ||
      p.exam_type.toLowerCase().includes(q) ||
      p.creator_code.toLowerCase().includes(q) ||
      p.manifesto.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen py-8 px-4">
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bean-card bg-[#FFD32A] px-5 py-2.5 rounded-full font-black text-sm animate-pop-in">
          {toast}
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="bean-card bg-[#A55EEA] text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFD32A] text-[#2D1E2F] border-[3px] border-[#2D1E2F] flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black">管理员统一管理后台</h1>
              <p className="text-xs font-bold text-white/90">
                集中管理所有通行证账号与匿名考生档案
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {unlocked && (
              <button
                type="button"
                onClick={() => fetchAll(secret)}
                className="bean-btn-sm bg-white text-[#2D1E2F] px-3.5 py-2 rounded-2xl font-black text-xs flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                刷新数据
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="bean-btn-sm bg-[#FFD32A] text-[#2D1E2F] px-4 py-2 rounded-2xl font-black text-xs flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              返回考场大厅
            </button>
          </div>
        </div>

        {!unlocked ? (
          <div className="bean-card bg-white rounded-3xl max-w-md mx-auto p-6 space-y-4">
            <h2 className="text-lg font-black">输入管理员口令解锁</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchAll(secret);
              }}
              className="space-y-3"
            >
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="输入 ADMIN_SECRET"
                className="w-full px-4 py-3 rounded-2xl bg-[#FFF9F0] border-[3px] border-[#2D1E2F] font-bold text-sm"
                autoFocus
              />
              {error && (
                <div className="bg-[#FFE4EE] border-2 border-[#FF4D8D] text-[#C81E64] rounded-xl px-3 py-2 text-xs font-bold">
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="bean-btn w-full py-3 rounded-2xl bg-[#00D2D3] font-black text-sm flex items-center justify-center gap-1.5"
              >
                <KeyRound className="w-4 h-4" />
                解锁管理后台
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Tab Switcher */}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setTab('accounts')}
                className={`bean-btn px-5 py-2.5 rounded-2xl font-black text-sm flex items-center gap-2 ${
                  tab === 'accounts' ? 'bg-[#FFD32A]' : 'bg-white'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                通行证账号管理 ({accounts.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('profiles')}
                className={`bean-btn px-5 py-2.5 rounded-2xl font-black text-sm flex items-center gap-2 ${
                  tab === 'profiles' ? 'bg-[#00D2D3]' : 'bg-white'
                }`}
              >
                <Users className="w-4 h-4" />
                考生档案管理 ({profiles.length})
              </button>
            </div>

            {error && (
              <div className="bg-[#FFE4EE] border-2 border-[#FF4D8D] text-[#C81E64] rounded-2xl px-4 py-2.5 text-xs font-bold">
                {error}
              </div>
            )}

            {tab === 'accounts' ? (
              <div className="space-y-5">
                {/* Batch generator */}
                <div className="bean-card bg-white rounded-3xl p-5 space-y-3">
                  <h2 className="text-base font-black">批量发放新通行证账号</h2>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      value={batchPrefix}
                      onChange={(e) => setBatchPrefix(e.target.value)}
                      placeholder="前缀"
                      className="w-24 px-3 py-2 rounded-xl border-2 border-[#2D1E2F] text-sm font-bold uppercase"
                    />
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={batchCount}
                      onChange={(e) => setBatchCount(Number(e.target.value))}
                      className="w-24 px-3 py-2 rounded-xl border-2 border-[#2D1E2F] text-sm font-bold"
                    />
                    <input
                      type="text"
                      value={batchNote}
                      onChange={(e) => setBatchNote(e.target.value)}
                      placeholder="批次备注（如：微信群第一批）"
                      className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border-2 border-[#2D1E2F] text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={handleGenerate}
                      className="bean-btn-sm px-4 py-2 rounded-xl bg-[#00D2D3] font-black text-sm flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      立即生成
                    </button>
                  </div>

                  {newCodes.length > 0 && (
                    <div className="bg-[#FFF9F0] border-2 border-[#2D1E2F] rounded-2xl p-3">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-xs font-black text-[#009E9F]">
                          刚生成的 {newCodes.length} 个通行证：
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(newCodes.join('\n'));
                            showNotice('已复制到剪贴板');
                          }}
                          className="text-xs font-black underline flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" /> 复制全部
                        </button>
                      </div>
                      <div className="text-xs font-mono font-bold break-all">
                        {newCodes.join('  ')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Accounts list */}
                <div className="bean-card bg-white rounded-3xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-black">全部通行证账号</h2>
                    <input
                      type="text"
                      value={accountQuery}
                      onChange={(e) => setAccountQuery(e.target.value)}
                      placeholder="搜索账号或备注..."
                      className="px-3.5 py-1.5 rounded-xl border-2 border-[#2D1E2F] text-xs font-bold"
                    />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b-2 border-[#2D1E2F] text-[#6B5B7B]">
                          <th className="py-2 pr-3">账号</th>
                          <th className="py-2 pr-3">备注</th>
                          <th className="py-2 pr-3">建档 / 投票</th>
                          <th className="py-2 pr-3">状态</th>
                          <th className="py-2 text-right">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F3EBF8]">
                        {filteredAccounts.map((acc) => (
                          <tr key={acc.code}>
                            <td className="py-2.5 pr-3 font-mono font-black">{acc.code}</td>
                            <td className="py-2.5 pr-3 font-bold text-[#6B5B7B]">{acc.note || '-'}</td>
                            <td className="py-2.5 pr-3 font-bold">
                              {acc.profile_count} 份 / {acc.vote_count} 票
                            </td>
                            <td className="py-2.5 pr-3">
                              <span
                                className={`px-2 py-0.5 rounded-lg border border-[#2D1E2F] font-black ${
                                  acc.is_active ? 'bg-[#2ED573]' : 'bg-[#FFE4EE] text-[#C81E64]'
                                }`}
                              >
                                {acc.is_active ? '启用中' : '已停用'}
                              </span>
                            </td>
                            <td className="py-2.5 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => toggleAccount(acc.code, acc.is_active)}
                                className="px-2.5 py-1 rounded-lg border-2 border-[#2D1E2F] bg-[#FFF9F0] font-black cursor-pointer"
                              >
                                {acc.is_active ? '停用' : '启用'}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteAccount(acc.code)}
                                className="px-2 py-1 rounded-lg border-2 border-[#2D1E2F] bg-[#FFE4EE] text-[#C81E64] font-black cursor-pointer inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> 删除
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              /* Profiles Management Tab */
              <div className="bean-card bg-white rounded-3xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-black">全部考生档案（支持直接修改与下架）</h2>
                  <input
                    type="text"
                    value={profileQuery}
                    onChange={(e) => setProfileQuery(e.target.value)}
                    placeholder="搜花名 / 考试 / 创建账号..."
                    className="px-3.5 py-1.5 rounded-xl border-2 border-[#2D1E2F] text-xs font-bold w-60"
                  />
                </div>

                <div className="space-y-3">
                  {filteredProfiles.map((p) => (
                    <div
                      key={p.id}
                      className="border-2 border-[#2D1E2F] rounded-2xl p-3.5 bg-[#FFF9F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <BeanAvatar color={p.bean_color} face={p.bean_face} size={54} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="text-xs font-mono font-black text-[#6B5B7B]">#{p.id}</span>
                            <span className="font-black text-sm">
                              {p.real_name ? `${p.real_name}（外面：${p.nickname}）` : p.nickname}
                            </span>
                            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#FFD32A] border border-[#2D1E2F]">
                              {p.exam_type}
                            </span>
                            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#E8DAFF] border border-[#2D1E2F]">
                              {p.persona_tag}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-[#2D1E2F] truncate max-w-xl">
                            “{p.manifesto}”
                          </p>
                          <div className="mt-1 text-[11px] font-bold text-[#6B5B7B] flex flex-wrap gap-3">
                            <span>创建账号：{p.creator_code}</span>
                            <span>自称把握：{p.confidence}%</span>
                            <span className="text-[#009E9F]">考得上 {p.pass_count} 票</span>
                            <span className="text-[#E83E8C]">考不上 {p.fail_count} 票</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditing({ ...p })}
                          className="bean-btn-sm px-3 py-1.5 rounded-xl bg-[#FFD32A] font-black text-xs flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> 修改
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProfile(p.id, p.nickname)}
                          className="bean-btn-sm px-3 py-1.5 rounded-xl bg-[#FFE4EE] text-[#C81E64] font-black text-xs flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> 删除
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredProfiles.length === 0 && (
                    <div className="text-center py-8 text-sm font-bold text-[#6B5B7B]">
                      暂无匹配的考生档案
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bean-card bg-[#FFF9F0] rounded-3xl max-w-lg w-full p-6 my-8 animate-pop-in relative">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="bean-btn-sm absolute top-4 right-4 w-9 h-9 rounded-full bg-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-black mb-4">修改考生档案 #{editing.id}</h3>

            <form onSubmit={saveProfileEdit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-black">糖豆颜色</label>
                    <input
                      type="color"
                      value={editing.bean_color}
                      onChange={(e) => setEditing({ ...editing, bean_color: e.target.value })}
                      className="w-6 h-6 rounded border border-[#2D1E2F] cursor-pointer p-0"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {BEAN_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setEditing({ ...editing, bean_color: c.hex })}
                        className={`w-6 h-6 rounded-full border-2 border-[#2D1E2F] cursor-pointer ${
                          editing.bean_color.toLowerCase() === c.hex.toLowerCase()
                            ? 'ring-2 ring-[#2D1E2F] scale-115'
                            : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black mb-1">表情</label>
                  <select
                    value={editing.bean_face}
                    onChange={(e) => setEditing({ ...editing, bean_face: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl border-2 border-[#2D1E2F] bg-white text-xs font-bold"
                  >
                    {BEAN_FACES.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black mb-1">真名（仅登录后可见）</label>
                  <input
                    type="text"
                    maxLength={24}
                    value={editing.real_name || ''}
                    onChange={(e) => setEditing({ ...editing, real_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#2D1E2F] bg-white text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black mb-1">外面的名字（路人可见）</label>
                  <input
                    type="text"
                    maxLength={24}
                    value={editing.nickname}
                    onChange={(e) => setEditing({ ...editing, nickname: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#2D1E2F] bg-white text-sm font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black mb-1">目标考试（自定义）</label>
                  <input
                    type="text"
                    maxLength={20}
                    value={editing.exam_type}
                    onChange={(e) => setEditing({ ...editing, exam_type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#2D1E2F] bg-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black mb-1">备考人设（自定义）</label>
                  <input
                    type="text"
                    maxLength={24}
                    value={editing.persona_tag}
                    onChange={(e) => setEditing({ ...editing, persona_tag: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#2D1E2F] bg-white text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-black mb-1">
                  <span>自称把握度</span>
                  <span>{editing.confidence}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={editing.confidence}
                  onChange={(e) => setEditing({ ...editing, confidence: Number(e.target.value) })}
                  className="w-full accent-[#FF4D8D]"
                />
              </div>

              <div>
                <label className="block text-xs font-black mb-1">考前宣言</label>
                <textarea
                  maxLength={120}
                  rows={2}
                  value={editing.manifesto}
                  onChange={(e) => setEditing({ ...editing, manifesto: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#2D1E2F] bg-white text-sm font-medium resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingEdit}
                className="bean-btn w-full py-2.5 rounded-2xl bg-[#00D2D3] font-black text-sm flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                {savingEdit ? '保存中...' : '保存修改'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
