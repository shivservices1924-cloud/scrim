import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, Wallet } from 'lucide-react';
import Logo from './Logo';
import { showNativeNotification } from '../utils/notifications';

const LAST_SEEN_KEY = 'rushx_notifications_last_seen';
const ALERTED_IDS_KEY = 'rushx_alerted_notification_ids';

export default function Navbar() {
  const { user, token } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const pollRef = useRef(null);
  const totalBalance = user ? (Number(user.depositBalance) || 0) + (Number(user.winBalance) || 0) : 0;

  useEffect(() => {
    if (!token) {
      setUnreadCount(0);
      return;
    }

    const checkNotifications = async () => {
      try {
        const res = await fetch(`/api/notifications?_t=${Date.now()}`, {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data.notifications) ? data.notifications : [];
        const lastSeen = Number(localStorage.getItem(LAST_SEEN_KEY) || 0);
        const unread = list.filter((n) => new Date(n.createdAt).getTime() > lastSeen);
        setUnreadCount(unread.length);

        // Fire native browser/phone notification once for genuinely new items
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          let alertedIds = [];
          try {
            alertedIds = JSON.parse(localStorage.getItem(ALERTED_IDS_KEY) || '[]');
          } catch {}
          const seenSet = new Set(alertedIds);
          const brandNew = list.filter((n) => n.id && !seenSet.has(n.id));
          if (alertedIds.length === 0) {
            // Seed existing notifications so user isn't spammed on first load
            localStorage.setItem(ALERTED_IDS_KEY, JSON.stringify(list.map((n) => n.id).slice(0, 60)));
          } else if (brandNew.length > 0) {
            const top = brandNew[0];
            showNativeNotification(top.title || 'rushX Alert', top.message || '', top.link || '/notifications');
            const nextIds = [...brandNew.map((n) => n.id), ...alertedIds].slice(0, 60);
            localStorage.setItem(ALERTED_IDS_KEY, JSON.stringify(nextIds));
          }
        }
      } catch {}
    };

    checkNotifications();
    pollRef.current = setInterval(checkNotifications, 20000);
    const onRead = () => setUnreadCount(0);
    window.addEventListener('rushx_notifications_read', onRead);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      window.removeEventListener('rushx_notifications_read', onRead);
    };
  }, [token]);

  return (
    <header className="sticky top-0 z-40 bg-[#0E1117]/95 backdrop-blur-md border-b border-[#1E2533] px-4 py-3 max-w-md mx-auto w-full">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center group">
          <Logo variant="full" size="md" />
        </Link>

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
                to="/notifications"
                className="w-8 h-8 rounded-full bg-[#171C26] hover:bg-[#1E2533] border border-[#2A313E] flex items-center justify-center text-slate-300 hover:text-[#FF7A1A] relative transition-all active:scale-95"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF7A1A] text-[#0E1117] text-[9px] font-black flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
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
