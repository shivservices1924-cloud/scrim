import React, { useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AnnouncementTicker() {
  const [tickerText, setTickerText] = useState(
    'Welcome to rushX Esports! Verified Free Fire BR & CS Solo/Duo Tournaments. Tap to open notifications.'
  );

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.tickerAnnouncement) {
          let text = data.tickerAnnouncement.trim();
          const parts = text.split('•').map((p) => p.trim()).filter(Boolean);
          if (parts.length === 2 && parts[0] === parts[1]) {
            text = parts[0];
          }
          setTickerText(text);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <Link
      to="/notifications"
      aria-label="Open notifications"
      className="bg-[#171C26] hover:bg-[#1E2533] border-b border-[#2A313E] flex items-center px-3 py-2 text-xs text-slate-300 overflow-hidden cursor-pointer group transition-colors"
    >
      <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-[#2A313E] text-[#FF7A1A] font-bold z-10 bg-[#171C26]">
        <Megaphone className="w-3.5 h-3.5 text-[#FF7A1A]" />
        <span className="text-[10px] uppercase tracking-wider">Alerts</span>
      </div>
      <div className="overflow-hidden whitespace-nowrap w-full pl-2">
        <div className="animate-marquee group-hover:[animation-play-state:paused] inline-block font-medium text-slate-200">
          {tickerText}
        </div>
      </div>
    </Link>
  );
}
