import { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { Eye, LogOut, Plus, Search, Settings, Sparkles, Ticket } from 'lucide-react';
import { FAIL_QUIPS, PASS_QUIPS, Profile } from './types';
import { ProfileCard } from './components/ProfileCard';
import { AuthModal } from './components/AuthModal';
import { CreateProfileModal } from './components/CreateProfileModal';
import { AdminPage } from './components/AdminPage';

const STORAGE_KEY = 'exam_bean_account_code';

type SortMode = 'newest' | 'highest_pass' | 'highest_fail' | 'hottest';

export function App() {
  const [accountCode, setAccountCode] = useState<string>(() => localStorage.getItem(STORAGE_KEY) || '');
  const [authenticated, setAuthenticated] = useState(false);
  const [myCreatedCount, setMyCreatedCount] = useState(0);
  const [maxProfiles, setMaxProfiles] = useState(50);

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingId, setVotingId] = useState<number | null>(null);

  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const [authOpen, setAuthOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(() => window.location.hash === '#/admin');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const fetchProfiles = useCallback(async (codeToUse: string) => {
    setLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (codeToUse) {
        headers['X-Bean-Account'] = codeToUse;
      }
      const res = await fetch('/api/profiles', { headers });
      const data = await res.json();
      setProfiles(data.profiles || []);
      setAuthenticated(Boolean(data.authenticated));
      setMyCreatedCount(data.myCreatedCount ?? 0);
      setMaxProfiles(data.maxProfiles ?? 50);
      if (codeToUse && !data.authenticated) {
        localStorage.removeItem(STORAGE_KEY);
        setAccountCode('');
      }
    } catch {
      showToast('考场信号不太好，刷新试试看 📡');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchProfiles(accountCode);
  }, [accountCode, fetchProfiles]);

  const handleAuthSuccess = (code: string, createdCount: number, maxP: number) => {
    localStorage.setItem(STORAGE_KEY, code);
    setAccountCode(code);
    setAuthenticated(true);
    setMyCreatedCount(createdCount);
    setMaxProfiles(maxP);
    showToast('验票成功！欢迎匿名进入糖豆考场 🎉');
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAccountCode('');
    setAuthenticated(false);
    setMyCreatedCount(0);
    showToast('已切换回纯路人围观模式 👀');
  };

  const handleVote = async (profileId: number, choice: 'pass' | 'fail', rect?: DOMRect) => {
    if (!authenticated || !accountCode) {
      setAuthOpen(true);
      return;
    }

    setVotingId(profileId);
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Bean-Account': accountCode,
        },
        body: JSON.stringify({ profileId, choice }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || '投票失败');
        return;
      }

      setProfiles((prev) =>
        prev.map((p) =>
          p.id === profileId
            ? {
                ...p,
                pass_count: data.pass_count,
                fail_count: data.fail_count,
                my_vote: data.my_vote,
              }
            : p
        )
      );

      if (rect) {
        const x = (rect.left + rect.width / 2) / window.innerWidth;
        const y = (rect.top + rect.height / 2) / window.innerHeight;
        confetti({
          particleCount: 36,
          spread: 60,
          origin: { x, y },
          colors:
            choice === 'pass'
              ? ['#00D2D3', '#FFD32A', '#2ED573']
              : ['#FF4D8D', '#A55EEA', '#FF7F50'],
        });
      }

      const quips = choice === 'pass' ? PASS_QUIPS : FAIL_QUIPS;
      showToast(quips[Math.floor(Math.random() * quips.length)]);
    } catch {
      showToast('投票失败，请稍后重试');
    } finally {
      setVotingId(null);
    }
  };

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = profiles.filter(
      (p) =>
        !q ||
        p.nickname.toLowerCase().includes(q) ||
        (p.real_name || '').toLowerCase().includes(q) ||
        p.exam_type.toLowerCase().includes(q) ||
        p.persona_tag.toLowerCase().includes(q) ||
        p.manifesto.toLowerCase().includes(q)
    );

    return [...list].sort((a, b) => {
      const totalA = a.pass_count + a.fail_count;
      const totalB = b.pass_count + b.fail_count;
      const rateA = totalA === 0 ? 0 : a.pass_count / totalA;
      const rateB = totalB === 0 ? 0 : b.pass_count / totalB;
      if (sortMode === 'highest_pass') return rateB - rateA || b.pass_count - a.pass_count;
      if (sortMode === 'highest_fail') return rateA - rateB || b.fail_count - a.fail_count;
      if (sortMode === 'hottest') return totalB - totalA;
      return b.id - a.id;
    });
  }, [profiles, search, sortMode]);

  const totalVotes = useMemo(
    () => profiles.reduce((acc, p) => acc + p.pass_count + p.fail_count, 0),
    [profiles]
  );

  if (adminOpen) {
    return (
      <AdminPage
        onBack={() => {
          window.location.hash = '';
          setAdminOpen(false);
          fetchProfiles(accountCode);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Floating Toast */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bean-card bg-[#FFD32A] px-5 py-2.5 rounded-full font-black text-sm animate-pop-in whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Hero Header */}
      <header className="pt-8 pb-6 px-4">
        <div className="max-w-6xl mx-auto bean-card bg-[#FF4D8D] rounded-[32px] p-6 sm:p-8 text-white relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFD32A] text-[#2D1E2F] border-2 border-[#2D1E2F] text-xs font-black mb-3">
                <Sparkles className="w-4 h-4" />
                糖豆人考场大乱斗 · 全员匿名娱乐投票
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight drop-shadow-[0_3px_0_#2D1E2F]">
                谁能考得上？！
              </h1>
              <p className="mt-2 text-sm sm:text-base font-bold text-white/95 max-w-xl">
                快来围观各位考生的离谱 Flag，或者凭通行证匿名建档、投出你神圣（或损友）的一票！
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-3 shrink-0">
              {authenticated ? (
                <>
                  <div className="flex items-center gap-2 bg-white text-[#2D1E2F] border-[2.5px] border-[#2D1E2F] rounded-2xl px-3.5 py-2 text-xs font-black">
                    <span>🎫 已匿名上车 · 已建档 {myCreatedCount}/{maxProfiles}</span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="ml-1 text-[#FF4D8D] hover:underline flex items-center gap-0.5 cursor-pointer"
                      title="退出登录"
                    >
                      <LogOut className="w-3.5 h-3.5" /> 退出
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreateOpen(true)}
                    className="bean-btn bg-[#FFD32A] text-[#2D1E2F] px-5 py-3 rounded-2xl font-black text-base flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    我也要建档！
                  </button>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-1.5 bg-[#2D1E2F] text-[#FFD32A] rounded-2xl px-3.5 py-1.5 text-xs font-black">
                    <Eye className="w-4 h-4" />
                    纯路人围观模式（只看不投）
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    className="bean-btn bg-[#00D2D3] text-[#2D1E2F] px-5 py-3 rounded-2xl font-black text-base flex items-center justify-center gap-2"
                  >
                    <Ticket className="w-5 h-5" />
                    输入通行证上车
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pb-16">
        {/* Stats & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['newest', '🆕 最新入场'],
                ['hottest', '🔥 吃瓜最热'],
                ['highest_pass', '👑 最稳欧皇'],
                ['highest_fail', '🤡 最悬显眼包'],
              ] as [SortMode, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSortMode(key)}
                className={`bean-btn-sm px-3.5 py-2 rounded-2xl text-xs font-black ${
                  sortMode === key ? 'bg-[#FFD32A]' : 'bg-white'
                }`}
              >
                {label}
              </button>
            ))}
            <span className="ml-1 text-xs font-black text-[#6B5B7B]">
              共 {profiles.length} 位考生 · {totalVotes} 票吃瓜
            </span>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B5B7B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜花名 / 考试 / 宣言..."
              className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] text-sm font-bold focus:outline-none focus:ring-4 focus:ring-[#FFD32A]"
            />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="bean-card bg-white rounded-3xl p-12 text-center font-black text-lg">
            糖豆考生正在冲进考场... 🏃‍♂️💨
          </div>
        ) : filteredProfiles.length === 0 ? (
          <div className="bean-card bg-white rounded-3xl p-12 text-center space-y-3">
            <div className="text-4xl">🫘</div>
            <div className="font-black text-lg">考场里暂时还没有符合条件的考生！</div>
            <p className="text-sm font-bold text-[#6B5B7B]">
              {authenticated ? '点击右上角「我也要建档」成为第一个吃螃蟹的糖豆吧！' : '输入通行证即可建立第一个考生档案！'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfiles.map((p) => (
              <ProfileCard
                key={p.id}
                profile={p}
                authenticated={authenticated}
                voting={votingId === p.id}
                onVote={handleVote}
                onRequireAuth={() => setAuthOpen(true)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 px-4 text-center text-xs font-bold text-[#6B5B7B] flex items-center justify-center gap-3">
        <span>谁能考得上 · 纯属娱乐，祝所有考生顺利上岸！</span>
        <button
          type="button"
          onClick={() => {
            window.location.hash = '#/admin';
            setAdminOpen(true);
          }}
          className="inline-flex items-center gap-1 opacity-60 hover:opacity-100 cursor-pointer"
          title="管理员统一管理后台"
        >
          <Settings className="w-3.5 h-3.5" /> 管理后台
        </button>
      </footer>

      {/* Modals */}
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
      <CreateProfileModal
        open={createOpen}
        accountCode={accountCode}
        createdCount={myCreatedCount}
        maxProfiles={maxProfiles}
        onClose={() => setCreateOpen(false)}
        onCreated={(newProfile, newCount) => {
          setProfiles((prev) => [newProfile, ...prev]);
          setMyCreatedCount(newCount);
          showToast('建档成功！快看看大家觉得你稳不稳 🎉');
        }}
      />
    </div>
  );
}

export default App;
