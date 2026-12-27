import React, { useState } from 'react';
import { Ticket, X } from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (code: string, createdCount: number, maxProfiles: number) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onSuccess }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError('请先输入发放给你的通行证账号！');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '验证失败，请检查账号');
      } else {
        onSuccess(data.code, data.createdCount, data.maxProfiles);
        setCode('');
        onClose();
      }
    } catch {
      setError('网络开小差了，请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bean-card bg-[#FFF9F0] rounded-3xl max-w-md w-full p-6 animate-pop-in relative">
        <button
          type="button"
          onClick={onClose}
          className="bean-btn-sm absolute top-4 right-4 w-9 h-9 rounded-full bg-white flex items-center justify-center"
          aria-label="关闭"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FFD32A] border-[3px] border-[#2D1E2F] flex items-center justify-center">
            <Ticket className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black">考场通行证验票处</h2>
            <p className="text-xs font-bold text-[#6B5B7B]">纯路人可围观，建档与投票需凭号上车</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-black mb-1.5">输入发放的用户账号</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="请输入管理员发放的通行证账号"
              className="w-full px-4 py-3 rounded-2xl bg-white border-[3px] border-[#2D1E2F] font-bold uppercase focus:outline-none focus:ring-4 focus:ring-[#00D2D3]"
              autoFocus
            />
          </div>

          {error && (
            <div className="bg-[#FFE4EE] border-2 border-[#FF4D8D] text-[#C81E64] rounded-xl px-3 py-2 text-xs font-bold">
              {error}
            </div>
          )}

          <div className="bg-[#E8DAFF]/60 border-2 border-[#2D1E2F] rounded-2xl p-3 text-xs font-bold text-[#4A3560]">
            🔒 全站严格匿名：系统仅用于校验投票资格与防刷票，前台绝不展示你的账号信息。
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="bean-btn flex-1 py-3 rounded-2xl bg-white font-black text-sm"
            >
              先围观一下
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bean-btn flex-1 py-3 rounded-2xl bg-[#00D2D3] font-black text-sm"
            >
              {loading ? '验票中...' : '立即上车！🚀'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
