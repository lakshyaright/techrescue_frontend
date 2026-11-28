import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'cobalt' | 'obsidian' | 'light';
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  variant = 'cobalt',
  className = ''
}) => {
  const dimensions = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  }[size];

  const palette = {
    cobalt: {
      bg: '#1E40AF',
      stroke: '#FFFFFF',
      accent: '#93C5FD'
    },
    obsidian: {
      bg: '#0C1017',
      stroke: '#FFFFFF',
      accent: '#3B82F6'
    },
    light: {
      bg: '#FFFFFF',
      stroke: '#0C1017',
      accent: '#1E40AF'
    }
  }[variant];

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="7" fill={palette.bg} />
      {/* Precision architectural corner brackets */}
      <path
        d="M9 11.5V9H11.5M24.5 9H27V11.5M27 24.5V27H24.5M11.5 27H9V24.5"
        stroke={palette.accent}
        strokeWidth="1.4"
        strokeLinecap="square"
        opacity="0.7"
      />
      {/* Monogram T-crossbar + Rescue vertical relay */}
      <path
        d="M11 13H25M18 13V25"
        stroke={palette.stroke}
        strokeWidth="2.6"
        strokeLinecap="square"
      />
      {/* Signal node */}
      <rect x="21.5" y="21.5" width="3.5" height="3.5" rx="0.75" fill={palette.accent} />
    </svg>
  );
};
