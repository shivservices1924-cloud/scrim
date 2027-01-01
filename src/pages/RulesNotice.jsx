import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import SEO from '../components/SEO';

export default function RulesNotice() {
  const navigate = useNavigate();
  const [reportUid, setReportUid] = useState('');
  const [reportText, setReportText] = useState('');
  const [sent, setSent] = useState(false);

  const handleReport = (e) => {
    e.preventDefault();
    if (!reportUid.trim() || !reportText.trim()) return;
    const msg = encodeURIComponent(
      `rushX Player Report\nPlayer UID: ${reportUid.trim()}\nIssue: ${reportText.trim()}`
    );
    window.open(`https://wa.me/917079789108?text=${msg}`, '_blank', 'noopener,noreferrer');
    setSent(true);
    setReportUid('');
    setReportText('');
    setTimeout(() => setSent(false), 4000);
  };

  const sections = [
    {
      title: 'Fair play',
      body: 'No hacks, aimbots, scripts, PC emulators, or teaming. Double Vector, M79, and Ryden character are strictly banned.'
    },
    {
      title: 'Timing',
      body: 'Room ID and password appear 10–15 minutes before start exclusively for registered players. Join early — matches start on time.'
    },
    {
      title: 'Formats & Prizes',
      body: 'BR Solo/Duo (₹25 & ₹50 entry, per-kill payouts) and CS Solo/Duo Headshot (₹50 → ₹80 win, ₹100 → ₹360 win). Map is strictly Bermuda.'
    },
    {
      title: 'Results & Recording',
      body: 'Keep a clear screen recording and result screenshot for 30 minutes after the match. Winnings credit straight to your Win Balance.'
    },
    {
      title: 'Deposits & Withdrawals',
      body: 'Deposit ₹50–₹500 via UPI with screenshot/UTR verification. Withdraw ₹100–₹1000 from Win Balance (max 2/day).'
    }
  ];

  // Exact PDF Page 16 layout
  return (
    <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white">
      <SEO title="Rules and help • rushX" description="Official Free Fire fair play rules and player reporting." path="/rules" />

      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl bg-[#171C26] border border-[#2A313E] flex items-center justify-center text-white hover:border-[#FF7A1A]"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-black text-2xl text-white tracking-tight">Rules and help</h1>
        </div>

        <div className="space-y-3">
          {sections.map((sec) => (
            <div
              key={sec.title}
              className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-4 space-y-1"
            >
              <h2 className="font-extrabold text-sm text-[#FF7A1A]">{sec.title}</h2>
              <p className="text-xs text-slate-200 leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>

        {sent && (
          <div className="bg-emerald-950/70 border border-emerald-500/50 rounded-xl p-3 flex items-center gap-2 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Opening WhatsApp support with your report details.</span>
          </div>
        )}

        <form onSubmit={handleReport} className="space-y-3 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Report a player</label>
            <input
              type="text"
              value={reportUid}
              onChange={(e) => setReportUid(e.target.value)}
              placeholder="Player UID"
              className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">What happened?</label>
            <input
              type="text"
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Describe it"
              className="w-full bg-[#171C26] border border-[#2A313E] focus:border-[#FF7A1A] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#6E7681] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] font-extrabold text-sm transition-all"
          >
            Send report
          </button>
        </form>
      </div>
    </div>
  );
}
