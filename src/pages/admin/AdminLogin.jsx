import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, CheckCircle, X } from 'lucide-react';
import Logo from '../../components/Logo';

export default function AdminLogin() {
  const navigate = useNavigate();
  const basePath = '/control-room-777';
  const { adminLogin } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Password Reset Modal State (Zero key hints or leaks!)
  const [showResetModal, setShowResetModal] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await adminLogin(username.trim(), password);
      navigate(basePath);
    } catch (err) {
      setError(err.message || 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (!recoveryKey.trim()) {
      setResetError('Please enter your private server recovery key.');
      return;
    }
    if (newPassword.length < 8) {
      setResetError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('New password and confirmation do not match.');
      return;
    }

    try {
      setResetLoading(true);
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masterRecoveryKey: recoveryKey.trim(),
          newPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Password reset failed.');
      }

      setResetSuccess(data.message || 'Admin password reset successfully.');
      setPassword('');
      setTimeout(() => {
        setShowResetModal(false);
        setResetSuccess('');
        setRecoveryKey('');
        setNewPassword('');
        setConfirmPassword('');
      }, 2000);
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  };

  // Exact PDF-inspired dark obsidian + orange admin login (Zero secret leaks)
  return (
    <div className="min-h-screen bg-[#0E1117] text-white flex flex-col justify-center items-center p-5">
      <div className="max-w-md w-full space-y-6">
        <div className="space-y-2">
          <Logo variant="full" size="lg" />
          <h1 className="font-black text-3xl text-white tracking-tight pt-2">
            Admin control panel
          </h1>
          <p className="text-sm text-[#8B949E]">
            Authorized personnel only · Secure session
          </p>
        </div>

        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-6 space-y-4">
          {error && (
            <div className="bg-red-950/60 border border-red-500/50 rounded-xl p-3 flex items-start gap-2 text-xs text-red-200">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resetSuccess && !showResetModal && (
            <div className="bg-emerald-950/60 border border-emerald-500/50 rounded-xl p-3 flex items-start gap-2 text-xs text-emerald-200">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{resetSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin username
              </label>
              <input
                type="text"
                required
                autoComplete="off"
                placeholder="Enter admin ID"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#0E1117] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0E1117] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm transition-all"
            >
              {loading ? 'Signing in...' : 'Log in'}
            </button>

            <button
              type="button"
              onClick={() => {
                setResetError('');
                setResetSuccess('');
                setRecoveryKey('');
                setShowResetModal(true);
              }}
              className="w-full py-3 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm transition-all"
            >
              Forgot password?
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-[#6E7681]">
          Protected with bcrypt hashing, rate limiting & strict admin access control.
        </p>
      </div>

      {/* Secure Reset Modal (NO key displayed or hinted anywhere!) */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-black text-white text-xl">Reset admin password</h3>
                <p className="text-xs text-[#8B949E] mt-0.5">
                  Requires your private server recovery key.
                </p>
              </div>
              <button
                onClick={() => setShowResetModal(false)}
                className="text-[#8B949E] hover:text-white p-1"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetError && (
              <div className="bg-red-950/60 border border-red-500/40 rounded-xl p-3 flex items-start gap-2 text-xs text-red-200">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-3 flex items-start gap-2 text-xs text-emerald-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{resetSuccess}</span>
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Recovery key
                </label>
                <input
                  type="password"
                  required
                  autoComplete="off"
                  placeholder="Enter private recovery key"
                  value={recoveryKey}
                  onChange={(e) => setRecoveryKey(e.target.value)}
                  className="w-full bg-[#0E1117] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  New password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="8+ characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#0E1117] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Confirm new password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#0E1117] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 py-3 rounded-xl bg-transparent border border-[#2A313E] text-[#8B949E] hover:text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="flex-1 py-3 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] text-xs font-extrabold"
                >
                  {resetLoading ? 'Resetting...' : 'Save password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
