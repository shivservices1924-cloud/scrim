import React from 'react';

export function getBannerVariant(tournament) {
  if (!tournament) return 'orange';
  const gt = (tournament.gameType || '').toUpperCase();
  const mt = (tournament.matchType || '').toUpperCase();
  if (gt === 'CS' && mt === 'DUO') return 'green';
  if (gt === 'CS') return 'blue';
  if (mt === 'DUO') return 'amber';
  return 'orange';
}

export default function StripedBanner({ title, variant = 'orange', heightClass = 'h-20', className = '' }) {
  const stripeMap = {
    orange: 'rx-stripe-orange',
    blue: 'rx-stripe-blue',
    green: 'rx-stripe-green',
    amber: 'rx-stripe-amber'
  };

  return (
    <div
      className={`${stripeMap[variant] || stripeMap.orange} ${heightClass} w-full rounded-xl px-4 flex items-center justify-between gap-3 overflow-hidden relative select-none ${className}`}
    >
      <span className="font-black italic uppercase text-[#0E1117] text-sm sm:text-base tracking-tight leading-tight line-clamp-2 drop-shadow-none">
        {title}
      </span>
      <div className="w-10 h-10 shrink-0 flex items-center justify-center">
        <img
          src="/logo.svg"
          alt="rushX"
          className="w-9 h-9 object-contain drop-shadow-sm"
        />
      </div>
    </div>
  );
}

