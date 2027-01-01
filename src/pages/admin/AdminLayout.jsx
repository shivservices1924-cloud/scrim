import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Swords,
  CreditCard,
  ArrowDownToLine,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X
} from 'lucide-react';
import Logo from '../../components/Logo';

export default function AdminLayout() {
  const { adminLogout, adminToken } = useAuth();
  const navigate = useNavigate();
  const basePath = '/control-room-777';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [counts, setCounts] = useState({ deposits: 0, withdrawals: 0, tournaments: 0 });

  useEffect(() => {
    if (!adminToken) {
      navigate(`${basePath}/login`);
      return;
    }

    const fetchSummary = async () => {
      try {
        const res = await fetch('/api/admin/dashboard', {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        if (res.status === 401 || res.status === 403) {
          adminLogout();
          navigate(`${basePath}/login`, { replace: true });
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setCounts({
            deposits: data.pendingDepositsCount || 0,
            withdrawals: data.pendingWithdrawalsCount || 0,
            tournaments: data.activeTournamentsCount || 0
          });
        }
      } catch (e) {}
    };

    fetchSummary();
    const interval = setInterval(fetchSummary, 10000);
    return () => clearInterval(interval);
  }, [adminToken, basePath]);

  const navLinks = [
    { name: 'Dashboard', path: basePath, icon: LayoutDashboard, exact: true },
    {
      name: 'Tournaments',
      path: `${basePath}/tournaments`,
      icon: Swords,
      badge: counts.tournaments || null
    },
    {
      name: 'Deposits',
      path: `${basePath}/deposits`,
      icon: CreditCard,
      badge: counts.deposits || null
    },
    {
      name: 'Withdrawals',
      path: `${basePath}/withdrawals`,
      icon: ArrowDownToLine,
      badge: counts.withdrawals || null
    },
    { name: 'Players', path: `${basePath}/users`, icon: Users },
    { name: 'Settings', path: `${basePath}/settings`, icon: Settings }
  ];

  const handleLogout = () => {
    adminLogout();
    navigate(`${basePath}/login`);
  };

  // Exact PDF Page 22 inspired Admin Shell (#0E1117 + #171C26 + #FF7A1A)
  return (
    <div className="min-h-screen bg-[#0E1117] text-white flex flex-col md:flex-row selection:bg-[#FF7A1A] selection:text-[#0E1117]">
      {/* Mobile Header */}
      <header className="md:hidden bg-[#0E1117]/95 backdrop-blur-md border-b border-[#2A313E] px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Logo variant="full" size="sm" />
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#171C26] border border-[#FF7A1A]/50 text-[#FF7A1A] uppercase">
            Admin
          </span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-[#171C26] border border-[#2A313E] text-white"
          aria-label="Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 bottom-0 z-50 w-60 bg-[#12161F] border-r border-[#2A313E] p-4 flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <div>
              <Logo variant="full" size="md" />
              <span className="text-[10px] text-[#FF7A1A] font-bold uppercase tracking-widest mt-1 block">
                Control Panel
              </span>
            </div>
            <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-[#8B949E] hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.exact}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#FF7A1A] text-[#0E1117]'
                        : 'text-[#8B949E] hover:text-white hover:bg-[#171C26]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </span>
                      {item.badge > 0 && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-md font-extrabold ${
                            isActive ? 'bg-[#0E1117] text-[#FF7A1A]' : 'bg-[#FF7A1A]/15 text-[#FF7A1A]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#2A313E] space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#8B949E] hover:text-white hover:bg-[#171C26]"
          >
            <span>Open user app</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-white border border-[#FF7A1A] hover:bg-[#FF7A1A]/10"
          >
            <LogOut className="w-4 h-4 text-[#FF7A1A]" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0E1117]/95 backdrop-blur-md border-t border-[#2A313E] grid grid-cols-5 h-16">
        {navLinks.slice(0, 4).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.exact}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 relative ${
                  isActive ? 'text-[#FF7A1A]' : 'text-[#8B949E]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-bold">{item.name}</span>
              {item.badge > 0 && (
                <span className="absolute top-1.5 right-4 text-[9px] font-black text-[#0E1117] bg-[#FF7A1A] px-1 rounded-full">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-1 text-[#8B949E]"
        >
          <Menu className="w-4 h-4" />
          <span className="text-[10px] font-bold">More</span>
        </button>
      </nav>
    </div>
  );
}
