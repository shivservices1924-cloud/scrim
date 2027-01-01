import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, Wallet } from 'lucide-react';
import Logo from './Logo';

export default function Navbar() {
  const { user } = useAuth();
  const totalBalance = user ? (Number(user.depositBalance) || 0) + (Number(user.winBalance) || 0) : 0;

  return (
    <header className="sticky top-0 z-40 bg-[#0E1117]/95 backdrop-blur-md border-b border-[#1E2533] px-4 py-3 max-w-md mx-auto w-full">
      <div className="flex items-center justify-between">
        {/* Left: Exact PDF rushX logo */}
        <Link to="/" className="flex items-center group">
          <Logo variant="full" size="md" />
        </Link>

        {/* Right: Balance pill, Notification bell, Avatar initial */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                to="/wallet"
                className="flex items-center gap-1.5 bg-[#171C26] hover:bg-[#1E2533] border border-[#FF7A1A]/50 px-2.5 py-1 rounded-full transition-all active:scale-95"
              >
                <Wallet className="w-3.5 h-3.5 text-[#FF7A1A]" />
                <span className="font-bold text-[#FF7A1A] text-xs">
                  ₹{totalBalance}
                </span>
              </Link>

              <Link
                to="/rules"
                className="w-8 h-8 rounded-full bg-[#171C26] hover:bg-[#1E2533] border border-[#2A313E] flex items-center justify-center text-slate-300 hover:text-[#FF7A1A] relative transition-all active:scale-95"
                title="Rules & Alerts"
                aria-label="Rules & Alerts"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#FF7A1A]"></span>
              </Link>

              <Link
                to="/profile"
                className="w-8 h-8 rounded-full bg-[#171C26] border-2 border-[#FF7A1A] flex items-center justify-center text-xs font-black text-white uppercase hover:scale-105 active:scale-95 transition-transform shrink-0"
                title="Profile"
              >
                {(user.fullName || user.username || 'P').charAt(0)}
              </Link>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] text-xs font-extrabold px-4 py-1.5 rounded-xl transition-all active:scale-95"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
