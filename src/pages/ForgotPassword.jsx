import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';
import Logo from '../components/Logo';

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const handleSendCode = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setStatus({ type: 'error', text: 'Please enter your registered phone or email.' });
      return;
    }
    try {
      setLoading(true);
      setStatus({ type: '', text: '' });
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: 'error', text: data.error || 'Unable to send OTP right now.' });
      } else {
        setStatus({ type: 'success', text: data.message || 'Verification code sent!' });
      }
    } catch {
      setStatus({ type: 'error', text: 'Network error. Please try again or contact support.' });
    } finally {
      setLoading(false);
    }
  };

  // Exact PDF Page 3 layout
  return (
    <div className="min-h-screen max-w-md mx-auto w-full bg-[#0E1117] text-white px-5 py-8 flex flex-col">
      <SEO title="Reset password • rushX" description="Reset your rushX account password." path="/forgot-password" />

      <div className="mb-8">
        <Logo variant="full" size="md" />
      </div>

      <div className="mb-6 space-y-1.5">
        <h1 className="font-black text-3xl text-white tracking-tight">Reset password</h1>
        <p className="text-sm text-[#8B949E]">We will send a code to your phone or email.</p>
      </div>

      {status.text && (
        <div
          className={`mb-4 rounded-xl p-3 flex items-start gap-2 text-xs border ${
            status.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
              : 'bg-red-950/60 border-red-500/50 text-red-200'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <form onSubmit={handleSendCode} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone or email</label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm transition-all"
        >
          {loading ? 'Checking...' : 'Send code'}
        </button>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Code</label>
          <input
            type="text"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="6 digits"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white font-mono placeholder:text-[#6E7681] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">New password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="8+ characters"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
          />
        </div>

        <Link
          to="/contact"
          className="block w-full py-3.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm text-center transition-all"
        >
          Contact support to verify
        </Link>

        <Link
          to="/login"
          className="block w-full py-3 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm text-center transition-all"
        >
          Back to log in
        </Link>
      </form>
    </div>
  );
}

