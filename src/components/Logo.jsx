import React from 'react';

export default function Logo({ size = 'md', variant = 'full', className = '' }) {
  const iconSizes = {
    xs: 'w-6 h-6',
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
    xl: 'w-16 h-16'
  };

  if (variant === 'image') {
    const imgSizes = {
      sm: 'w-12 h-12',
      md: 'w-16 h-16',
      lg: 'w-20 h-20',
      xl: 'w-28 h-28'
    };
    return (
      <img
        src="/rushx-logo.png"
        alt="rushX Logo"
        className={`rounded-2xl object-cover shrink-0 shadow-lg ${imgSizes[size] || imgSizes.md} ${className}`}
      />
    );
  }

  if (variant === 'icon') {
    return (
      <img
        src="/logo.svg"
        alt="rushX"
        className={`object-contain shrink-0 ${iconSizes[size] || iconSizes.md} ${className}`}
      />
    );
  }

  // Exact PDF header branding: orange hexagon X + italic bold "rush" (white) + "X" (orange)
  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <img
        src="/logo.svg"
        alt="rushX"
        className={`object-contain shrink-0 group-hover:scale-105 transition-transform ${iconSizes[size] || iconSizes.md}`}
      />
      <span
        className={`font-black italic tracking-tight leading-none ${textSizes[size] || textSizes.md}`}
      >
        <span className="text-white">rush</span>
        <span className="text-[#FF7A1A]">X</span>
      </span>
    </div>
  );
}
