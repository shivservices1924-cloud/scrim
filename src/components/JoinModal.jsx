import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { X, AlertCircle, Wallet } from 'lucide-react';
import Logo from './Logo';

export default function JoinModal({ tournament, isOpen, onClose, onJoinedSuccess }) {
  const { user, token, refreshUser, updateUserDirectly } = useAuth();
  const navigate = useNavigate();

  const [ffIgn, setFfIgn] = useState(user?.ffIgn || '');
  const [ffUid, setFfUid] = useState(user?.ffUid || '');
  const [teammateIgn, setTeammateIgn] = useState('');
  const [teammateUid, setTeammateUid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFfIgn((prev) => prev || user.ffIgn || '');
      setFfUid((prev) => prev || user.ffUid || '');
    }
  }, [user]);

  if (!isOpen || !tournament) return null;

  const totalBalance = user ? (Number(user.depositBalance) || 0) + (Number(user.winBalance) || 0) : 0;
  const entryFee = Number(tournament.entryFee);
  const hasEnoughBalance = totalBalance >= entryFee;
  const isDuo = (tournament.matchType || '').toUpperCase() === 'DUO';

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!token) {
      navigate('/login');
      return;
    }

    if (!ffIgn.trim() || !ffUid.trim()) {
      setError('Please enter your Free Fire In-Game Name (IGN) and Player UID.');
      return;
    }

    if (isDuo && (!teammateIgn.trim() || !teammateUid.trim())) {
      setError('Please enter your Teammate Free Fire IGN and UID for Duo match.');
      return;
    }

    if (!hasEnoughBalance) {
      setError(`Insufficient wallet balance. You need ₹${entryFee}, but only have ₹${totalBalance}.`);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const res = await fetch(`/api/tournaments/${tournament.id}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ffIgn: ffIgn.trim(),
          ffUid: ffUid.trim(),
          teammateIgn: isDuo ? teammateIgn.trim() : '',
          teammateUid: isDuo ? teammateUid.trim() : ''
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to join tournament.');
      }

      if (data.user && updateUserDirectly) {
        updateUserDirectly(data.user);
      }
      await refreshUser();
      if (onJoinedSuccess) onJoinedSuccess(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0E1117] border border-[#2A313E] rounded-2xl max-w-sm w-full p-5 shadow-2xl relative max-h-[92vh] overflow-y-auto space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#8B949E] hover:text-white p-1"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <Logo variant="full" size="sm" />

        <div>
          <h2 className="font-black text-white text-xl leading-tight">
            Register {isDuo ? 'Duo' : 'Solo'} Slot
          </h2>
          <p className="text-xs text-[#8B949E] mt-0.5">
            {tournament.title} · {tournament.matchId}
          </p>
        </div>

        {/* Fee & Balance pills */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-3.5 py-2.5 flex items-center justify-between">
            <span className="text-xs text-[#8B949E]">Entry</span>
            <span className="font-extrabold text-sm text-[#FF7A1A]">₹{entryFee}</span>
          </div>
          <div className="bg-[#171C26] border border-[#2A313E] rounded-xl px-3.5 py-2.5 flex items-center justify-between">
            <span className="text-xs text-[#8B949E] flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5" /> Wallet
            </span>
            <span className={`font-extrabold text-sm ${hasEnoughBalance ? 'text-emerald-400' : 'text-red-400'}`}>
              ₹{totalBalance}
            </span>
          </div>
        </div>

        {error && (
          <div className="bg-red-950/60 border border-red-500/50 rounded-xl p-3 flex items-start gap-2 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!user ? (
          <div className="space-y-3 pt-1">
            <p className="text-xs text-[#8B949E]">You must be logged in to book a slot.</p>
            <button
              onClick={() => navigate('/login')}
              className="w-full py-3 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm"
            >
              Log in to continue
            </button>
          </div>
        ) : !hasEnoughBalance ? (
          <div className="space-y-3 pt-1">
            <div className="bg-[#171C26] border border-[#FF7A1A]/50 p-3 rounded-xl text-xs text-slate-200">
              Need <b className="text-[#FF7A1A]">₹{entryFee - totalBalance}</b> more to join this match. Minimum deposit is ₹50.
            </div>
            <button
              onClick={() => {
                onClose();
                navigate('/deposit');
              }}
              className="w-full py-3 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm"
            >
              Deposit cash
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Player 1 in-game name
              </label>
              <input
                type="text"
                required
                value={ffIgn}
                onChange={(e) => setFfIgn(e.target.value)}
                placeholder="Your Free Fire IGN"
                className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Player 1 game UID
              </label>
              <input
                type="text"
                required
                value={ffUid}
                onChange={(e) => setFfUid(e.target.value)}
                placeholder="UID"
                className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder:text-[#6E7681] focus:outline-none"
              />
            </div>

            {isDuo && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Player 2 in-game name
                  </label>
                  <input
                    type="text"
                    required
                    value={teammateIgn}
                    onChange={(e) => setTeammateIgn(e.target.value)}
                    placeholder="Teammate IGN"
                    className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Player 2 game UID
                  </label>
                  <input
                    type="text"
                    required
                    value={teammateUid}
                    onChange={(e) => setTeammateUid(e.target.value)}
                    placeholder="Teammate UID"
                    className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder:text-[#6E7681] focus:outline-none"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-1 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm active:scale-[0.99] transition-all"
            >
              {loading ? 'Confirming slot...' : `Confirm slot · ₹${entryFee}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
