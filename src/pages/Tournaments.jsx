import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import TournamentCard from '../components/TournamentCard';
import JoinModal from '../components/JoinModal';
import RoomModal from '../components/RoomModal';
import { isTournamentVisibleToUser } from '../utils/time';
import SEO from '../components/SEO';

export default function Tournaments() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [tournaments, setTournaments] = useState([]);
  const [userJoinedIds, setUserJoinedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentGameType = (searchParams.get('gameType') || '').toUpperCase();
  const currentMatchType = (searchParams.get('matchType') || '').toUpperCase();

  const [selectedForJoin, setSelectedForJoin] = useState(null);
  const [selectedForRoom, setSelectedForRoom] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [nowTs, setNowTs] = useState(Date.now());

  const fetchTournaments = async (isBackground = false) => {
    try {
      if (!isBackground) setLoading(true);
      let url = `/api/tournaments?status=UPCOMING&_t=${Date.now()}`;
      if (currentGameType) url += `&gameType=${encodeURIComponent(currentGameType)}`;
      if (currentMatchType) url += `&matchType=${encodeURIComponent(currentMatchType)}`;

      const token = localStorage.getItem('rushx_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(url, { headers, cache: 'no-store' });
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      setTournaments(list);
      setUserJoinedIds(list.filter((t) => t.isJoined).map((t) => t.id));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournaments();
    const interval = setInterval(() => {
      setNowTs(Date.now());
      fetchTournaments(true);
    }, 4000);
    const onCustomUpdate = () => fetchTournaments(true);
    window.addEventListener('rushx_tournament_update', onCustomUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('rushx_tournament_update', onCustomUpdate);
    };
  }, [currentGameType, currentMatchType]);

  // STRICTLY ONLY: BR Solo, BR Duo, CS Solo, CS Duo (NO Squad, NO Lone Wolf)
  const filters = [
    { gameType: '', matchType: '', label: 'All' },
    { gameType: 'BR', matchType: 'SOLO', label: 'BR Solo' },
    { gameType: 'BR', matchType: 'DUO', label: 'BR Duo' },
    { gameType: 'CS', matchType: 'SOLO', label: 'CS Solo' },
    { gameType: 'CS', matchType: 'DUO', label: 'CS Duo' }
  ];

  const handleFilterChange = (gt, mt) => {
    const next = new URLSearchParams();
    if (gt) next.set('gameType', gt);
    if (mt) next.set('matchType', mt);
    setSearchParams(next);
  };

  const handleJoinedSuccess = (data) => {
    setToastMessage(data.message || 'Slot confirmed successfully!');
    setTimeout(() => setToastMessage(''), 4000);
    fetchTournaments(true);
  };

  const displayed = tournaments.filter((t) => {
    if (t.status !== 'UPCOMING') return false;
    const gt = (t.gameType || '').toUpperCase();
    const mt = (t.matchType || '').toUpperCase();
    // Strictly allow only BR/CS Solo/Duo
    if (!['BR', 'CS'].includes(gt) || !['SOLO', 'DUO'].includes(mt)) return false;

    const hasJoined = Boolean(t.isJoined) || userJoinedIds.includes(t.id);
    if (!isTournamentVisibleToUser(t, hasJoined, nowTs)) return false;
    if (currentGameType && gt !== currentGameType) return false;
    if (currentMatchType && mt !== currentMatchType) return false;
    return true;
  });

  // Exact PDF Page 5 layout
  return (
    <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white">
      <SEO
        title="All tournaments • rushX"
        description="Join verified Free Fire BR Solo/Duo and CS Solo/Duo tournaments on rushX."
        path="/tournaments"
      />

      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-black text-2xl text-white tracking-tight">
            All tournaments
          </h1>
          <button
            onClick={() => fetchTournaments(false)}
            className="p-2 text-[#8B949E] hover:text-[#FF7A1A]"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#FF7A1A]' : ''}`} />
          </button>
        </div>

        {/* Clean Filter Pills: All, BR Solo, BR Duo, CS Solo, CS Duo ONLY */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {filters.map((f) => {
            const isActive = currentGameType === f.gameType && currentMatchType === f.matchType;
            return (
              <button
                key={f.label}
                onClick={() => handleFilterChange(f.gameType, f.matchType)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#FF7A1A] text-[#0E1117]'
                    : 'bg-[#171C26] text-[#8B949E] border border-[#2A313E] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {toastMessage && (
          <div className="bg-emerald-950/80 border border-emerald-500/60 p-3 rounded-xl text-emerald-200 text-xs font-bold">
            {toastMessage}
          </div>
        )}

        {loading && displayed.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <RefreshCw className="w-7 h-7 text-[#FF7A1A] animate-spin mx-auto" />
            <p className="text-xs text-[#8B949E]">Loading tournaments...</p>
          </div>
        ) : displayed.length === 0 ? (
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-8 text-center space-y-2">
            <h3 className="font-bold text-base text-white">No open tournaments</h3>
            <p className="text-xs text-[#8B949E]">
              Check back shortly for upcoming BR & CS Solo/Duo lobbies.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayed.map((tournament) => {
              const hasJoined = Boolean(tournament.isJoined) || userJoinedIds.includes(tournament.id);
              return (
                <TournamentCard
                  key={tournament.id}
                  tournament={tournament}
                  hasJoined={hasJoined}
                  onJoin={(t) => setSelectedForJoin(t)}
                  onViewRoom={(t) => setSelectedForRoom(t)}
                />
              );
            })}
          </div>
        )}
      </div>

      <JoinModal
        tournament={selectedForJoin}
        isOpen={Boolean(selectedForJoin)}
        onClose={() => setSelectedForJoin(null)}
        onJoinedSuccess={handleJoinedSuccess}
      />

      <RoomModal
        tournament={selectedForRoom}
        isOpen={Boolean(selectedForRoom)}
        onClose={() => setSelectedForRoom(null)}
      />
    </div>
  );
}
