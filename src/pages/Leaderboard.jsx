import React, { useState, useEffect } from 'react';
import SEO from '../components/SEO';
import StripedBanner from '../components/StripedBanner';

export default function Leaderboard() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [noticeMessage, setNoticeMessage] = useState('');

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.visible === false) {
          setIsVisible(false);
          setNoticeMessage(data.message || 'Leaderboard is currently paused by Admin.');
          setLeaders([]);
        } else {
          setIsVisible(true);
          const list = Array.isArray(data) ? data : data.leaderboard || [];
          setLeaders(list);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Exact PDF Page 10 layout
  return (
    <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white">
      <SEO
        title="Leaderboard • rushX"
        description="See top Free Fire kill leaders and earnings on rushX."
        path="/leaderboard"
      />

      <div className="p-4 space-y-4">
        <h1 className="font-black text-2xl text-white tracking-tight">Leaderboard</h1>

        <StripedBanner title="KILL LEADERBOARD" variant="orange" heightClass="h-[74px]" />

        <p className="text-xs text-[#8B949E]">Ranked by kills · all time</p>

        {!isVisible ? (
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-8 text-center space-y-2">
            <h3 className="font-bold text-white">Leaderboard paused</h3>
            <p className="text-xs text-[#8B949E]">{noticeMessage}</p>
          </div>
        ) : loading ? (
          <div className="py-16 text-center text-xs text-[#8B949E]">Loading rankings...</div>
        ) : leaders.length === 0 ? (
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-8 text-center space-y-1.5">
            <p className="font-bold text-white text-sm">No matches settled yet</p>
            <p className="text-xs text-[#8B949E]">Play tournaments to claim your spot here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaders.map((player, idx) => (
              <div
                key={player.id || player.username || idx}
                className={`bg-[#171C26] border rounded-2xl px-4 py-3.5 flex items-center justify-between ${
                  idx === 0 ? 'border-[#FF7A1A]/70' : 'border-[#2A313E]'
                }`}
              >
                <div className="min-w-0 pr-3">
                  <h4 className="font-extrabold text-sm text-white truncate">
                    {idx + 1}. {player.username}
                  </h4>
                  <p className="text-xs text-[#8B949E] mt-0.5">
                    ₹{player.totalEarned || 0} earned · {player.matchesPlayed || 0} matches
                  </p>
                </div>
                <span className="shrink-0 font-extrabold text-sm text-[#FF7A1A]">
                  {player.totalKills || 0} kills
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
