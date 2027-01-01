import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AnnouncementTicker from '../components/AnnouncementTicker';
import SEO from '../components/SEO';
import HeroBannerSlider from '../components/HeroBannerSlider';
import RoomModal from '../components/RoomModal';
import StripedBanner, { getBannerVariant } from '../components/StripedBanner';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [joinedMatches, setJoinedMatches] = useState(() => {
    try {
      const stored = localStorage.getItem('rushx_cached_joined_matches');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [selectedForRoom, setSelectedForRoom] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const fetchMyJoinedMatches = async (isBackground = false) => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      if (!isBackground && joinedMatches.length === 0) setLoading(true);
      const res = await fetch(`/api/my-matches?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store',
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setJoinedMatches((prev) => {
            if (data.length === 0 && prev.length > 0) return prev;
            try {
              localStorage.setItem('rushx_cached_joined_matches', JSON.stringify(data));
            } catch (e) {}
            return data;
          });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJoinedMatches();
    const interval = setInterval(() => fetchMyJoinedMatches(true), 4000);
    const onFocus = () => fetchMyJoinedMatches(true);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [token]);

  const activeJoined = joinedMatches.filter(
    (m) => (m.status === 'UPCOMING' || m.status === 'ONGOING') && !m.isSettled
  );

  const historyJoined = joinedMatches.filter(
    (m) => m.status === 'COMPLETED' || m.isSettled
  );

  // Exact PDF Page 4 layout
  return (
    <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white">
      <SEO
        title="rushX • My Joined Tournaments"
        description="View your joined Free Fire BR & CS Solo/Duo tournaments, Room IDs, and match history."
        path="/"
      />

      <AnnouncementTicker />

      {toastMessage && (
        <div className="mx-4 mt-3 bg-emerald-950/90 border border-emerald-500/70 p-3 rounded-xl text-emerald-200 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="p-4 space-y-5">
        {/* Heading matching PDF Page 4 */}
        <div className="flex items-center justify-between">
          <h1 className="font-black text-2xl text-white tracking-tight">
            My joined tournaments
          </h1>
          <button
            onClick={() => fetchMyJoinedMatches(false)}
            className="p-2 text-[#8B949E] hover:text-[#FF7A1A]"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#FF7A1A]' : ''}`} />
          </button>
        </div>

        {/* Social / Events Striped Slider */}
        <HeroBannerSlider onJoinClick={() => navigate('/tournaments')} />

        {/* Active Joined Tournaments */}
        {loading && activeJoined.length === 0 ? (
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-8 text-center">
            <RefreshCw className="w-6 h-6 text-[#FF7A1A] animate-spin mx-auto mb-2" />
            <p className="text-xs text-[#8B949E]">Loading your tournaments...</p>
          </div>
        ) : activeJoined.length > 0 ? (
          <div className="space-y-4">
            {activeJoined.map((match) => {
              const totalSpots = match.totalSpots || 48;
              const joinedSpots = match.joinedSpots || 0;
              const spotsLeft = Math.max(0, totalSpots - joinedSpots);
              return (
                <div
                  key={match.id}
                  className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-3.5 space-y-3"
                >
                  <div onClick={() => navigate(`/contest/${match.id}`)} className="cursor-pointer">
                    <StripedBanner
                      title={match.title}
                      variant={getBannerVariant(match)}
                      heightClass="h-[74px]"
                    />
                  </div>

                  <div className="space-y-1">
                    <h3
                      onClick={() => navigate(`/contest/${match.id}`)}
                      className="font-extrabold text-white text-base truncate cursor-pointer hover:text-[#FF7A1A]"
                    >
                      {match.title}
                    </h3>
                    <p className="text-xs text-[#8B949E]">
                      {match.matchTime} · {match.map || 'Bermuda'} · {match.gameType} {match.matchType}
                    </p>
                    <p className="text-xs font-bold text-[#FF7A1A]">
                      Entry ₹{match.entryFee} · {match.status === 'ONGOING' ? 'LIVE NOW' : `${spotsLeft} of ${totalSpots} slots left`}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/contest/${match.id}`)}
                      className="flex-1 py-2.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-xs transition-all"
                    >
                      View details
                    </button>
                    <button
                      onClick={() => setSelectedForRoom(match)}
                      className="flex-1 py-2.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-xs transition-all"
                    >
                      Room ID
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm font-bold text-white">No active joined matches yet</p>
            <p className="text-xs text-[#8B949E]">
              Join a BR or CS Solo/Duo tournament to get your slot and Room ID here.
            </p>
            <button
              onClick={() => navigate('/tournaments')}
              className="w-full py-3 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm transition-all"
            >
              Browse tournaments
            </button>
          </div>
        )}

        {/* My Match History Outlined Button (Exact PDF Page 4) */}
        <button
          onClick={() => navigate('/my-matches?tab=completed')}
          className="w-full py-3.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm transition-all"
        >
          My match history ({historyJoined.length})
        </button>

        {/* Pinned Completed Joined History */}
        {historyJoined.length > 0 && (
          <div className="space-y-2.5">
            {historyJoined.slice(0, 5).map((match) => {
              const kills = Number(match.joinedRecord?.kills) || 0;
              const winAmt = Number(match.joinedRecord?.winAmount) || 0;
              return (
                <div
                  key={match.id}
                  onClick={() => navigate(`/contest/${match.id}`)}
                  className="bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A]/50 rounded-2xl px-4 py-3 flex items-center justify-between cursor-pointer transition-all"
                >
                  <div className="min-w-0 pr-3">
                    <h4 className="font-bold text-sm text-white truncate">{match.title}</h4>
                    <p className="text-xs text-[#8B949E] mt-0.5">
                      {kills} kills · {match.matchTime}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-[#FF7A1A]">
                    ₹{winAmt} won
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedForRoom && (
        <RoomModal
          tournament={selectedForRoom}
          isOpen={Boolean(selectedForRoom)}
          onClose={() => setSelectedForRoom(null)}
        />
      )}
    </div>
  );
}
