import React, { useState, useEffect } from 'react';
import { X, Copy, Check } from 'lucide-react';
import StripedBanner, { getBannerVariant } from './StripedBanner';
import Logo from './Logo';

export default function RoomModal({ tournament, isOpen = true, onClose }) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    if (!tournament?.scheduledAt) return;
    const update = () => {
      const diff = new Date(tournament.scheduledAt).getTime() - Date.now();
      if (diff <= 0) {
        setCountdown('LIVE NOW');
        return;
      }
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [tournament]);

  if (!isOpen || !tournament) return null;

  const hasCredentials = Boolean(tournament.roomId && tournament.roomPassword);

  const handleCopyAll = () => {
    navigator.clipboard.writeText(`Room ID: ${tournament.roomId}\nPassword: ${tournament.roomPassword}`);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  // Exact PDF Page 8 layout
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <div className="bg-[#0E1117] border border-[#2A313E] rounded-2xl max-w-sm w-full p-5 shadow-2xl relative space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#8B949E] hover:text-white p-1"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <Logo variant="full" size="sm" />
        <h3 className="font-black text-white text-2xl leading-none">Room details</h3>

        <StripedBanner
          title={tournament.title || 'TOURNAMENT'}
          variant={getBannerVariant(tournament)}
          heightClass="h-[70px]"
        />

        <p className="text-xs text-[#8B949E]">
          {tournament.matchId} · {tournament.gameType} {tournament.matchType} · {tournament.map || 'Bermuda'}
        </p>

        {/* Starts In Card */}
        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-4">
          <span className="text-xs text-[#8B949E] block">Starts in</span>
          <span className="text-3xl font-black text-[#FF7A1A] tracking-wider font-mono mt-1 block">
            {countdown || tournament.matchTime}
          </span>
        </div>

        {hasCredentials ? (
          <div className="space-y-2.5">
            <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Room ID</span>
              <span className="text-base font-extrabold text-[#FF7A1A] font-mono tracking-wider">
                {tournament.roomId}
              </span>
            </div>
            <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Password</span>
              <span className="text-base font-extrabold text-[#FF7A1A] font-mono tracking-wider">
                {tournament.roomPassword}
              </span>
            </div>

            <button
              onClick={handleCopyAll}
              className="w-full py-3 mt-1 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm flex items-center justify-center gap-2"
            >
              {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedAll ? 'Copied details!' : 'Copy details'}</span>
            </button>
          </div>
        ) : (
          <div className="bg-[#171C26] border border-[#2A313E] rounded-xl p-4 text-center space-y-1.5">
            <p className="text-sm font-bold text-white">Room pending release</p>
            <p className="text-xs text-[#8B949E]">
              Room ID and password appear here automatically 10–15 minutes before match start ({tournament.matchTime}).
            </p>
          </div>
        )}

        <p className="text-[11px] text-[#8B949E]">
          Do not share these details with unregistered players.
        </p>
      </div>
    </div>
  );
}
