import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, BellRing, Check, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SEO from '../components/SEO';
import {
  getNotificationPermission,
  requestPhoneNotificationPermission,
  showNativeNotification,
  formatRelativeTime
} from '../utils/notifications';

const LAST_SEEN_KEY = 'rushx_notifications_last_seen';

export default function Notifications() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [permission, setPermission] = useState(() => getNotificationPermission());
  const [permMsg, setPermMsg] = useState('');

  const fetchNotifications = async (showSpinner = false) => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      if (showSpinner) setLoading(true);
      const res = await fetch(`/api/notifications?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store',
          Authorization: `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.notifications) ? data.notifications : [];
        setItems(list);
        localStorage.setItem(LAST_SEEN_KEY, String(Date.now()));
        window.dispatchEvent(new Event('rushx_notifications_read'));
      }
    } catch (e) {
      console.error('Fetch notifications error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications(true);
  }, [token]);

  const handleEnablePush = async () => {
    const res = await requestPhoneNotificationPermission();
    setPermission(res.status);
    setPermMsg(res.message);
    if (res.ok) {
      await showNativeNotification('rushX Esports', 'Phone notifications are now active!', '/notifications');
    }
  };

  // Exact PDF Page 15 layout
  return (
    <div className="pb-24 max-w-md mx-auto w-full min-h-screen bg-[#0E1117] text-white">
      <SEO title="Notifications • rushX" description="Match Room IDs, slot confirmations, results, and wallet alerts." path="/notifications" />

      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-xl bg-[#171C26] border border-[#2A313E] flex items-center justify-center text-white hover:border-[#FF7A1A]"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="font-black text-2xl text-white tracking-tight">Notifications</h1>
          </div>
          <button
            onClick={() => fetchNotifications(true)}
            className="p-2 text-[#8B949E] hover:text-[#FF7A1A]"
            title="Refresh notifications"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#FF7A1A]' : ''}`} />
          </button>
        </div>

        {/* Enable Phone Alerts Card */}
        <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {permission === 'granted' ? (
                <BellRing className="w-5 h-5 text-[#FF7A1A] shrink-0" />
              ) : (
                <Bell className="w-5 h-5 text-[#8B949E] shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-white">
                  {permission === 'granted' ? 'Phone alerts enabled' : 'Turn on phone alerts'}
                </p>
                <p className="text-[11px] text-[#8B949E]">
                  {permission === 'granted'
                    ? 'You get alerts for Room ID, results & wallet updates.'
                    : 'Get instant alerts for Room IDs, deposits & results.'}
                </p>
              </div>
            </div>
            {permission === 'granted' ? (
              <span className="shrink-0 w-7 h-7 rounded-lg bg-[#FF7A1A] text-[#0E1117] flex items-center justify-center">
                <Check className="w-4 h-4 stroke-[3]" />
              </span>
            ) : (
              <button
                onClick={handleEnablePush}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-[#FF7A1A] hover:bg-[#FF8F38] text-[#0E1117] text-xs font-extrabold"
              >
                Enable
              </button>
            )}
          </div>
          {permMsg && (
            <p className="text-[11px] text-[#FF7A1A] font-semibold">{permMsg}</p>
          )}
        </div>

        {/* Notification List (Exact PDF Page 15 card style) */}
        {loading && items.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#8B949E]">Loading notifications...</div>
        ) : items.length === 0 ? (
          <div className="bg-[#171C26] border border-[#2A313E] rounded-2xl p-8 text-center space-y-1.5">
            <Bell className="w-8 h-8 text-[#8B949E] mx-auto mb-1" />
            <p className="font-bold text-white text-sm">No notifications yet</p>
            <p className="text-xs text-[#8B949E]">
              When you join a match, get a Room ID, or receive wallet updates, alerts appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => navigate(n.link || '/')}
                className="w-full text-left bg-[#171C26] border border-[#2A313E] hover:border-[#FF7A1A]/60 rounded-2xl px-4 py-3.5 flex items-start justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm text-white leading-snug">{n.title}</h3>
                  <p className="text-xs text-[#8B949E] mt-0.5 leading-relaxed">{n.message}</p>
                </div>
                <span className="shrink-0 text-xs font-extrabold text-[#FF7A1A] pt-0.5">
                  {formatRelativeTime(n.createdAt)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
