import React from 'react';

interface BeanAvatarProps {
  color: string;
  face: string;
  hasCrown?: boolean;
  size?: number;
}

export const BeanAvatar: React.FC<BeanAvatarProps> = ({
  color,
  face,
  hasCrown = false,
  size = 76,
}) => {
  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      {hasCrown && (
        <svg
          viewBox="0 0 40 28"
          className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-6 z-10 drop-shadow-[0_2px_0_#2D1E2F]"
        >
          <path
            d="M4 24 L2 8 L12 15 L20 3 L28 15 L38 8 L36 24 Z"
            fill="#FFD32A"
            stroke="#2D1E2F"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <svg viewBox="0 0 100 110" className="w-full h-full overflow-visible">
        {/* Fall Guys Chubby Bean Body */}
        <path
          d="M50 10 C78 10, 88 34, 88 60 C88 86, 76 100, 50 100 C24 100, 12 86, 12 60 C12 34, 22 10, 50 10 Z"
          fill={color}
          stroke="#2D1E2F"
          strokeWidth="5.5"
        />
        {/* Belly highlight */}
        <ellipse cx="34" cy="34" rx="8" ry="14" transform="rotate(-20 34 34)" fill="white" fillOpacity="0.35" />

        {/* Faceplate */}
        <rect
          x="26"
          y="26"
          width="48"
          height="34"
          rx="17"
          fill="#FFF3E0"
          stroke="#2D1E2F"
          strokeWidth="4"
        />

        {/* Expressions */}
        {face === 'confident' && (
          <>
            <rect x="31" y="34" width="16" height="10" rx="3" fill="#2D1E2F" />
            <rect x="53" y="34" width="16" height="10" rx="3" fill="#2D1E2F" />
            <line x1="47" y1="38" x2="53" y2="38" stroke="#2D1E2F" strokeWidth="3.5" />
            <path d="M43 51 Q50 56 58 49" fill="none" stroke="#2D1E2F" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {face === 'dizzy' && (
          <>
            <path d="M35 35 L43 43 M43 35 L35 43" stroke="#2D1E2F" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M57 35 L65 43 M65 35 L57 43" stroke="#2D1E2F" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M42 52 Q46 47 50 52 T58 52" fill="none" stroke="#2D1E2F" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {face === 'panic' && (
          <>
            <circle cx="39" cy="39" r="5.5" fill="white" stroke="#2D1E2F" strokeWidth="2.5" />
            <circle cx="39" cy="39" r="2" fill="#2D1E2F" />
            <circle cx="61" cy="39" r="5.5" fill="white" stroke="#2D1E2F" strokeWidth="2.5" />
            <circle cx="61" cy="39" r="2" fill="#2D1E2F" />
            <ellipse cx="50" cy="52" rx="6" ry="4.5" fill="#FF4D8D" stroke="#2D1E2F" strokeWidth="2.5" />
          </>
        )}

        {face === 'sleepy' && (
          <>
            <path d="M34 40 Q39 44 44 40" fill="none" stroke="#2D1E2F" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M56 40 Q61 44 66 40" fill="none" stroke="#2D1E2F" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="50" cy="51" r="3.5" fill="#2D1E2F" />
          </>
        )}

        {face === 'sparkle' && (
          <>
            <circle cx="39" cy="39" r="4.5" fill="#2D1E2F" />
            <circle cx="37.5" cy="37.5" r="1.8" fill="white" />
            <circle cx="61" cy="39" r="4.5" fill="#2D1E2F" />
            <circle cx="59.5" cy="37.5" r="1.8" fill="white" />
            <path d="M42 49 Q50 57 58 49" fill="none" stroke="#2D1E2F" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {face === 'clown' && (
          <>
            <circle cx="38" cy="37" r="3.5" fill="#2D1E2F" />
            <circle cx="62" cy="37" r="3.5" fill="#2D1E2F" />
            <circle cx="50" cy="44" r="5" fill="#FF3B30" stroke="#2D1E2F" strokeWidth="2.5" />
            <path d="M40 52 Q50 58 60 52" fill="none" stroke="#FF3B30" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {face === 'cry' && (
          <>
            <path d="M34 40 Q39 35 44 40" fill="none" stroke="#2D1E2F" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M56 40 Q61 35 66 40" fill="none" stroke="#2D1E2F" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="36" y="41" width="5" height="12" rx="2.5" fill="#00D2D3" />
            <rect x="59" y="41" width="5" height="12" rx="2.5" fill="#00D2D3" />
            <path d="M43 54 Q50 48 57 54" fill="none" stroke="#2D1E2F" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {face === 'fire' && (
          <>
            <path d="M33 34 L44 39" stroke="#2D1E2F" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M67 34 L56 39" stroke="#2D1E2F" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="39" cy="41" r="3.5" fill="#FF4757" />
            <circle cx="61" cy="41" r="3.5" fill="#FF4757" />
            <path d="M42 52 Q50 47 58 52" fill="none" stroke="#2D1E2F" strokeWidth="3.2" strokeLinecap="round" />
          </>
        )}

        {face === 'nerd' && (
          <>
            <circle cx="39" cy="39" r="7" fill="white" stroke="#2D1E2F" strokeWidth="2.8" />
            <circle cx="61" cy="39" r="7" fill="white" stroke="#2D1E2F" strokeWidth="2.8" />
            <line x1="46" y1="39" x2="54" y2="39" stroke="#2D1E2F" strokeWidth="2.8" />
            <circle cx="39" cy="39" r="2.2" fill="#2D1E2F" />
            <circle cx="61" cy="39" r="2.2" fill="#2D1E2F" />
            <path d="M45 52 L55 52" stroke="#2D1E2F" strokeWidth="2.8" strokeLinecap="round" />
          </>
        )}

        {face === 'smug' && (
          <>
            <path d="M34 38 L44 40" stroke="#2D1E2F" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="39" cy="42" r="2.5" fill="#2D1E2F" />
            <path d="M56 40 L66 38" stroke="#2D1E2F" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="61" cy="42" r="2.5" fill="#2D1E2F" />
            <path d="M43 52 Q52 54 60 48" fill="none" stroke="#2D1E2F" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {face === 'dead' && (
          <>
            <circle cx="39" cy="39" r="4.5" fill="white" stroke="#2D1E2F" strokeWidth="2.5" />
            <circle cx="61" cy="39" r="4.5" fill="white" stroke="#2D1E2F" strokeWidth="2.5" />
            <path d="M42 52 L58 52" stroke="#2D1E2F" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 52 L50 57 Q53 59 55 56 L55 52" fill="#FF4D8D" stroke="#2D1E2F" strokeWidth="2" />
          </>
        )}

        {face === 'love' && (
          <>
            <path d="M39 44 C34 40 33 35 37 34 C39 34 39 36 39 36 C39 36 39 34 41 34 C45 35 44 40 39 44 Z" fill="#FF4D8D" />
            <path d="M61 44 C56 40 55 35 59 34 C61 34 61 36 61 36 C61 36 61 34 63 34 C67 35 66 40 61 44 Z" fill="#FF4D8D" />
            <path d="M43 50 Q50 56 57 50" fill="none" stroke="#2D1E2F" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {/* Little stubby arms */}
        <path d="M13 58 Q3 66 10 75" fill="none" stroke="#2D1E2F" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M87 58 Q97 66 90 75" fill="none" stroke="#2D1E2F" strokeWidth="5.5" strokeLinecap="round" />
      </svg>
    </div>
  );
};
