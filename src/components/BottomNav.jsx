import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Trophy, BarChart3, Wallet, User } from 'lucide-react';

export default function BottomNav() {
  const location = useLocation();

  if (
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/admin-portal') ||
    location.pathname.startsWith('/control-room-777') ||
    location.pathname === '/download' ||
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password'
  ) {
    return null;
  }

  // Exact PDF bottom nav style (5 tabs: Home, Events, Ranks, Wallet, Profile)
  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Events', path: '/tournaments', icon: Trophy },
    { name: 'Ranks', path: '/leaderboard', icon: BarChart3 },
    { name: 'Wallet', path: '/wallet', icon: Wallet },
    { name: 'Profile', path: '/profile', icon: User }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0E1117]/95 backdrop-blur-lg border-t border-[#2A313E] max-w-md mx-auto w-full">
      <div className="grid grid-cols-5 h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path));

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive ? 'text-[#FF7A1A]' : 'text-[#8B949E] hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
              <span className={`text-[10.5px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.name}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
