import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Check, AlertCircle, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StripedBanner, { getBannerVariant } from '../components/StripedBanner';
import JoinModal from '../components/JoinModal';
import Logo from '../components/Logo';

export default function ContestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [countdown, setCountdown] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  const fetchTournament = async () => {
    try {
      setLoading(true);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`/api/tournaments/${id}?_t=${Date.now()}`, {
        headers,
        cache: 'no-store'
      });
      if (!res.ok) throw new Error('Tournament not found');
      const data = await res.json();
      setTournament(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournament();
  }, [id, token]);

  useEffect(() => {
    if (!tournament?.scheduledAt) return;
    const update = () => {
      const diff = new Date(tournament.scheduledAt).getTime() - Date.now();
      if (diff <= 0) {
        setCountdown('LIVE');
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [tournament]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#0E1117] flex items-center justify-center text-[#8B949E] text-xs">
        Loading tournament...
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="max-w-md mx-auto min-h-screen bg-[#0E1117] p-6 text-center pt-20 space-y-4">
        <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
        <p className="text-white font-bold">Tournament not found</p>
        <button
          onClick={() => navigate('/tournaments')}
          className="px-5 py-2.5 rounded-xl bg-[#FF7A1A] text-[#0E1117] font-extrabold text-xs"
        >
          Back to events
        </button>
      </div>
    );
  }

  const totalSpots = tournament.totalSpots || 48;
  const joinedSpots = tournament.joinedSpots || 0;
  const spotsLeft = Math.max(0, totalSpots - joinedSpots);
  const isJoined = Boolean(tournament.hasJoined);
  const isCompleted = tournament.status === 'COMPLETED' || Boolean(tournament.isSettled);
  const hasCreds = Boolean(tournament.roomId && tournament.roomPassword);
  const players = Array.isArray(tournament.joinedPlayers) ? tournament.joinedPlayers : [];

  const copyRoom = () => {
    if (!hasCreds) return;
    navigator.clipboard.writeText(`Room ID: ${tournament.roomId}\nPassword: ${tournament.roomPassword}`);
    setCopied(true);
    showToast('Room ID & Password copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  // Exact PDF Pages 6 & 8 layout
  return (
    <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white">
      {/* Top Bar */}
      <div className="sticky top-0 z-40 bg-[#0E1117]/95 backdrop-blur-md border-b border-[#1E2533] px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-xl bg-[#171C26] border border-[#2A313E] flex items-center justify-center text-white hover:border-[#FF7A1A]"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <Logo variant="full" size="sm" />
        <div className="w-9" />
      </div>

      {toastMsg && (
        <div className="mx-4 mt-3 bg-emerald-950/80 border border-emerald-500/60 p-3 rounded-xl text-emerald-200 text-xs font-bold">
          {toastMsg}
        </div>
      )}

      <div className="p-4 space-y-4">
        <h1 className="font-black text-2xl text-white leading-tight">
          {tournament.title}
        </h1>

        <StripedBanner
          title={tournament.title}
          variant={getBannerVariant(tournament)}
          heightClass="h-[92px]"
        />

        <p className="text-xs text-[#8B949E]">
          {tournament.matchTime} · {tournament.map || 'Bermuda'} · {tournament.gameType} {tournament.matchType} · {tournament.matchId}
        </p>

        {/* Notice banner if admin posted one */}
        {tournament.noticeMsg && (
          <div className="bg-[#171C26] border border-[#FF7A1A]/60 rounded-xl px-4 py-3 text-xs text-slate-200">
            <span className="font-bold text-[#FF7A1A]">Notice: </span>
            {tournament.noticeMsg}
          </div>
        )}

        {/* Exact PDF Page 6 Pill Rows */}
        <div className="space-y-2.5">
          <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-4 py-3.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Entry</span>
            <span className="text-sm font-extrabold text-[#FF7A1A]">₹{tournament.entryFee}</span>
          </div>

          <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-4 py-3.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Slots</span>
            <span className="text-sm font-extrabold text-[#FF7A1A]">
              {spotsLeft} of {totalSpots} left
            </span>
          </div>

          <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-4 py-3.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">
              {tournament.perKill > 0 ? 'Per kill' : 'Win prize'}
            </span>
            <span className="text-sm font-extrabold text-[#FF7A1A]">
              ₹{tournament.perKill > 0 ? tournament.perKill : (tournament.winPrize || tournament.prizePool)}
            </span>
          </div>

          <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-4 py-3.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Prize pool</span>
            <span className="text-sm font-extrabold text-[#FF7A1A]">₹{tournament.prizePool}</span>
          </div>

          {/* Rules Card */}
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-4 space-y-1.5">
            <h2 className="font-extrabold text-sm text-white">Rules</h2>
            <p className="text-xs text-[#8B949E] leading-relaxed whitespace-pre-line">
              {tournament.rules || 'No hacks or emulators. Join the room 10 minutes early. Keep a result screenshot.'}
            </p>
          </div>
        </div>

        {/* Room Details Block (Only revealed for joined players - Exact PDF Page 8) */}
        {isJoined && (
          <div className="space-y-2.5 pt-1">
            <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-4">
              <span className="text-xs text-[#8B949E]">Starts in</span>
              <div className="text-2xl font-black text-[#FF7A1A] font-mono mt-0.5">
                {isCompleted ? 'COMPLETED' : countdown || tournament.matchTime}
              </div>
            </div>

            <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Room ID</span>
              <span className="text-sm font-extrabold text-[#FF7A1A] font-mono">
                {hasCreds ? tournament.roomId : 'Pending release'}
              </span>
            </div>

            <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Password</span>
              <span className="text-sm font-extrabold text-[#FF7A1A] font-mono">
                {hasCreds ? tournament.roomPassword : 'Pending release'}
              </span>
            </div>

            {hasCreds && (
              <button
                onClick={copyRoom}
                className="w-full py-3 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied details' : 'Copy details'}</span>
              </button>
            )}
          </div>
        )}

        {/* Primary Action CTA */}
        {!isJoined && !isCompleted && spotsLeft > 0 && (
          <button
            onClick={() => setShowJoinModal(true)}
            className="w-full py-3.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm transition-all active:scale-[0.99]"
          >
            Register {tournament.matchType === 'DUO' ? 'duo' : 'solo'} · ₹{tournament.entryFee}
          </button>
        )}

        {!isJoined && spotsLeft === 0 && !isCompleted && (
          <div className="w-full py-3 rounded-xl bg-[#171C26] border border-[#2A313E] text-center text-xs font-bold text-[#8B949E]">
            Room full
          </div>
        )}

        {/* Registered Players & Results */}
        {players.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#FF7A1A]" />
              <h3 className="font-extrabold text-sm text-white">
                {isCompleted ? 'Match results' : `Joined players (${players.length})`}
              </h3>
            </div>
            <div className="space-y-2">
              {players.map((p, i) => (
                <div
                  key={p.id || i}
                  className={`bg-[#171C26] border rounded-xl px-4 py-3 flex items-center justify-between ${
                    p.isWinner ? 'border-[#FF7A1A]' : 'border-[#2A313E]'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-xs text-white truncate">
                      {p.isWinner ? 'Winner · ' : ''}{p.ffIgn || p.username}
                    </p>
                    <p className="text-[11px] text-[#8B949E] font-mono">
                      UID {p.ffUid || '—'}
                      {p.teammateIgn ? ` · ${p.teammateIgn}` : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {isCompleted ? (
                      <>
                        <p className="text-xs font-extrabold text-[#FF7A1A]">₹{p.winAmount || 0}</p>
                        <p className="text-[10.5px] text-[#8B949E]">{p.kills || 0} kills</p>
                      </>
                    ) : (
                      <span className="text-[11px] font-bold text-[#FF7A1A]">Slot {i + 1}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <JoinModal
        tournament={tournament}
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoinedSuccess={(data) => {
          showToast(data.message || 'Slot confirmed!');
          fetchTournament();
        }}
      />
    </div>
  );
}
