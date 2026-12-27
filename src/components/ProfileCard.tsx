import React from 'react';
import { Profile } from '../types';
import { BeanAvatar } from './BeanAvatar';

interface ProfileCardProps {
  profile: Profile;
  authenticated: boolean;
  voting: boolean;
  onVote: (profileId: number, choice: 'pass' | 'fail', rect?: DOMRect) => void;
  onRequireAuth: () => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  authenticated,
  voting,
  onVote,
  onRequireAuth,
}) => {
  const total = profile.pass_count + profile.fail_count;
  const passPct = total === 0 ? 50 : Math.round((profile.pass_count / total) * 100);
  const failPct = total === 0 ? 50 : 100 - passPct;
  const hasCrown = total >= 3 && passPct >= 65;

  const handleClick = (choice: 'pass' | 'fail', e: React.MouseEvent<HTMLButtonElement>) => {
    if (!authenticated) {
      onRequireAuth();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    onVote(profile.id, choice, rect);
  };

  return (
    <div className="bean-card bg-white rounded-3xl p-5 flex flex-col justify-between gap-4 relative">
      {/* Top: Avatar + Identity */}
      <div className="flex items-start gap-4">
        <div className={hasCrown ? 'animate-bean-bob' : ''}>
          <BeanAvatar
            color={profile.bean_color}
            face={profile.bean_face}
            hasCrown={hasCrown}
            size={74}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#FFD32A] border-2 border-[#2D1E2F] truncate">
              {profile.exam_type}
            </span>
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#E8DAFF] border-2 border-[#2D1E2F] truncate">
              {profile.persona_tag}
            </span>
          </div>

          {authenticated && profile.real_name ? (
            <div>
              <h3 className="text-lg font-black leading-snug break-words text-[#2D1E2F]">
                {profile.real_name}
              </h3>
              <p className="text-[11px] font-bold text-[#7C6C8A]">
                外部花名：{profile.nickname}
              </p>
            </div>
          ) : (
            <h3 className="text-lg font-black leading-snug break-words text-[#2D1E2F]">
              {profile.nickname}
            </h3>
          )}

          <div className="mt-1.5 flex items-center gap-2 text-xs font-bold text-[#6B5B7B]">
            <span>自称把握度:</span>
            <div className="flex-1 h-2.5 bg-[#F3EBF8] rounded-full border-2 border-[#2D1E2F] overflow-hidden max-w-[110px]">
              <div
                className="h-full bg-[#A55EEA]"
                style={{ width: `${profile.confidence}%` }}
              />
            </div>
            <span>{profile.confidence}%</span>
          </div>
        </div>
      </div>

      {/* Manifesto Bubble */}
      <div className="bg-[#FFF9F0] border-2 border-[#2D1E2F] rounded-2xl px-3.5 py-2.5 text-sm font-medium text-[#2D1E2F] relative">
        <span className="text-[#FF4D8D] font-black mr-1">“</span>
        {profile.manifesto}
        <span className="text-[#FF4D8D] font-black ml-1">”</span>
      </div>

      {/* Tug of War Progress Bar */}
      <div>
        <div className="flex justify-between items-center text-xs font-black mb-1.5">
          <span className="text-[#009E9F]">
            🚀 考得上 {profile.pass_count} 票 ({total === 0 ? '0%' : `${passPct}%`})
          </span>
          <span className="text-[#E83E8C]">
            ({total === 0 ? '0%' : `${failPct}%`}) {profile.fail_count} 票 🤡 考不上
          </span>
        </div>

        <div className="h-5 w-full rounded-full border-[2.5px] border-[#2D1E2F] overflow-hidden flex bg-[#F3EBF8]">
          <div
            className="h-full bg-[#00D2D3] transition-all duration-300"
            style={{ width: `${passPct}%` }}
          />
          <div
            className="h-full bg-[#FF4D8D] transition-all duration-300"
            style={{ width: `${failPct}%` }}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          disabled={voting}
          onClick={(e) => handleClick('pass', e)}
          className={`bean-btn rounded-2xl py-2.5 px-3 font-black text-sm flex items-center justify-center gap-1.5 ${
            profile.my_vote === 'pass'
              ? 'bg-[#00D2D3] text-[#2D1E2F] ring-4 ring-[#FFD32A]'
              : 'bg-[#CFFAFE] hover:bg-[#00D2D3] text-[#2D1E2F]'
          }`}
        >
          <span>🚀 考得上</span>
          {profile.my_vote === 'pass' && <span className="text-xs">(已投)</span>}
        </button>

        <button
          type="button"
          disabled={voting}
          onClick={(e) => handleClick('fail', e)}
          className={`bean-btn rounded-2xl py-2.5 px-3 font-black text-sm flex items-center justify-center gap-1.5 ${
            profile.my_vote === 'fail'
              ? 'bg-[#FF4D8D] text-white ring-4 ring-[#FFD32A]'
              : 'bg-[#FFE4EE] hover:bg-[#FF4D8D] hover:text-white text-[#2D1E2F]'
          }`}
        >
          <span>🤡 考不上</span>
          {profile.my_vote === 'fail' && <span className="text-xs">(已投)</span>}
        </button>
      </div>

      {authenticated && profile.my_vote && (
        <p className="text-[11px] text-center font-bold text-[#7C6C8A] -mt-2">
          已投票 · 点击另一按钮可随时改票
        </p>
      )}
    </div>
  );
};
