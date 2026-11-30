/**
 * The daily reading reminder, as far as a web app can honestly go:
 *
 * - An in-app banner, always: when the app is opened or comes back to the foreground after the
 *   chosen time and today's reading is not done, a quiet banner offers to continue.
 * - A system notification, when the learner allows it: shown at the chosen time if Iqra Harf is
 *   still open or running in the background (a tab, or the installed app not yet closed by the
 *   system). A web app cannot wake itself up once closed without a push server, which Iqra Harf
 *   does not have, so nothing arrives when it is fully closed. On iPhone and iPad, notifications
 *   need the app added to the Home Screen (iOS 16.4 or later), and iOS suspends it soon after it
 *   leaves the screen, so in practice the banner is what iOS users will see.
 */
import { useEffect, useState } from 'react';
import { localDay } from './progress';
import { goalsStore } from './userdata';
import { reminderAt, reminderDue, reminderStore } from './study';

export type NotifySupport = 'granted' | 'denied' | 'default' | 'unsupported';

export function notifySupport(): NotifySupport {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission as NotifySupport;
}

/** Asks for permission (call it from a tap). Resolves to the outcome. */
export async function askNotify(): Promise<NotifySupport> {
  if (notifySupport() === 'unsupported') return 'unsupported';
  try {
    return (await Notification.requestPermission()) as NotifySupport;
  } catch {
    return notifySupport();
  }
}

/** iPhone or iPad Safari not yet installed to the Home Screen: notifications are not offered there. */
export function iosNeedsInstall(): boolean {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
  const ios = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return ios && !standalone;
}

function todayState(now = new Date()) {
  const g = goalsStore.get();
  const day = localDay(now);
  return { goal: g.daily, today: g.log[day] ?? 0, day };
}

async function notify(title: string, body: string) {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg?.showNotification) {
      await reg.showNotification(title, { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'iqraharf-daily', data: { url: '/lire' } });
      return;
    }
  } catch {
    /* fall back below */
  }
  try {
    new Notification(title, { body, icon: '/icons/icon-192.png', tag: 'iqraharf-daily' });
  } catch {
    /* some mobile browsers only allow notifications through a service worker */
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;

/**
 * Keeps one timer set for the next reminder time while the app is running. `text` gives the
 * notification's words in the current language. Returns a function that stops it.
 */
export function startReminderClock(text: () => { title: string; body: string }): () => void {
  const arm = () => {
    clearTimeout(timer);
    const r = reminderStore.get();
    if (!r.on) return;
    const now = new Date();
    let at = reminderAt(r, now);
    if (at <= now) at = new Date(at.getTime() + 86_400_000);
    // Timers drift while a device sleeps: check again at least every 30 minutes.
    timer = setTimeout(fire, Math.min(at.getTime() - now.getTime() + 500, 30 * 60_000));
  };
  const fire = () => {
    const r = reminderStore.get();
    const { goal, today, day } = todayState();
    if (reminderDue(r, goal, today, day) && r.notified !== day && notifySupport() === 'granted' && document.visibilityState !== 'visible') {
      reminderStore.update({ notified: day });
      const { title, body } = text();
      void notify(title, body);
    }
    arm();
  };
  arm();
  const off = reminderStore.subscribe(arm);
  return () => {
    clearTimeout(timer);
    off();
  };
}

/**
 * Whether the in-app banner should show now. Re-checked every minute, when the app comes back to
 * the foreground, and whenever the reminder or the reading log changes.
 */
export function useReminderDue(): boolean {
  const check = () => {
    const { goal, today, day } = todayState();
    return reminderDue(reminderStore.get(), goal, today, day);
  };
  const [due, setDue] = useState(check);
  useEffect(() => {
    const update = () => setDue(check());
    const id = setInterval(update, 60_000);
    document.addEventListener('visibilitychange', update);
    const a = reminderStore.subscribe(update);
    const b = goalsStore.subscribe(update);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', update);
      a();
      b();
    };
  }, []);
  return due;
}
