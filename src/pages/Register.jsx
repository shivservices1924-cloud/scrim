import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle } from 'lucide-react';
import SEO from '../components/SEO';
import Logo from '../components/Logo';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    ffIgn: '',
    ffUid: '',
    phone: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanFullName = formData.fullName.trim();
    const cleanUsername = formData.username.trim() || formData.ffIgn.trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 18);
    const cleanEmail = formData.email.trim();
    const cleanPhone = formData.phone.replace(/\D/g, '');

    if (!cleanFullName || !cleanEmail || !cleanPhone || !formData.password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)) {
      setError('Username must be 3–20 characters using only letters, numbers, and underscores.');
      return;
    }

    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password)) {
      setError('Password must include at least one special character (e.g. @, #, $, %).');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await register({
        fullName: cleanFullName,
        username: cleanUsername,
        ffIgn: formData.ffIgn.trim(),
        ffUid: formData.ffUid.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        password: formData.password
      });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Exact PDF Page 2 layout
  return (
    <div className="min-h-screen max-w-md mx-auto w-full bg-[#0E1117] text-white px-5 py-8 flex flex-col">
      <SEO
        title="Create account • rushX"
        description="Create your rushX Esports account to join Free Fire BR & CS Solo/Duo matches."
        path="/register"
      />

      <div className="mb-6">
        <Logo variant="full" size="md" />
      </div>

      <h1 className="font-black text-3xl text-white tracking-tight mb-5">
        Create account
      </h1>

      {error && (
        <div className="mb-4 bg-red-950/60 border border-red-500/50 rounded-xl p-3 flex items-start gap-2 text-xs text-red-200">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full name</label>
          <input
            type="text"
            name="fullName"
            required
            maxLength={50}
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Your name"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Username</label>
            <input
              type="text"
              name="username"
              required
              maxLength={20}
              value={formData.username}
              onChange={handleChange}
              placeholder="rushx_pro"
              className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-3.5 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">In-game name</label>
            <input
              type="text"
              name="ffIgn"
              maxLength={30}
              value={formData.ffIgn}
              onChange={handleChange}
              placeholder="Nickname"
              className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-3.5 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Free Fire UID</label>
          <input
            type="text"
            name="ffUid"
            maxLength={20}
            value={formData.ffUid}
            onChange={handleChange}
            placeholder="UID"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white font-mono placeholder:text-[#6E7681] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone</label>
          <input
            type="tel"
            name="phone"
            required
            maxLength={15}
            value={formData.phone}
            onChange={handleChange}
            placeholder="10-digit mobile number"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email</label>
          <input
            type="email"
            name="email"
            required
            maxLength={100}
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
          <input
            type="password"
            name="password"
            required
            maxLength={64}
            value={formData.password}
            onChange={handleChange}
            placeholder="8+ characters (include @, #, $, etc.)"
            className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 mt-2 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm active:scale-[0.99] transition-all"
        >
          {loading ? 'Creating account...' : 'Sign up'}
        </button>

        <Link
          to="/login"
          className="block w-full py-3.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white font-semibold text-sm text-center transition-all"
        >
          I already have an account
        </Link>
      </form>
    </div>
  );
}
