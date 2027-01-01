import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { RefreshCw } from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { adminToken } = useAuth();
  const basePath = '/control-room-777';

  const [stats, setStats] = useState({
    totalUsers: 0,
    activeTournamentsCount: 0,
    pendingDepositsCount: 0,
    pendingWithdrawalsCount: 0,
    totalPrizePool: 0,
    recentTournaments: [],
    pendingDeposits: [],
    pendingWithdrawals: []
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('today');
  const [financial, setFinancial] = useState({
    totalMoneyIn: 0,
    totalMoneyOut: 0,
    netProfit: 0,
    profitMargin: 0,
    entryFeesCollected: 0,
    prizesDistributed: 0,
    depositsApproved: 0,
    withdrawalsApproved: 0
  });

  const fetchAll = async (selectedPeriod = period) => {
    try {
      setLoading(true);
      const [dashRes, finRes] = await Promise.all([
        fetch('/api/admin/dashboard', { headers: { Authorization: `Bearer ${adminToken}` } }),
        fetch(`/api/admin/financial-stats?period=${selectedPeriod}`, { headers: { Authorization: `Bearer ${adminToken}` } })
      ]);
      if (dashRes.ok) setStats(await dashRes.json());
      if (finRes.ok) setFinancial(await finRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll(period);
  }, [adminToken]);

  const handlePeriod = (p) => {
    setPeriod(p);
    fetchAll(p);
  };

  // Exact PDF Page 22 inspired Admin Control Panel
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-black text-2xl md:text-3xl text-white tracking-tight">
            Admin control panel
          </h1>
          <p className="text-xs text-[#8B949E] mt-0.5">
            BR Solo/Duo & CS Solo/Duo · Deposits, Withdrawals & Players
          </p>
        </div>
        <button
          onClick={() => fetchAll(period)}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#FF7A1A] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Top Stat Pills (Exact PDF Page 22 style!) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Tournaments', value: stats.activeTournamentsCount, onClick: () => navigate(`${basePath}/tournaments`) },
          { label: 'Players', value: stats.totalUsers, onClick: () => navigate(`${basePath}/users`) },
          { label: 'Pending deposits', value: stats.pendingDepositsCount, onClick: () => navigate(`${basePath}/deposits`) },
          { label: 'Pending payouts', value: stats.pendingWithdrawalsCount, onClick: () => navigate(`${basePath}/withdrawals`) }
        ].map((pill) => (
          <button
            key={pill.label}
            onClick={pill.onClick}
            className="bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A] rounded-xl px-4 py-3 flex items-center justify-between text-left transition-colors"
          >
            <span className="text-xs font-semibold text-white">{pill.label}</span>
            <span className="text-sm font-black text-[#FF7A1A]">{pill.value}</span>
          </button>
        ))}
      </div>

      {/* Financial Accounting Overview */}
      <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-black text-lg text-white">Money flow & profit</h2>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'today', label: 'Today' },
              { id: '7days', label: '7D' },
              { id: '30days', label: '30D' },
              { id: 'all', label: 'All' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => handlePeriod(p.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold ${
                  period === p.id
                    ? 'bg-[#FF7A1A] text-[#0E1117]'
                    : 'bg-[#0E1117] border border-[#2A313E] text-[#8B949E] hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-[#0E1117] border border-[#2A313E] rounded-xl p-3.5">
            <span className="text-[11px] text-[#8B949E]">Entry fees collected</span>
            <p className="text-xl font-black text-[#FF7A1A] mt-0.5">₹{financial.entryFeesCollected || 0}</p>
          </div>
          <div className="bg-[#0E1117] border border-[#2A313E] rounded-xl p-3.5">
            <span className="text-[11px] text-[#8B949E]">Prizes distributed</span>
            <p className="text-xl font-black text-white mt-0.5">₹{financial.prizesDistributed || 0}</p>
          </div>
          <div className="bg-[#0E1117] border border-[#2A313E] rounded-xl p-3.5">
            <span className="text-[11px] text-[#8B949E]">Deposits approved</span>
            <p className="text-xl font-black text-emerald-400 mt-0.5">₹{financial.depositsApproved || 0}</p>
          </div>
          <div className="bg-[#0E1117] border border-[#2A313E] rounded-xl p-3.5">
            <span className="text-[11px] text-[#8B949E]">Withdrawals paid</span>
            <p className="text-xl font-black text-red-400 mt-0.5">₹{financial.withdrawalsApproved || 0}</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-[#8B949E]">Net balance flow (In − Out)</span>
          <span className={`font-black text-base ${(financial.netProfit || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            ₹{financial.netProfit || 0} ({financial.profitMargin || 0}%)
          </span>
        </div>
      </div>

      {/* 3-Column Management Cards (Exact PDF Page 22 Grid!) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Recent Tournaments */}
        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h3 className="font-black text-base text-white">Tournaments</h3>
            {stats.recentTournaments?.length ? (
              stats.recentTournaments.map((t) => (
                <div
                  key={t.id}
                  onClick={() => navigate(`${basePath}/tournaments/${t.id}`)}
                  className="bg-[#0E1117] border border-[#2A313E] hover:border-[#FF7A1A]/60 rounded-xl px-3.5 py-2.5 flex items-center justify-between cursor-pointer"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-white truncate">{t.title}</p>
                    <p className="text-[11px] text-[#8B949E]">{t.gameType} {t.matchType} · ₹{t.entryFee}</p>
                  </div>
                  <span className="text-[10px] font-bold text-[#FF7A1A] shrink-0">{t.status}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#8B949E]">No tournaments yet.</p>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`${basePath}/tournaments`)}
              className="flex-1 py-2.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] text-xs font-extrabold"
            >
              Manage
            </button>
          </div>
        </div>

        {/* Card 2: Pending Deposits */}
        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h3 className="font-black text-base text-white">Deposit requests</h3>
            {stats.pendingDeposits?.length ? (
              stats.pendingDeposits.map((d) => (
                <div
                  key={d.id}
                  className="bg-[#0E1117] border border-[#2A313E] rounded-xl px-3.5 py-2.5 flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-white truncate">{d.username}</p>
                    <p className="text-[11px] text-[#8B949E] font-mono truncate">UTR: {d.utrNumber}</p>
                  </div>
                  <span className="text-xs font-black text-[#FF7A1A]">₹{d.amount}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#8B949E]">No pending deposits.</p>
            )}
          </div>
          <button
            onClick={() => navigate(`${basePath}/deposits`)}
            className="w-full py-2.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white text-xs font-bold"
          >
            Review deposits
          </button>
        </div>

        {/* Card 3: Pending Withdrawals */}
        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h3 className="font-black text-base text-white">Withdrawal requests</h3>
            {stats.pendingWithdrawals?.length ? (
              stats.pendingWithdrawals.map((w) => (
                <div
                  key={w.id}
                  className="bg-[#0E1117] border border-[#2A313E] rounded-xl px-3.5 py-2.5 flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-white truncate">{w.username}</p>
                    <p className="text-[11px] text-[#8B949E] truncate">{w.upiId}</p>
                  </div>
                  <span className="text-xs font-black text-[#FF7A1A]">₹{w.amount}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#8B949E]">No pending payouts.</p>
            )}
          </div>
          <button
            onClick={() => navigate(`${basePath}/withdrawals`)}
            className="w-full py-2.5 rounded-xl bg-transparent border border-[#FF7A1A] hover:bg-[#FF7A1A]/10 text-white text-xs font-bold"
          >
            Review withdrawals
          </button>
        </div>
      </div>

      {/* Bottom Quick Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => navigate(`${basePath}/users`)}
          className="bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A] rounded-2xl p-4 text-left transition-colors"
        >
          <p className="font-black text-white text-sm">Players & accounts</p>
          <p className="text-xs text-[#8B949E] mt-0.5">Search UID, view balances, warn or ban cheaters.</p>
        </button>

        <button
          onClick={() => navigate(`${basePath}/settings`)}
          className="bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A] rounded-2xl p-4 text-left transition-colors"
        >
          <p className="font-black text-white text-sm">Announcements & app settings</p>
          <p className="text-xs text-[#8B949E] mt-0.5">UPI QR, notice ticker, rules, admin credentials & app version.</p>
        </button>
      </div>
    </div>
  );
}
