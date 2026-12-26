import React from 'react';

export function CfdHeroBannerSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 300"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ilustrasi suasana pagi Car Free Day di Jl. Raya Arjawinangun"
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DDF3FC" />
          <stop offset="55%" stopColor="#EFF9F2" />
          <stop offset="100%" stopColor="#DCEEE2" />
        </linearGradient>
        <linearGradient id="sunGlow" x1="400" y1="30" x2="400" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="roadGrad" x1="400" y1="165" x2="400" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="800" height="300" fill="url(#skyGrad)" />

      {/* Sun */}
      <circle cx="400" cy="95" r="56" fill="url(#sunGlow)" />
      <circle cx="400" cy="95" r="34" fill="#FBBF24" />

      {/* Distant trees & skyline */}
      <path
        d="M0 185 Q75 130 155 170 Q230 120 310 175 L310 215 L0 215 Z"
        fill="#6BBF82"
        opacity="0.7"
      />
      <path
        d="M480 175 Q565 115 645 168 Q730 128 800 170 L800 215 L480 215 Z"
        fill="#53AD6F"
        opacity="0.75"
      />

      {/* Arjawinangun Monument Silhouette */}
      <g transform="translate(650, 62)" fill="#135E3B" opacity="0.88">
        <rect x="14" y="68" width="26" height="58" rx="2" />
        <rect x="8" y="122" width="38" height="10" rx="2" />
        <path d="M18 68 L22 24 L32 24 L36 68 Z" />
        <path d="M27 6 L34 24 L20 24 Z" />
        <circle cx="27" cy="4" r="3" fill="#F59E0B" />
      </g>

      {/* Lush foreground tree canopies left & right */}
      <circle cx="60" cy="145" r="54" fill="#1E7B48" />
      <circle cx="122" cy="158" r="42" fill="#2E965B" />
      <circle cx="180" cy="176" r="30" fill="#46B072" />
      <circle cx="745" cy="152" r="52" fill="#1E7B48" />
      <circle cx="685" cy="166" r="38" fill="#2E965B" />

      {/* Perspective Road */}
      <path d="M350 182 L450 182 L710 300 L90 300 Z" fill="url(#roadGrad)" />
      {/* Green park grass sides */}
      <path d="M0 182 L350 182 L90 300 L0 300 Z" fill="#2F8E54" />
      <path d="M450 182 L800 182 L800 300 L710 300 Z" fill="#287D49" />

      {/* Road lane dashes */}
      <path
        d="M400 190 L400 296"
        stroke="#F8FAFC"
        strokeWidth="4"
        strokeDasharray="14 12"
        opacity="0.8"
      />

      {/* Cyclist Left */}
      <g transform="translate(225, 200)">
        <circle cx="14" cy="54" r="13" stroke="#0F172A" strokeWidth="3.5" fill="none" />
        <circle cx="54" cy="54" r="13" stroke="#0F172A" strokeWidth="3.5" fill="none" />
        <path d="M14 54 L30 34 L48 34 L54 54 M30 34 L34 54 L14 54" stroke="#0E5A36" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="34" cy="12" r="6.5" fill="#FDBA74" />
        <path d="M27 10 Q34 2 41 10 Z" fill="#0E5A36" />
        <path d="M29 20 L38 33 L46 33" stroke="#10B981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Jogger Center-Left */}
      <g transform="translate(342, 192)">
        <circle cx="20" cy="12" r="7" fill="#FDBA74" />
        <path d="M13 10 Q20 3 27 10 Z" fill="#1E293B" />
        <path d="M18 22 L22 44" stroke="#0284C7" strokeWidth="9" strokeLinecap="round" />
        <path d="M18 26 L6 36 M22 26 L34 22" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />
        <path d="M20 44 L10 68 M22 44 L34 65" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* Jogger Center-Right */}
      <g transform="translate(425, 196)">
        <circle cx="18" cy="12" r="7" fill="#FDBA74" />
        <path d="M12 10 Q18 3 25 10 Z" fill="#B45309" />
        <path d="M18 22 L17 44" stroke="#F59E0B" strokeWidth="9" strokeLinecap="round" />
        <path d="M17 26 L6 22 M19 26 L30 36" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />
        <path d="M17 44 L8 66 M19 44 L29 66" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* Cyclist Right */}
      <g transform="translate(525, 206)">
        <circle cx="12" cy="48" r="12" stroke="#0F172A" strokeWidth="3.2" fill="none" />
        <circle cx="48" cy="48" r="12" stroke="#0F172A" strokeWidth="3.2" fill="none" />
        <path d="M12 48 L26 30 L42 30 L48 48 M26 30 L30 48 L12 48" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="29" cy="10" r="6" fill="#FDBA74" />
        <path d="M23 8 Q29 1 35 8 Z" fill="#0284C7" />
        <path d="M25 18 L32 30 L40 30" stroke="#0E5A36" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function CfdHealthyBannerIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 220"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ilustrasi Ayo Hidup Sehat di Car Free Day"
    >
      <defs>
        <linearGradient id="bannerSky" x1="0" y1="0" x2="600" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C9ECFC" />
          <stop offset="65%" stopColor="#E4F7EA" />
          <stop offset="100%" stopColor="#CBEAD6" />
        </linearGradient>
      </defs>
      <rect width="600" height="220" rx="20" fill="url(#bannerSky)" />
      {/* Sun */}
      <circle cx="88" cy="64" r="32" fill="#FCD34D" opacity="0.8" />
      {/* Rolling green hills */}
      <path d="M0 165 Q120 110 260 155 Q410 105 600 148 L600 220 L0 220 Z" fill="#63BE7B" />
      <path d="M0 185 Q180 140 350 178 Q480 150 600 175 L600 220 L0 220 Z" fill="#1C7C47" />
      {/* Trees */}
      <circle cx="52" cy="136" r="28" fill="#186D3E" />
      <circle cx="96" cy="144" r="22" fill="#2A9459" />
      <circle cx="545" cy="132" r="32" fill="#186D3E" />
      <circle cx="500" cy="146" r="24" fill="#2A9459" />

      {/* Cyclist silhouette */}
      <g transform="translate(155, 118)">
        <circle cx="16" cy="52" r="14" stroke="#0E5A36" strokeWidth="3.5" />
        <circle cx="58" cy="52" r="14" stroke="#0E5A36" strokeWidth="3.5" />
        <path d="M16 52 L34 30 L52 30 L58 52 M34 30 L38 52 L16 52" stroke="#0E5A36" strokeWidth="3" />
        <circle cx="38" cy="8" r="7" fill="#0E5A36" />
        <path d="M34 16 L43 31 L53 31" stroke="#0E5A36" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* Runners */}
      <g transform="translate(275, 112)">
        <circle cx="20" cy="12" r="7.5" fill="#14532D" />
        <path d="M20 22 L19 46 L9 68 M19 46 L31 66 M19 28 L7 36 M20 28 L33 22" stroke="#14532D" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(360, 122)">
        <circle cx="18" cy="10" r="6.5" fill="#F59E0B" />
        <path d="M18 18 L17 40 L8 60 M17 40 L28 58 M17 24 L7 20 M18 24 L29 33" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function ItemArtworkSvg({
  type,
  className = 'w-full h-full',
}: {
  type:
    | 'senam'
    | 'funwalk'
    | 'seni'
    | 'talkshow'
    | 'doorprize'
    | 'komunitas'
    | 'jamblang'
    | 'dawet'
    | 'bambu'
    | 'fashion'
    | 'jajanan'
    | 'empal';
  className?: string;
}) {
  switch (type) {
    case 'senam':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#E3F5EA" />
          <circle cx="92" cy="26" r="14" fill="#FCD34D" />
          <path d="M0 90 Q40 76 120 88 L120 120 L0 120 Z" fill="#46B072" />
          <g transform="translate(24, 34)">
            <circle cx="18" cy="10" r="7" fill="#0E5A36" />
            <path d="M18 19 L18 42 M18 24 L4 14 M18 24 L32 14 M18 42 L10 62 M18 42 L26 62" stroke="#0E5A36" strokeWidth="5" strokeLinecap="round" />
          </g>
          <g transform="translate(58, 38)">
            <circle cx="18" cy="10" r="6.5" fill="#0284C7" />
            <path d="M18 18 L18 39 M18 22 L5 13 M18 22 L31 13 M18 39 L11 58 M18 39 L25 58" stroke="#0284C7" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'funwalk':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#E0F2FE" />
          <path d="M0 86 L120 86 L120 120 L0 120 Z" fill="#64748B" opacity="0.25" />
          <path d="M8 102 L112 102" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="8 6" />
          <circle cx="34" cy="78" r="15" stroke="#0E5A36" strokeWidth="4" />
          <circle cx="82" cy="78" r="15" stroke="#0E5A36" strokeWidth="4" />
          <path d="M34 78 L52 54 L72 54 L82 78 M52 54 L56 78 L34 78" stroke="#0E5A36" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="56" cy="28" r="8" fill="#F59E0B" />
          <path d="M51 37 L61 54 L72 54" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'seni':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#FEF2F2" />
          <path d="M16 96 L104 96" stroke="#991B1B" strokeWidth="6" strokeLinecap="round" />
          <path d="M34 96 L40 48 L80 48 L86 96 Z" fill="#DC2626" opacity="0.88" />
          <circle cx="60" cy="34" r="13" fill="#FDE68A" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M44 26 Q60 10 76 26 Z" fill="#F59E0B" />
          <path d="M24 58 Q40 46 48 56 M96 58 Q80 46 72 56" stroke="#B91C1C" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    case 'talkshow':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#ECFDF5" />
          <circle cx="60" cy="40" r="15" fill="#0E5A36" />
          <path d="M32 94 C32 72 44 62 60 62 C76 62 88 72 88 94" fill="#15803D" />
          <rect x="76" y="34" width="26" height="18" rx="6" fill="#FFFFFF" stroke="#0E5A36" strokeWidth="2.5" />
          <path d="M84 43 H94" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
          <path d="M89 38 V48" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'doorprize':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#FFFBEB" />
          <rect x="24" y="48" width="44" height="44" rx="6" fill="#16A34A" />
          <rect x="42" y="48" width="8" height="44" fill="#FCD34D" />
          <rect x="24" y="64" width="44" height="8" fill="#FCD34D" />
          <path d="M46 48 C34 32 24 40 34 48 M46 48 C58 32 68 40 58 48" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <rect x="58" y="60" width="38" height="36" rx="6" fill="#DC2626" />
          <rect x="73" y="60" width="7" height="36" fill="#FDE68A" />
          <rect x="58" y="74" width="38" height="7" fill="#FDE68A" />
        </svg>
      );
    case 'jamblang':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#FEF3C7" />
          <circle cx="60" cy="64" r="42" fill="#D97706" opacity="0.2" />
          <ellipse cx="60" cy="64" rx="38" ry="32" fill="#15803D" />
          <circle cx="48" cy="60" r="14" fill="#FFFFFF" />
          <circle cx="70" cy="54" r="11" fill="#B45309" />
          <circle cx="72" cy="74" r="10" fill="#DC2626" />
          <circle cx="48" cy="78" r="8" fill="#65A30D" />
        </svg>
      );
    case 'dawet':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#ECFDF5" />
          <path d="M38 36 L82 36 L74 96 L46 96 Z" fill="#FFFFFF" stroke="#0E5A36" strokeWidth="3" />
          <path d="M41 54 L79 54 L74 94 L46 94 Z" fill="#92400E" opacity="0.85" />
          <path d="M42 52 Q60 62 78 52 L76 70 Q60 76 44 70 Z" fill="#FEF3C7" />
          <circle cx="52" cy="76" r="4" fill="#16A34A" />
          <circle cx="64" cy="82" r="4" fill="#16A34A" />
          <circle cx="58" cy="68" r="3.5" fill="#22C55E" />
          <path d="M64 20 L58 56" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'bambu':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#FEFCE8" />
          <path d="M28 54 L92 54 L84 94 L36 94 Z" fill="#D97706" opacity="0.85" />
          <path d="M32 66 H88 M35 78 H85 M48 54 L44 94 M60 54 V94 M72 54 L76 94" stroke="#92400E" strokeWidth="2.5" />
          <path d="M40 54 C40 30 80 30 80 54" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'fashion':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#F1F5F9" />
          <path d="M38 30 L50 24 Q60 32 70 24 L82 30 L96 48 L82 56 L76 46 L76 94 L44 94 L44 46 L38 56 L24 48 Z" fill="#0E5A36" />
          <path d="M52 25 Q60 35 68 25" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      );
    case 'jajanan':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#FFF7ED" />
          <circle cx="60" cy="64" r="36" fill="#15803D" opacity="0.22" />
          <circle cx="48" cy="58" r="12" fill="#22C55E" />
          <circle cx="72" cy="56" r="12" fill="#F59E0B" />
          <circle cx="60" cy="76" r="12" fill="#EA580C" />
          <circle cx="48" cy="58" r="4" fill="#FFFFFF" opacity="0.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect width="120" height="120" rx="18" fill="#E3F5EA" />
          <circle cx="60" cy="48" r="18" fill="#0E5A36" />
          <path d="M30 96 C30 76 44 68 60 68 C76 68 90 76 90 96" fill="#2E965B" />
        </svg>
      );
  }
}
