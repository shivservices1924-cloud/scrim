import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RoomModal from '../components/RoomModal';
import SEO from '../components/SEO';

export default function MyMatches() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { token } = useAuth();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const currentTab = (searchParams.get('tab') || 'ALL').toUpperCase();

  const fetchMatches = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/my-matches?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store',
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setMatches(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchMatches();
  }, [token]);

  const filteredMatches = matches.filter((m) => {
    if (currentTab === 'ALL') return true;
    if (currentTab === 'COMPLETED') return m.status === 'COMPLETED' || m.isSettled;
    return m.status === currentTab && !m.isSettled;
  });

  // Exact PDF Page 9 layout
  return (
    <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white">
      <SEO title="My matches • rushX" description="Track your joined tournaments and results." path="/my-matches" />

      <div className="p-4 space-y-4">
        <h1 className="font-black text-2xl text-white tracking-tight">My matches</h1>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'UPCOMING', label: 'Upcoming' },
            { id: 'ONGOING', label: 'Live' },
            { id: 'COMPLETED', label: 'Completed' }
          ].map((tab) => {
            const active = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  const next = new URLSearchParams();
                  if (tab.id !== 'ALL') next.set('tab', tab.id.toLowerCase());
                  setSearchParams(next);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-[#FF7A1A] text-[#0E1117]'
                    : 'bg-[#171C26] text-[#8B949E] border border-[#2A313E] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-[#8B949E]">Loading matches...</div>
        ) : filteredMatches.length === 0 ? (
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-6 text-center text-xs text-[#8B949E]">
            No matches found in this tab yet.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMatches.map((m) => {
              const isDone = m.status === 'COMPLETED' || m.isSettled;
              const kills = Number(m.joinedRecord?.kills) || 0;
              const winAmt = Number(m.joinedRecord?.winAmount) || 0;
              return (
                <div
                  key={m.id}
                  onClick={() => (isDone ? navigate(`/contest/${m.id}`) : setSelectedRoom(m))}
                  className="bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A]/60 rounded-2xl px-4 py-3.5 flex items-center justify-between cursor-pointer transition-all"
                >
                  <div className="min-w-0 pr-3">
                    <h3 className="font-extrabold text-sm text-white truncate">{m.title}</h3>
                    <p className="text-xs text-[#8B949E] mt-0.5">
                      {isDone ? `${kills} kills · ₹${winAmt} won` : m.matchTime}
                    </p>
                  </div>
                  <span className="shrink-0 font-extrabold text-sm text-[#FF7A1A]">
                    {isDone ? 'Done' : m.status === 'ONGOING' ? 'Live' : 'Upcoming'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <RoomModal
        tournament={selectedRoom}
        isOpen={Boolean(selectedRoom)}
        onClose={() => setSelectedRoom(null)}
      />
    </div>
  );
}
