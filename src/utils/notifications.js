export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission; // 'default' | 'granted' | 'denied'
}

export async function registerNotificationServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    return await navigator.serviceWorker.register('/sw.js');
  } catch (err) {
    console.warn('Service worker registration skipped:', err.message);
    return null;
  }
}

export async function requestPhoneNotificationPermission() {
  if (!isNotificationSupported()) {
    return { ok: false, status: 'unsupported', message: 'Notifications are not supported in this browser.' };
  }
  try {
    const result = await Notification.requestPermission();
    if (result === 'granted') {
      await registerNotificationServiceWorker();
      return { ok: true, status: 'granted', message: 'Phone & browser notifications enabled!' };
    }
    if (result === 'denied') {
      return {
        ok: false,
        status: 'denied',
        message: 'Notification permission is blocked in browser settings. Enable it in Site Settings to receive alerts.'
      };
    }
    return { ok: false, status: 'default', message: 'Permission dismissed.' };
  } catch (err) {
    return { ok: false, status: 'error', message: err.message || 'Unable to enable notifications.' };
  }
}

export async function showNativeNotification(title, body, url = '/notifications') {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return false;
  try {
    const reg = await navigator.serviceWorker?.getRegistration('/sw.js');
    if (reg && reg.showNotification) {
      await reg.showNotification(title, {
        body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        vibrate: [120, 60, 120],
        data: { url }
      });
      return true;
    }
    new Notification(title, { body, icon: '/icon-192.png' });
    return true;
  } catch {
    return false;
  }
}

export function formatRelativeTime(isoOrDate) {
  if (!isoOrDate) return 'Now';
  const ts = new Date(isoOrDate).getTime();
  if (isNaN(ts)) return 'Now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d`;
  return new Date(ts).toLocaleDateString();
}
