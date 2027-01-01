import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  KeyRound,
  Crosshair,
  Award,
  CheckCircle,
  Save,
  Users,
  ShieldCheck,
  Zap,
  Sparkles,
  Lock,
  AlertCircle
} from 'lucide-react';

export default function AdminTournamentManage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { adminToken } = useAuth();

  const [tournament, setTournament] = useState(null);
  const [joinedPlayers, setJoinedPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Room Credentials State
  const [roomId, setRoomId] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [status, setStatus] = useState('UPCOMING');
  const [credSaving, setCredSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Kills & Winner State
  const [playerKills, setPlayerKills] = useState({});
  const [csWinnerId, setCsWinnerId] = useState('');
  const [settling, setSettling] = useState(false);

  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/tournaments/${id}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTournament(data);
        setRoomId(data.roomId || '');
        setRoomPassword(data.roomPassword || '');
        setStatus(data.status || 'UPCOMING');

        const players = data.joinedPlayers || [];
        setJoinedPlayers(players);

        const initialKills = {};
        let winnerId = '';
        players.forEach(p => {
          initialKills[p.id] = p.kills || 0;
          if (p.isWinner) winnerId = p.id;
        });
        setPlayerKills(initialKills);
        if (winnerId) setCsWinnerId(winnerId);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id, adminToken]);

  // 1-Click Generate Random Room ID and Password!
  const handleAutoGenerateRoom = async () => {
    try {
      setGenerating(true);
      setError('');
      setMsg('');

      const res = await fetch(`/api/admin/tournaments/${id}/generate-room`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate room credentials');

      setRoomId(data.roomId);
      setRoomPassword(data.roomPassword);
      setStatus('ONGOING');
      setMsg(`Room credentials generated and published! ID: ${data.roomId} | Pass: ${data.roomPassword}. Registered players can now view it.`);
      setTimeout(() => setMsg(''), 5000);
      fetchDetails();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  // Save Room ID & Password manually
  const handleSaveCredentials = async (e) => {
    e.preventDefault();
    try {
      setCredSaving(true);
      setError('');
      setMsg('');

      const res = await fetch(`/api/admin/tournaments/${id}/credentials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ roomId, roomPassword, status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update credentials');
      setMsg('Room credentials updated! Only registered players can see these details.');
      setTimeout(() => setMsg(''), 4000);
      fetchDetails();
    } catch (err) {
      setError(err.message);
    } finally {
      setCredSaving(false);
    }
  };

  // Settle Match (Update Kills / CS Winner & Credit Winnings into Player Wallets & Profile Stats!)
  const handleSettleMatch = async (e) => {
    e.preventDefault();
    if (!window.confirm('Are you sure you want to distribute winnings and update player stats? Money will be deposited straight into player Win Balances.')) {
      return;
    }

    try {
      setSettling(true);
      setError('');
      setMsg('');

      const killsArray = Object.entries(playerKills).map(([joinedPlayerId, kills]) => ({
        joinedPlayerId,
        kills: Number(kills) || 0
      }));

      const res = await fetch(`/api/admin/tournaments/${id}/settle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          playerKills: killsArray,
          csWinnerId
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to settle match');
      setMsg('Match results settled! Player account money, kill rewards, and stats updated successfully in backend.');
      setTimeout(() => setMsg(''), 5000);
      window.dispatchEvent(new Event('rushx_tournament_update'));
      fetchDetails();
    } catch (err) {
      setError(err.message);
    } finally {
      setSettling(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-xs text-slate-400">Loading match details...</div>;
  }

  if (!tournament) {
    return <div className="p-8 text-center text-xs text-slate-400">Tournament not found.</div>;
  }

  const isHeadshot = tournament.category && tournament.category.includes('HEADSHOT');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/control-room-777/tournaments')}
          className="w-9 h-9 rounded-full bg-[#171C26] hover:bg-[#232B3B] border border-[#2A313E] flex items-center justify-center text-[#FF7A1A]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <span className="text-[10px] font-bold text-[#FF7A1A] uppercase tracking-widest">
            {tournament.gameType} {tournament.matchType} • {tournament.matchId} • MAP: {tournament.map || 'BERMUDA'}
          </span>
          <h1 className="font-heading font-black text-xl text-white">
            {tournament.title}
          </h1>
        </div>
      </div>

      {msg && (
        <div className="bg-emerald-950/80 border border-emerald-500 p-3 rounded-xl text-emerald-200 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{msg}</span>
        </div>
      )}
      {error && (
        <div className="bg-red-950/80 border border-red-500 p-3 rounded-xl text-red-200 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Part 1: Room ID & Password Controller with 1-Click Generator */}
      <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white font-heading font-bold text-base">
            <KeyRound className="w-5 h-5 text-emerald-400" />
            <span>Custom Room ID & Password Controller</span>
          </div>

          {/* 1-Click Generate Button */}
          <button
            type="button"
            onClick={handleAutoGenerateRoom}
            disabled={generating}
            className="bg-gradient-to-r from-[#FF7A1A] to-[#FF8F38] hover:from-amber-500 text-white font-heading font-bold text-xs px-3.5 py-1.5 rounded-xl shadow flex items-center gap-1.5 self-start sm:self-auto active:scale-95 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{generating ? 'Generating...' : '🎲 1-Click Generate Random Room'}</span>
          </button>
        </div>

        <div className="bg-[#171C26] p-3 rounded-xl border border-[#2A313E] text-xs text-slate-300 flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#FF7A1A] shrink-0" />
          <span>
            <b>Privacy Guarantee:</b> These credentials will <u>ONLY</u> be visible to players who have successfully registered and paid the entry fee for this tournament.
          </span>
        </div>

        <form onSubmit={handleSaveCredentials} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Room ID (Numbers)
              </label>
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="e.g. 8492019"
                className="w-full bg-[#0E1117] border border-[#2A313E] focus:border-amber-400 rounded-xl px-3 py-2 text-sm text-emerald-400 font-mono font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Room Password
              </label>
              <input
                type="text"
                value={roomPassword}
                onChange={(e) => setRoomPassword(e.target.value)}
                placeholder="e.g. 1234 or rushx"
                className="w-full bg-[#0E1117] border border-[#2A313E] focus:border-amber-400 rounded-xl px-3 py-2 text-sm text-amber-300 font-mono font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Match Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#0E1117] border border-[#2A313E] rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="UPCOMING">UPCOMING (Registration Open)</option>
                <option value="ONGOING">ONGOING (Match Live / Room Active)</option>
                <option value="COMPLETED">COMPLETED (Result Settled)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={credSaving}
            className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 text-white font-heading font-bold text-xs tracking-wider shadow flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>{credSaving ? 'Updating...' : 'Save & Publish to Registered Players'}</span>
          </button>
        </form>
      </div>

      {/* Part 2: Player Kills & Winner Settlement */}
      <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-heading font-bold text-base">
            <Crosshair className="w-5 h-5 text-[#FF7A1A]" />
            <span>Player Kills & Winner Money Settlement</span>
          </div>

          <div className="flex items-center gap-2">
            {(tournament.status === 'COMPLETED' || tournament.isSettled) && (
              <span className="text-xs bg-emerald-950/80 border border-emerald-500/50 px-3 py-1 rounded-full text-emerald-300 font-bold uppercase tracking-wider">
                ✓ Settled & Completed
              </span>
            )}
            <span className="text-xs bg-[#172033] border border-[#2A313E]/40 px-3 py-1 rounded-full text-[#FF7A1A] font-bold">
              {joinedPlayers.length} Registered Players
            </span>
          </div>
        </div>

        <div className="bg-[#0E1117] p-3 rounded-xl border border-[#2A313E] text-xs text-slate-300 flex items-center justify-between">
          <div>
            <span>Format: <b>{tournament.gameType} {tournament.matchType}</b></span>
            &nbsp;•&nbsp;
            <span>Map: <b className="text-emerald-400">{tournament.map || 'BERMUDA'}</b></span>
            &nbsp;•&nbsp;
            <span>Entry: <b>₹{tournament.entryFee}</b></span>
          </div>
          <div>
            {tournament.gameType === 'BR' ? (
              <span className="text-[#FF7A1A] font-bold">₹{tournament.perKill} per kill payout</span>
            ) : (
              <span className="text-emerald-400 font-bold">₹{tournament.winPrize || tournament.prizePool} Winner Payout</span>
            )}
          </div>
        </div>

        {joinedPlayers.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 bg-[#0E1117] border border-[#2A313E] rounded-xl">
            No players have registered for this tournament yet.
          </div>
        ) : (
          <form onSubmit={handleSettleMatch} className="space-y-4">
            <div className="space-y-2">
              {joinedPlayers.map((player) => {
                const kills = playerKills[player.id] ?? 0;
                const perKillRate = Number(tournament.perKill) || 0;
                const winPrize = Number(tournament.winPrize) || Number(tournament.prizePool) || 0;
                const isSelectedWinner = csWinnerId === player.id;
                const killEarning = kills * perKillRate;
                const winEarning = isSelectedWinner ? winPrize : 0;
                const totalEstimatedEarnings = killEarning + winEarning;

                return (
                  <div
                    key={player.id}
                    className="bg-[#171C26] border border-[#2A313E] p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-white text-sm">
                          {player.username}
                        </span>
                        <span className="text-xs text-[#FF7A1A] font-mono">
                          (IGN: {player.ffIgn})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                        <span>FF UID: {player.ffUid || player.userId || player.id}</span>
                        {player.teammateIgn && (
                          <span className="text-slate-300">• Teammate: {player.teammateIgn} ({player.teammateUid})</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      {/* Kills Input (Available whenever perKill > 0 or BR mode) */}
                      {(perKillRate > 0 || tournament.gameType === 'BR') && (
                        <div className="flex items-center gap-1.5 bg-[#0E1117] px-2.5 py-1.5 rounded-xl border border-[#2A313E]">
                          <span className="text-xs text-slate-400 font-semibold">Kills:</span>
                          <input
                            type="number"
                            min="0"
                            max="48"
                            value={kills}
                            onChange={(e) =>
                              setPlayerKills({ ...playerKills, [player.id]: Number(e.target.value) })
                            }
                            className="w-14 bg-[#171C26] border border-[#2A313E] rounded-lg px-2 py-1 text-center font-heading font-black text-white text-sm focus:border-amber-400 focus:outline-none"
                          />
                          {perKillRate > 0 && (
                            <span className="text-xs font-bold text-[#FF7A1A]">
                              (₹{killEarning})
                            </span>
                          )}
                        </div>
                      )}

                      {/* Winner / Booyah Radio Option */}
                      {(winPrize > 0 || tournament.gameType !== 'BR') && (
                        <label className={`flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-xl border transition-all ${
                          isSelectedWinner
                            ? 'bg-[#FF7A1A]/20 border-amber-400 text-amber-300'
                            : 'bg-[#0E1117] border-[#2A313E] text-slate-300 hover:border-amber-400/40'
                        }`}>
                          <input
                            type="radio"
                            name="matchWinner"
                            checked={isSelectedWinner}
                            onChange={() => setCsWinnerId(player.id)}
                            className="text-amber-500 focus:ring-0"
                          />
                          <span className="text-xs font-bold">
                            {tournament.gameType === 'BR' ? 'Booyah Winner' : 'Winner'} (+₹{winPrize})
                          </span>
                        </label>
                      )}

                      {/* Total Payout Badge */}
                      <div className="bg-emerald-950/60 border border-emerald-500/40 px-3 py-1 rounded-xl text-right">
                        <span className="text-[10px] text-slate-400 block uppercase font-semibold">Payout</span>
                        <span className="font-heading font-black text-sm text-emerald-400">
                          ₹{totalEstimatedEarnings}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-[#FF7A1A]/15/30 border border-[#FF7A1A]/30 p-3 rounded-xl text-xs text-amber-200">
              ⚡ Clicking <b>"Distribute Rewards & Update Player Wallets"</b> will instantly calculate kill rewards & winner prize pools, credit them straight into players' <b>Win Balances</b> (which they can withdraw), record official credit transactions, update their profile stats, and mark this tournament as <b>COMPLETED</b>.
            </div>

            <button
              type="submit"
              disabled={settling}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF7A1A] via-[#FF8F38] to-[#FF7A1A] hover:from-[#FF8F38] hover:to-[#FFA04D] text-white font-heading font-extrabold text-base tracking-wider shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Award className="w-5 h-5" />
              <span>
                {settling
                  ? 'Distributing Payouts & Updating Accounts...'
                  : (tournament.status === 'COMPLETED' || tournament.isSettled)
                    ? 'Save & Update Match Settlement'
                    : 'Distribute Rewards & Update Player Wallets'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
