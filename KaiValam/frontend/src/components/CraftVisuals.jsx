import React from 'react';
import { resolveBackendAssetUrl } from '../api/client';

const CATEGORY_THEMES = {
  'Thread Bangles': {
    bg: 'from-[#8D2B52] via-[#6D1E3E] to-[#4A1228]',
    accent: '#E7AE43',
  },
  'Aari and Embroidery': {
    bg: 'from-[#245B45] via-[#1C4A38] to-[#133528]',
    accent: '#E7AE43',
  },
  'Woollen and Crochet': {
    bg: 'from-[#B55449] via-[#8E3D34] to-[#632720]',
    accent: '#FFE5B4',
  },
  'Decorative Plates': {
    bg: 'from-[#325D79] via-[#24475E] to-[#173041]',
    accent: '#E7AE43',
  },
  'Handmade Baskets': {
    bg: 'from-[#4B6F44] via-[#375431] to-[#243920]',
    accent: '#F0C66B',
  },
  Pottery: {
    bg: 'from-[#A54A2A] via-[#82381E] to-[#5B2512]',
    accent: '#F5C469',
  },
  'Handmade Jewellery': {
    bg: 'from-[#4E2C47] via-[#3A1F34] to-[#261221]',
    accent: '#F2C15A',
  },
  'Home Decor': {
    bg: 'from-[#7A542E] via-[#5C3D20] to-[#3E2813]',
    accent: '#E7AE43',
  },
  'Handmade Gifts': {
    bg: 'from-[#2D615A] via-[#1F4A44] to-[#13312D]',
    accent: '#F4C765',
  },
  'Traditional Crafts': {
    bg: 'from-[#6B4226] via-[#4F301A] to-[#341E0F]',
    accent: '#E7AE43',
  },
};

