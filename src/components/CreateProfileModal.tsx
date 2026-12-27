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
  const [realName, setRealName] = useState('');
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
    if (!nickname.trim() || !examType.trim() || !personaTag.trim() || !manifesto.trim()) {
      setError('花名、目标考试、备考人设和考前宣言都要填写哦！');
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
          realName: realName.trim(),
          examType: examType.trim(),
          personaTag: personaTag.trim(),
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
        setRealName('');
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
      <div className="bean-card bg-[#FFF9F0] rounded-3xl max-w-xl w-full p-6 my-8 animate-pop-in relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="bean-btn-sm absolute top-4 right-4 w-9 h-9 rounded-full bg-white flex items-center justify-center"
          aria-label="关闭"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <BeanAvatar color={beanColor} face={beanFace} size={72} />
          <div>
            <h2 className="text-xl font-black">自定义匿名考生档案</h2>
            <p className="text-xs font-bold text-[#6B5B7B]">
              当前账号已建档：{createdCount} / {maxProfiles} 份（全项可自由定制）
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Bean Color Picker */}
          <div className="bg-white border-2 border-[#2D1E2F] rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black">糖豆皮肤颜色（点击预设或右侧自由调色）</span>
              <label className="inline-flex items-center gap-1.5 text-xs font-black cursor-pointer">
                <span>调色盘:</span>
                <input
                  type="color"
                  value={beanColor}
                  onChange={(e) => setBeanColor(e.target.value)}
                  className="w-7 h-7 rounded-lg border-2 border-[#2D1E2F] cursor-pointer p-0 bg-transparent"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {BEAN_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setBeanColor(c.hex)}
                  className={`w-7 h-7 rounded-full border-2 border-[#2D1E2F] cursor-pointer transition-transform ${
                    beanColor.toLowerCase() === c.hex.toLowerCase()
                      ? 'scale-120 ring-2 ring-[#2D1E2F]'
                      : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Bean Face Visual Picker */}
          <div className="bg-white border-2 border-[#2D1E2F] rounded-2xl p-3.5 space-y-2">
            <span className="block text-xs font-black">头部精神状态表情（12 款可选）</span>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {BEAN_FACES.map((f) => {
                const selected = beanFace === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setBeanFace(f.id)}
                    className={`rounded-xl p-1.5 border-2 border-[#2D1E2F] flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                      selected ? 'bg-[#FFD32A] scale-105 shadow-[0_3px_0_#2D1E2F]' : 'bg-[#FFF9F0] hover:bg-white'
                    }`}
                  >
                    <BeanAvatar color={beanColor} face={f.id} size={36} />
                    <span className="text-[10px] font-black leading-tight text-center">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real Name & Nickname */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-black mb-1">真名（仅登录后可见）</label>
              <input
                type="text"
                maxLength={24}
                value={realName}
                onChange={(e) => setRealName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] font-bold text-sm"
                placeholder="选填，登录后内部可见"
              />
            </div>

            <div>
              <label className="block text-sm font-black mb-1">外面的名字（路人可见）</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={24}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] font-bold text-sm"
                  placeholder="未登录时展示的花名"
                />
                <button
                  type="button"
                  onClick={randomizeNickname}
                  className="bean-btn-sm px-2.5 rounded-2xl bg-[#FFD32A] font-black text-xs flex items-center gap-1 shrink-0"
                >
                  <Dices className="w-4 h-4" />
                  摇
                </button>
              </div>
            </div>
          </div>

          {/* Exam Type (Custom + Presets) */}
          <div>
            <label className="block text-sm font-black mb-1">目标考试（可点选或直接输入自定义）</label>
            <input
              type="text"
              maxLength={20}
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              placeholder="比如：2027考研、司法考试、期末高数..."
              className="w-full px-3.5 py-2 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] font-bold text-sm mb-1.5"
            />
            <div className="flex flex-wrap gap-1.5">
              {EXAM_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setExamType(t)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-[#2D1E2F] cursor-pointer ${
                    examType === t ? 'bg-[#FFD32A]' : 'bg-white hover:bg-[#FFF3E0]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Persona Tag (Custom + Presets) */}
          <div>
            <label className="block text-sm font-black mb-1">备考人设标签（可点选或直接输入自定义）</label>
            <input
              type="text"
              maxLength={24}
              value={personaTag}
              onChange={(e) => setPersonaTag(e.target.value)}
              placeholder="比如：深夜图书馆战神、玄学锦鲤..."
              className="w-full px-3.5 py-2 rounded-2xl bg-white border-[2.5px] border-[#2D1E2F] font-bold text-sm mb-1.5"
            />
            <div className="flex flex-wrap gap-1.5">
              {PERSONA_TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPersonaTag(t)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-[#2D1E2F] cursor-pointer ${
                    personaTag === t ? 'bg-[#E8DAFF]' : 'bg-white hover:bg-[#F3EBF8]'
                  }`}
                >
                  {t}
                </button>
              ))}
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
            <label className="block text-sm font-black mb-1">考前宣言 / 摸鱼实录（自由填写）</label>
            <textarea
              maxLength={120}
              rows={2}
              value={manifesto}
              onChange={(e) => setManifesto(e.target.value)}
              placeholder="比如：已经连续三天在梦里刷完真题了，这次稳不稳？"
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
