import React, { useId } from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'emerald' | 'light';
  className?: string;
}

/**
 * Iconic 3D Isometric Hex-Shield Brand Logo for TechRescue.
 * Faceted emerald geometry with crisp structural bevels and an interlocking
 * geometric rescue beacon core—designed to scale cleanly from favicon to hero.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  variant = 'emerald',
  className = ''
}) => {
  const uid = useId().replace(/:/g, '');
  const dimensions = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11'
  }[size];

  const isLight = variant === 'light';

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} shrink-0 drop-shadow-[0_3px_6px_rgba(4,120,87,0.28)] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`topFacet-${uid}`} x1="8" y1="3" x2="36" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#FFFFFF' : '#34D399'} />
          <stop offset="100%" stopColor={isLight ? '#ECFDF5' : '#10B981'} />
        </linearGradient>
        <linearGradient id={`leftFacet-${uid}`} x1="6" y1="13" x2="22" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#D1FAE5' : '#059669'} />
          <stop offset="100%" stopColor={isLight ? '#A7F3D0' : '#065F46'} />
        </linearGradient>
        <linearGradient id={`rightFacet-${uid}`} x1="38" y1="13" x2="22" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#ECFDF5' : '#047857'} />
          <stop offset="100%" stopColor={isLight ? '#6EE7B7' : '#064E3B'} />
        </linearGradient>
        <linearGradient id={`rimHighlight-${uid}`} x1="22" y1="3" x2="22" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* 3D Isometric Hexagon Prism Base — Top Facet */}
      <path
        d="M22 3L38.5 12.5L22 22L5.5 12.5L22 3Z"
        fill={`url(#topFacet-${uid})`}
      />
      {/* Left Shaded Facet */}
      <path
        d="M5.5 12.5L22 22V41L5.5 31.5V12.5Z"
        fill={`url(#leftFacet-${uid})`}
      />
      {/* Right Deep Facet */}
      <path
        d="M38.5 12.5L22 22V41L38.5 31.5V12.5Z"
        fill={`url(#rightFacet-${uid})`}
      />

      {/* Crisp Inner Geometric "T-Rescue" Structural Monogram */}
      <path
        d="M14.5 13.8L22 9.5L29.5 13.8L22 18.1L14.5 13.8Z"
        fill={isLight ? '#059669' : '#FFFFFF'}
      />
      {/* Vertical Signal Pillar */}
      <path
        d="M19.8 20.6L22 21.9L24.2 20.6V33.2L22 34.5L19.8 33.2V20.6Z"
        fill={isLight ? '#047857' : '#FFFFFF'}
      />
      {/* Sculpted Side Wing Notches (Rescue Pulse Wings) */}
      <path
        d="M11 19.2L16.5 22.4V26.2L11 23V19.2Z"
        fill={isLight ? '#059669' : '#A7F3D0'}
        fillOpacity="0.92"
      />
      <path
        d="M33 19.2L27.5 22.4V26.2L33 23V19.2Z"
        fill={isLight ? '#047857' : '#6EE7B7'}
        fillOpacity="0.92"
      />

      {/* Outer Precision Rim Bevel */}
      <path
        d="M22 3.6L38 12.8V31.2L22 40.4L6 31.2V12.8L22 3.6Z"
        stroke={`url(#rimHighlight-${uid})`}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
};
