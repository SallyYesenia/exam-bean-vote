import React, { useState } from 'react';
import { Dices, X } from 'lucide-react';
import {
  BEAN_COLORS,
  BEAN_FACES,
  EXAM_TYPES,
  PERSONA_TAGS,
  Profile,
  RANDOM_NICKNAMES,
} from '../types';
import { BeanAvatar } from './BeanAvatar';

interface CreateProfileModalProps {
  open: boolean;
  accountCode: string;
  createdCount: number;
  maxProfiles: number;
  onClose: () => void;
  onCreated: (profile: Profile, newCount: number) => void;
}

export const CreateProfileModal: React.FC<CreateProfileModalProps> = ({
  open,
  accountCode,
  createdCount,
  maxProfiles,
  onClose,
  onCreated,
}) => {
  const [nickname, setNickname] = useState(RANDOM_NICKNAMES[0]);
  const [examType, setExamType] = useState(EXAM_TYPES[0]);
  const [personaTag, setPersonaTag] = useState(PERSONA_TAGS[0]);
  const [manifesto, setManifesto] = useState('');
  const [confidence, setConfidence] = useState(50);
  const [beanColor, setBeanColor] = useState(BEAN_COLORS[0].hex);
  const [beanFace, setBeanFace] = useState(BEAN_FACES[0].id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const randomizeNickname = () => {
    const pick = RANDOM_NICKNAMES[Math.floor(Math.random() * RANDOM_NICKNAMES.length)];
    setNickname(pick);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!nickname.trim() || !manifesto.trim()) {
      setError('请填好考生花名和备考宣言！');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Bean-Account': accountCode,
        },
        body: JSON.stringify({
          nickname: nickname.trim(),
          examType,
          personaTag,
          manifesto: manifesto.trim(),
          confidence,
          beanColor,
          beanFace,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '建档失败');
      } else {
        onCreated(data.profile, data.myCreatedCount);
        setManifesto('');
        onClose();
      }
    } catch {
      setError('网络开小差了，请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bean-card bg-[#FFF9F0] rounded-3xl max-w-lg w-full p-6 my-8 animate-pop-in relative">
        <button
          type="button"
          onClick={onClose}
          className="bean-btn-sm absolute top-4 right-4 w-9 h-9 rounded-full bg-white flex items-center justify-center"
          aria-label="关闭"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <BeanAvatar color={beanColor} face={beanFace} size={68} />
          <div>
            <h2 className="text-xl font-black">建立匿名考生档案</h2>
            <p className="text-xs font-bold text-[#6B5B7B]">
              当前账号已建档：{createdCount} / {maxProfiles} 份（完全匿名展示）
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Bean customization */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white border-2 border-[#2D1E2F] rounded-2xl p-3">
            <div>
              <span className="block text-xs font-black mb-1.5">糖豆皮肤颜色</span>
              <div className="flex flex-wrap gap-2">
                {BEAN_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setBeanColor(c.hex)}
                    className={`w-7 h-7 rounded-full border-2 border-[#2D1E2F] cursor-pointer transition-transform ${
                      beanColor === c.hex ? 'scale-120 ring-2 ring-[#2D1E2F]' : ''
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
            <div>
              <span className="block text-xs font-black mb-1.5">考生精神状态</span>
              <select
                value={beanFace}
                onChange={(e) => setBeanFace(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl border-2 border-[#2D1E2F] bg-[#FFF9F0] text-xs font-bold"
              >
                {BEAN_FACES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Nickname */}
          <div>
            <label className="block text-sm font-black mb-1">考生花名（匿名）</label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={24}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] font-bold text-sm"
                placeholder="起个好笑的花名"
              />
              <button
                type="button"
                onClick={randomizeNickname}
                className="bean-btn-sm px-3 rounded-2xl bg-[#FFD32A] font-black text-xs flex items-center gap-1"
              >
                <Dices className="w-4 h-4" />
                摇一个
              </button>
            </div>
          </div>

          {/* Exam & Persona */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-black mb-1">目标考试</label>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] font-bold text-sm"
              >
                {EXAM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-black mb-1">备考人设</label>
              <select
                value={personaTag}
                onChange={(e) => setPersonaTag(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] font-bold text-sm"
              >
                {PERSONA_TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Confidence slider */}
          <div>
            <div className="flex justify-between text-sm font-black mb-1">
              <span>自称上岸把握度</span>
              <span className="text-[#A55EEA]">{confidence}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="w-full accent-[#FF4D8D] cursor-pointer"
            />
          </div>

          {/* Manifesto */}
          <div>
            <label className="block text-sm font-black mb-1">考前宣言 / 摸鱼实录</label>
            <textarea
              maxLength={120}
              rows={2}
              value={manifesto}
              onChange={(e) => setManifesto(e.target.value)}
              placeholder="比如：已经连续三天在梦里刷完肖四了，这次稳不稳？"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] font-medium text-sm resize-none"
            />
          </div>

          {error && (
            <div className="bg-[#FFE4EE] border-2 border-[#FF4D8D] text-[#C81E64] rounded-xl px-3 py-2 text-xs font-bold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || createdCount >= maxProfiles}
            className="bean-btn w-full py-3 rounded-2xl bg-[#FF4D8D] text-white font-black text-base"
          >
            {loading ? '正在投放考生...' : '投放进考场接受审判！🎯'}
          </button>
        </form>
      </div>
    </div>
  );
};