export function ProductIllustration({
  category = 'Traditional Crafts',
  title,
  imageUrl,
  variant = 0,
  className = 'w-full h-44',
}) {
  if (imageUrl) {
    return (
      <div className={`relative overflow-hidden bg-[#FFF8EB] ${className}`}>
        <img
          src={resolveBackendAssetUrl(imageUrl)}
          alt={title || category}
          className="w-full h-full object-cover"
        />
        <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-black/50 text-[#FFF8EB] backdrop-blur-xs">
          {category}
        </span>
      </div>
    );
  }

  const theme = CATEGORY_THEMES[category] || CATEGORY_THEMES['Traditional Crafts'];
  const patId = `craft-pat-${variant}-${category.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${theme.bg} flex items-center justify-center select-none ${className}`}
      role="img"
      aria-label={title || category}
    >
      <svg className="absolute inset-0 w-full h-full opacity-15" viewBox="0 0 200 160" preserveAspectRatio="none">
        <defs>
          <pattern id={patId} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="9" cy="9" r="1.3" fill="#FFF8EB" />
            <path d="M0 9h18M9 0v18" stroke="#FFF8EB" strokeWidth="0.6" strokeDasharray="2 3" />
          </pattern>
        </defs>
        <rect width="200" height="160" fill={`url(#${patId})`} />
      </svg>

      {category === 'Thread Bangles' && (
        <svg viewBox="0 0 180 130" className="w-3/4 h-3/4 drop-shadow-md">
          <circle cx="70" cy="68" r="34" fill="none" stroke={theme.accent} strokeWidth="10" />
          <circle cx="70" cy="68" r="34" fill="none" stroke="#FFF8EB" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="106" cy="64" r="32" fill="none" stroke="#FFF8EB" strokeWidth="10" opacity="0.94" />
          <circle cx="106" cy="64" r="32" fill="none" stroke="#E7AE43" strokeWidth="3" strokeDasharray="3 4" />
          <circle cx="122" cy="48" r="4" fill={theme.accent} />
          <circle cx="56" cy="40" r="3.5" fill="#FFF8EB" />
        </svg>
      )}

      {category === 'Aari and Embroidery' && (
        <svg viewBox="0 0 180 130" className="w-3/4 h-3/4 drop-shadow-md">
          <circle cx="90" cy="66" r="44" fill="#FFF8EB" stroke={theme.accent} strokeWidth="6" />
          <circle cx="90" cy="66" r="36" fill="none" stroke="#245B45" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M90 38 C102 52, 102 80, 90 94 C78 80, 78 52, 90 38 Z" fill="#E7AE43" opacity="0.85" />
          <path d="M62 66 C76 54, 104 54, 118 66 C104 78, 76 78, 62 66 Z" fill="#245B45" opacity="0.8" />
          <circle cx="90" cy="66" r="6" fill="#FFF8EB" stroke="#E7AE43" strokeWidth="2.5" />
        </svg>
      )}

      {category === 'Woollen and Crochet' && (
        <svg viewBox="0 0 180 130" className="w-3/4 h-3/4 drop-shadow-md">
          <circle cx="90" cy="65" r="26" fill={theme.accent} />
          <circle cx="90" cy="36" r="14" fill="#FFF8EB" />
          <circle cx="117" cy="54" r="14" fill="#FFF8EB" />
          <circle cx="108" cy="86" r="14" fill="#FFF8EB" />
          <circle cx="72" cy="86" r="14" fill="#FFF8EB" />
          <circle cx="63" cy="54" r="14" fill="#FFF8EB" />
          <circle cx="90" cy="65" r="13" fill="#E7AE43" stroke="#8E3D34" strokeWidth="2" />
          <path d="M90 94 V118" stroke="#245B45" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}

      {category === 'Decorative Plates' && (
        <svg viewBox="0 0 180 130" className="w-3/4 h-3/4 drop-shadow-md">
          <circle cx="90" cy="65" r="46" fill="#FFF8EB" stroke={theme.accent} strokeWidth="5" />
          <circle cx="90" cy="65" r="34" fill="none" stroke="#245B45" strokeWidth="2.5" strokeDasharray="5 3" />
          <circle cx="90" cy="65" r="20" fill="#E7AE43" opacity="0.3" stroke="#325D79" strokeWidth="2" />
          <path d="M90 47 L95 60 L108 65 L95 70 L90 83 L85 70 L72 65 L85 60 Z" fill="#245B45" />
        </svg>
      )}

      {category === 'Handmade Baskets' && (
        <svg viewBox="0 0 180 130" className="w-3/4 h-3/4 drop-shadow-md">
          <path d="M46 54 L134 54 L120 106 L60 106 Z" fill="#FFF8EB" opacity="0.95" />
          <ellipse cx="90" cy="54" rx="44" ry="9" fill={theme.accent} />
          <path d="M62 54 C62 20, 118 20, 118 54" fill="none" stroke={theme.accent} strokeWidth="5" />
          <path d="M53 72 H127 M57 89 H123" stroke="#375431" strokeWidth="2.5" />
          <path d="M72 54 L76 106 M90 54 V106 M108 54 L104 106" stroke="#375431" strokeWidth="2" strokeDasharray="5 3" />
        </svg>
      )}

      {category === 'Pottery' && (
        <svg viewBox="0 0 180 130" className="w-3/4 h-3/4 drop-shadow-md">
          <ellipse cx="90" cy="110" rx="34" ry="7" fill="#000" opacity="0.2" />
          <path d="M72 26 L108 26 L103 40 C124 52, 130 82, 112 104 L68 104 C50 82, 56 52, 77 40 Z" fill="#F2D7B6" />
          <ellipse cx="90" cy="26" rx="18" ry="5" fill="#743018" />
          <path d="M60 66 Q90 76 120 66" fill="none" stroke="#A54A2A" strokeWidth="3" />
          <path d="M64 78 Q90 88 116 78" fill="none" stroke="#245B45" strokeWidth="2" strokeDasharray="4 3" />
        </svg>
      )}

      {category === 'Handmade Jewellery' && (
        <svg viewBox="0 0 180 130" className="w-3/4 h-3/4 drop-shadow-md">
          <path d="M48 30 C48 86, 132 86, 132 30" fill="none" stroke={theme.accent} strokeWidth="5" strokeLinecap="round" />
          <circle cx="90" cy="78" r="14" fill="#FFF8EB" stroke={theme.accent} strokeWidth="3" />
          <circle cx="90" cy="78" r="6" fill="#245B45" />
          <circle cx="64" cy="64" r="6" fill={theme.accent} />
          <circle cx="116" cy="64" r="6" fill={theme.accent} />
          <circle cx="90" cy="100" r="5" fill="#FFF8EB" />
        </svg>
      )}

      {(category === 'Home Decor' || category === 'Handmade Gifts' || category === 'Traditional Crafts') && (
        <svg viewBox="0 0 180 130" className="w-3/4 h-3/4 drop-shadow-md">
          <rect x="48" y="46" width="84" height="62" rx="10" fill="#FFF8EB" opacity="0.95" />
          <rect x="44" y="38" width="92" height="16" rx="5" fill={theme.accent} />
          <path d="M90 38 V108 M48 76 H132" stroke="#245B45" strokeWidth="4" />
          <circle cx="80" cy="30" r="9" fill="none" stroke={theme.accent} strokeWidth="4" />
          <circle cx="100" cy="30" r="9" fill="none" stroke={theme.accent} strokeWidth="4" />
        </svg>
      )}

      <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-black/35 text-[#FFF8EB] backdrop-blur-xs">
        {category}
      </span>
    </div>
  );
}

const AVATAR_COLORS = [
  'bg-[#245B45] text-[#FFF8EB]',
  'bg-[#8D2B52] text-[#FFF8EB]',
  'bg-[#A54A2A] text-[#FFF8EB]',
  'bg-[#325D79] text-[#FFF8EB]',
  'bg-[#5B4B8A] text-[#FFF8EB]',
  'bg-[#9A6315] text-[#FFF8EB]',
];

export function SellerAvatar({ name = 'Seller', imageUrl, index = 0, size = 'md' }) {
  const sizeClass =
    size === 'xl'
      ? 'w-20 h-20 text-2xl'
      : size === 'lg'
      ? 'w-14 h-14 text-lg'
      : size === 'sm'
      ? 'w-8 h-8 text-xs'
      : 'w-11 h-11 text-sm';

  if (imageUrl) {
    return (
      <img
        src={resolveBackendAssetUrl(imageUrl)}
        alt={name}
        className={`${sizeClass} rounded-full object-cover shrink-0 ring-2 ring-[#FFF8EB] shadow-sm`}
      />
    );
  }

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  const colorClass = AVATAR_COLORS[index % AVATAR_COLORS.length];

  return (
    <div
      className={`${sizeClass} ${colorClass} rounded-full flex items-center justify-center font-bold shrink-0 ring-2 ring-[#FFF8EB] shadow-xs`}
      aria-hidden="true"
    >
      {initials || 'GC'}
    </div>
  );
}

export const ArtisanAvatar = SellerAvatar;
