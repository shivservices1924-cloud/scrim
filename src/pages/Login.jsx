import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle } from 'lucide-react';
import SEO from '../components/SEO';
import Logo from '../components/Logo';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter your phone, email, or username and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(identifier.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Exact PDF Page 1 layout
  return (
    <div className="min-h-screen max-w-md mx-auto w-full bg-[#0E1117] text-white px-5 py-8 flex flex-col">
      <SEO
        title="Log in • rushX"
        description="Log in to rushX to join Free Fire BR & CS Solo/Duo tournaments and win cash prizes."
        path="/login"
      />

      {/* Top Left Brand Logo */}
      <div className="mb-8">
        <Logo variant="full" size="md" />
      </div>

      {/* Heading */}
      <div className="mb-6 space-y-1.5">
        <h1 className="font-black text-3xl text-white tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-[#8B949E]">
          Gear up. Book a slot. Win the lobby.
        </p>
      </div>

      {error && (
        <div className="mb-4 bg-red-950/60 border border-red-500/50 rounded-xl p-3 flex items-start gap-2 text-xs text-red-200">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-username" className="block text-xs font-semibold text-slate-300 mb-1.5">
            Phone or email
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            autoComplete="username"
            maxLength={100}
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-xs font-semibold text-slate-300 mb-1.5">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={100}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm active:scale-[0.99] transition-all mt-1"
        >
          {loading ? 'Logging in...' : 'Log in'}
        </button>

        <Link
          to="/forgot-password"
          className="block w-full py-3.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm text-center transition-all"
        >
          Forgot password?
        </Link>

        <Link
          to="/register"
          className="block w-full py-3.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm text-center transition-all"
        >
          New here? Sign up
        </Link>
      </form>
    </div>
  );
}
