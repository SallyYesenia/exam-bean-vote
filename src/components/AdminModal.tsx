import React, { useState } from 'react';
import { Copy, KeyRound, Plus, ShieldAlert, X } from 'lucide-react';

interface AccountRow {
  code: string;
  note: string;
  is_active: number;
  profile_count: number;
  vote_count: number;
}

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ open, onClose }) => {
  const [secret, setSecret] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [batchCount, setBatchCount] = useState(10);
  const [batchNote, setBatchNote] = useState('');
  const [newCodes, setNewCodes] = useState<string[]>([]);
  const [error, setError] = useState('');

  if (!open) return null;

  const loadAccounts = async (sec: string) => {
    setError('');
    try {
      const res = await fetch('/api/admin/accounts', {
        headers: { 'X-Admin-Secret': sec },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '口令错误');
        return;
      }
      setAccounts(data.accounts || []);
      setUnlocked(true);
    } catch {
      setError('请求失败');
    }
  };

  const handleGenerate = async () => {
    setError('');
    const res = await fetch('/api/admin/accounts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Secret': secret,
      },
      body: JSON.stringify({
        action: 'batch',
        count: batchCount,
        prefix: 'BEAN',
        note: batchNote,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewCodes(data.created || []);
      loadAccounts(secret);
    } else {
      setError(data.error || '生成失败');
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
    loadAccounts(secret);
  };

  const copyNewCodes = () => {
    navigator.clipboard.writeText(newCodes.join('\n'));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bean-card bg-[#FFF9F0] rounded-3xl max-w-xl w-full p-6 my-8 animate-pop-in relative">
        <button
          type="button"
          onClick={onClose}
          className="bean-btn-sm absolute top-4 right-4 w-9 h-9 rounded-full bg-white flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#A55EEA] text-white border-2 border-[#2D1E2F] flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black">管理员发号后台</h2>
            <p className="text-xs font-bold text-[#6B5B7B]">批量生成通行证账号与启停控制</p>
          </div>
        </div>

        {!unlocked ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="输入管理员口令 (ADMIN_SECRET)"
                className="flex-1 px-3.5 py-2.5 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] text-sm font-bold"
              />
              <button
                type="button"
                onClick={() => loadAccounts(secret)}
                className="bean-btn-sm px-4 rounded-2xl bg-[#FFD32A] font-black text-sm flex items-center gap-1"
              >
                <KeyRound className="w-4 h-4" />
                解锁
              </button>
            </div>
            {error && <p className="text-xs font-bold text-[#FF4D8D]">{error}</p>}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white border-2 border-[#2D1E2F] rounded-2xl p-3.5 space-y-2.5">
              <div className="text-xs font-black">批量生成新账号</div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={batchCount}
                  onChange={(e) => setBatchCount(Number(e.target.value))}
                  className="w-20 px-2.5 py-1.5 rounded-xl border-2 border-[#2D1E2F] text-sm font-bold"
                />
                <input
                  type="text"
                  value={batchNote}
                  onChange={(e) => setBatchNote(e.target.value)}
                  placeholder="批次备注（可选，如：微信群第一批）"
                  className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border-2 border-[#2D1E2F] text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="bean-btn-sm px-3.5 py-1.5 rounded-xl bg-[#00D2D3] font-black text-xs flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  生成
                </button>
              </div>

              {newCodes.length > 0 && (
                <div className="bg-[#FFF9F0] border-2 border-[#2D1E2F] rounded-xl p-2.5">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-black text-[#009E9F]">
                      刚生成的 {newCodes.length} 个账号：
                    </span>
                    <button
                      type="button"
                      onClick={copyNewCodes}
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

            <div className="max-h-60 overflow-y-auto border-2 border-[#2D1E2F] rounded-2xl bg-white divide-y-2 divide-[#F3EBF8]">
              {accounts.map((acc) => (
                <div key={acc.code} className="px-3.5 py-2 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-black mr-2">{acc.code}</span>
                    <span className="text-[#6B5B7B] font-bold">
                      建档 {acc.profile_count} · 投票 {acc.vote_count}
                    </span>
                    {acc.note && <span className="ml-2 text-[#A55EEA] font-bold">[{acc.note}]</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleAccount(acc.code, acc.is_active)}
                    className={`px-2.5 py-1 rounded-lg border-2 border-[#2D1E2F] font-black cursor-pointer ${
                      acc.is_active ? 'bg-[#2ED573]' : 'bg-[#FFE4EE] text-[#C81E64]'
                    }`}
                  >
                    {acc.is_active ? '启用中' : '已停用'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
