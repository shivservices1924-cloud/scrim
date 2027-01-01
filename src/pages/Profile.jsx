import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Check, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/SEO';
import Logo from '../components/Logo';

export default function Profile() {
  const navigate = useNavigate();
  const { user, token, logout, refreshUser } = useAuth();

  const [view, setView] = useState('MAIN'); // 'MAIN' | 'EDIT' | 'SETTINGS'
  const [ffIgn, setFfIgn] = useState(user?.ffIgn || '');
  const [ffUid, setFfUid] = useState(user?.ffUid || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Settings toggles (persisted in localStorage)
  const [matchReminders, setMatchReminders] = useState(() => localStorage.getItem('rx_pref_reminders') !== 'false');
  const [roomAlerts, setRoomAlerts] = useState(() => localStorage.getItem('rx_pref_room_alerts') !== 'false');
  const [resultUpdates, setResultUpdates] = useState(() => localStorage.getItem('rx_pref_results') !== 'false');
  const [publicStats, setPublicStats] = useState(() => localStorage.getItem('rx_pref_public_stats') === 'true');

  // Change password modal
  const [showPassModal, setShowPassModal] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    if (user) {
      setFfIgn(user.ffIgn || '');
      setFfUid(user.ffUid || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const togglePref = (key, setter, current) => {
    const next = !current;
    setter(next);
    localStorage.setItem(key, String(next));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!token) return;
    try {
      setSaving(true);
      setMsg({ type: '', text: '' });
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ ffIgn: ffIgn.trim(), ffUid: ffUid.trim(), phone: phone.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile.');
      setMsg({ type: 'success', text: 'Profile saved successfully.' });
      await refreshUser();
      setTimeout(() => {
        setMsg({ type: '', text: '' });
        setView('MAIN');
      }, 1200);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      setPassMsg({ type: 'error', text: 'Fill in both password fields.' });
      return;
    }
    if (newPassword.length < 8) {
      setPassMsg({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    try {
      setChangingPass(true);
      setPassMsg({ type: '', text: '' });
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ oldPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password update failed.');
      setPassMsg({ type: 'success', text: 'Password updated successfully.' });
      setOldPassword('');
      setNewPassword('');
      setTimeout(() => {
        setShowPassModal(false);
        setPassMsg({ type: '', text: '' });
      }, 1400);
    } catch (err) {
      setPassMsg({ type: 'error', text: err.message });
    } finally {
      setChangingPass(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initial = (user?.fullName || user?.username || 'P').charAt(0).toUpperCase();
  const totalBalance = (Number(user?.depositBalance) || 0) + (Number(user?.winBalance) || 0);

  // EDIT PROFILE VIEW (Exact PDF Page 13)
  if (view === 'EDIT') {
    return (
      <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white p-5 space-y-5">
        <Logo variant="full" size="md" />
        <h1 className="font-black text-3xl text-white tracking-tight">Edit profile</h1>

        <div className="w-20 h-20 rounded-full bg-[#171C26] border-[3px] border-[#FF7A1A] flex items-center justify-center text-3xl font-black text-white">
          {initial}
        </div>

        {msg.text && (
          <div className={`rounded-xl p-3 text-xs font-bold border flex items-center gap-2 ${
            msg.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
              : 'bg-red-950/60 border-red-500/50 text-red-200'
          }`}>
            {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{msg.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">In-game name</label>
            <input
              type="text"
              value={ffIgn}
              onChange={(e) => setFfIgn(e.target.value)}
              placeholder="Free Fire IGN"
              className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Free Fire UID</label>
            <input
              type="text"
              value={ffUid}
              onChange={(e) => setFfUid(e.target.value)}
              placeholder="UID"
              className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white font-mono placeholder:text-[#6E7681] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Number"
              className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>

          <button
            type="button"
            onClick={() => setView('MAIN')}
            className="w-full py-3 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm"
          >
            Cancel
          </button>
        </form>
      </div>
    );
  }

  // SETTINGS VIEW (Exact PDF Page 14)
  if (view === 'SETTINGS') {
    const CheckboxRow = ({ label, checked, onToggle }) => (
      <button
        type="button"
        onClick={onToggle}
        className="w-full bg-[#171C26] border border-[#2A313E] rounded-2xl px-4 py-3.5 flex items-center justify-between text-left"
      >
        <span className="text-sm font-semibold text-white">{label}</span>
        <span
          className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
            checked ? 'bg-[#FF7A1A] text-[#0E1117]' : 'bg-white border border-slate-300'
          }`}
        >
          {checked && <Check className="w-4 h-4 stroke-[3]" />}
        </span>
      </button>
    );

    return (
      <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white p-5 space-y-3.5">
        <Logo variant="full" size="md" />
        <h1 className="font-black text-3xl text-white tracking-tight pt-1">Settings</h1>

        <CheckboxRow label="Match reminders" checked={matchReminders} onToggle={() => togglePref('rx_pref_reminders', setMatchReminders, matchReminders)} />
        <CheckboxRow label="Room ID alerts" checked={roomAlerts} onToggle={() => togglePref('rx_pref_room_alerts', setRoomAlerts, roomAlerts)} />
        <CheckboxRow label="Result updates" checked={resultUpdates} onToggle={() => togglePref('rx_pref_results', setResultUpdates, resultUpdates)} />
        <CheckboxRow label="Show my stats publicly" checked={publicStats} onToggle={() => togglePref('rx_pref_public_stats', setPublicStats, publicStats)} />

        <div className="w-full bg-[#171C26] border border-[#2A313E] rounded-2xl px-4 py-3.5 flex items-center justify-between">
          <span className="text-sm font-semibold text-white">Language</span>
          <span className="text-sm font-bold text-[#FF7A1A]">English</span>
        </div>

        <button
          type="button"
          onClick={() => setShowPassModal(true)}
          className="w-full bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A]/60 rounded-2xl px-4 py-3.5 flex items-center justify-between"
        >
          <span className="text-sm font-semibold text-white">Change password</span>
          <ChevronRight className="w-4 h-4 text-[#FF7A1A]" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/rules')}
          className="w-full bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A]/60 rounded-2xl px-4 py-3.5 flex items-center justify-between"
        >
          <span className="text-sm font-semibold text-white">Privacy and terms</span>
          <ChevronRight className="w-4 h-4 text-[#FF7A1A]" />
        </button>

        <button
          type="button"
          onClick={() => setView('MAIN')}
          className="w-full py-3 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm mt-2"
        >
          Back to profile
        </button>

        {/* Change password modal */}
        {showPassModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0E1117] border border-[#2A313E] rounded-2xl max-w-sm w-full p-5 space-y-4 relative">
              <button onClick={() => setShowPassModal(false)} className="absolute top-4 right-4 text-[#8B949E] hover:text-white">
                <X className="w-5 h-5" />
              </button>
              <h3 className="font-black text-lg text-white">Change password</h3>
              {passMsg.text && (
                <div className={`p-3 rounded-xl text-xs font-bold border ${
                  passMsg.type === 'success'
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                    : 'bg-red-950/60 border-red-500/50 text-red-200'
                }`}>
                  {passMsg.text}
                </div>
              )}
              <form onSubmit={handleChangePassword} className="space-y-3">
                <input
                  type="password"
                  placeholder="Current password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
                />
                <input
                  type="password"
                  placeholder="New password (8+ chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={changingPass}
                  className="w-full py-3 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm"
                >
                  {changingPass ? 'Updating...' : 'Save password'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // MAIN PROFILE VIEW (Exact PDF Page 12)
  return (
    <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white p-5 space-y-4">
      <SEO title="Profile • rushX" description="Manage your rushX player profile, stats, and settings." path="/profile" />

      <Logo variant="full" size="md" />
      <h1 className="font-black text-3xl text-white tracking-tight">Profile</h1>

      {/* Profile Identity Card */}
      <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-6 flex flex-col items-center text-center space-y-2.5">
        <div className="w-20 h-20 rounded-full bg-[#0E1117] border-[3px] border-[#FF7A1A] flex items-center justify-center text-3xl font-black text-white">
          {initial}
        </div>
        <div>
          <h2 className="font-black text-xl text-white">{user?.fullName || user?.username}</h2>
          <p className="text-xs text-[#8B949E] mt-0.5">
            {user?.ffIgn ? `IGN: ${user.ffIgn}` : `@${user?.username}`}
            {user?.ffUid ? ` · UID ${user.ffUid}` : ''}
          </p>
        </div>
      </div>

      {/* 3 Stat Cards matching PDF Page 12 */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl py-4 text-center">
          <span className="text-2xl font-black text-[#FF7A1A] block leading-none">
            {user?.matchesPlayed || 0}
          </span>
          <span className="text-xs text-[#8B949E] mt-1.5 block">Matches</span>
        </div>
        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl py-4 text-center">
          <span className="text-2xl font-black text-[#FF7A1A] block leading-none">
            {user?.totalKills || 0}
          </span>
          <span className="text-xs text-[#8B949E] mt-1.5 block">Kills</span>
        </div>
        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl py-4 text-center">
          <span className="text-xl font-black text-[#FF7A1A] block leading-none">
            ₹{totalBalance}
          </span>
          <span className="text-xs text-[#8B949E] mt-1.5 block">Wallet</span>
        </div>
      </div>

      {/* PDF Page 12 Action Stack */}
      <div className="space-y-3 pt-1">
        <button
          onClick={() => setView('EDIT')}
          className="w-full py-3.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm transition-all"
        >
          Edit profile
        </button>

        <button
          onClick={() => setView('SETTINGS')}
          className="w-full py-3.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm transition-all"
        >
          Settings
        </button>

        <button
          onClick={() => navigate('/rules')}
          className="w-full py-3.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm transition-all"
        >
          Help and report
        </button>

        <button
          onClick={() => navigate('/contact')}
          className="w-full py-3.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm transition-all"
        >
          Contact support
        </button>

        <button
          onClick={handleLogout}
          className="w-full py-3.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm transition-all"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
