/**
 * The Support page's contact form, ready to connect to a form backend.
 *
 * No backend is chosen yet, so nothing is sent until one is configured at build time:
 *
 *   VITE_SUPPORT_ENDPOINT    URL the form posts to (a Static Forms endpoint, or a Cloudflare
 *                            Pages Function such as /api/support). Without it the form explains
 *                            that it opens soon and sends nothing.
 *   VITE_SUPPORT_KEY         optional public access key some services ask for in the body.
 *   VITE_SUPPORT_KEY_FIELD   the body field that key goes in (default "apiKey").
 *   VITE_SUPPORT_FORMAT      "json" (default) or "form" (multipart form data).
 *
 * docs/DEPLOY.md explains both options. The key, if any, is public by design (it ships in the
 * page): spam protection comes from the honeypot below and from the service's own filters.
 */
const ENDPOINT = (import.meta.env.VITE_SUPPORT_ENDPOINT as string | undefined)?.trim() || '';
const KEY = (import.meta.env.VITE_SUPPORT_KEY as string | undefined)?.trim() || '';
const KEY_FIELD = (import.meta.env.VITE_SUPPORT_KEY_FIELD as string | undefined)?.trim() || 'apiKey';
const FORMAT = (import.meta.env.VITE_SUPPORT_FORMAT as string | undefined)?.trim() === 'form' ? 'form' : 'json';

export const supportConfigured = ENDPOINT !== '';

export type SupportMessage = { name: string; email: string; subject: string; message: string; lang: string };
export type SupportProblem = 'email' | 'message';

/** The honeypot field's name: hidden from people, tempting to bots. */
export const HONEYPOT = 'website';
/** A real person takes a few seconds to fill the form; a bot posts at once. */
export const MIN_FILL_MS = 2500;

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const LIMITS = { name: 100, email: 200, subject: 150, message: 5000, minMessage: 10 };

export function problems(m: SupportMessage): SupportProblem[] {
  const out: SupportProblem[] = [];
  if (!EMAIL.test(m.email.trim())) out.push('email');
  if (m.message.trim().length < LIMITS.minMessage) out.push('message');
  return out;
}

/** True when the submission looks automated: the hidden field was filled, or the form was sent too fast. */
export const looksLikeBot = (honeypot: string, startedAt: number, now = Date.now()) => honeypot.trim() !== '' || now - startedAt < MIN_FILL_MS;

export type SendResult = 'sent' | 'error' | 'offline' | 'not-configured';

export async function sendSupport(m: SupportMessage, opts: { endpoint?: string; fetchFn?: typeof fetch } = {}): Promise<SendResult> {
  const endpoint = opts.endpoint ?? ENDPOINT;
  if (!endpoint) return 'not-configured';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
  const fields: Record<string, string> = {
    name: m.name.trim().slice(0, LIMITS.name),
    email: m.email.trim().slice(0, LIMITS.email),
    replyTo: m.email.trim().slice(0, LIMITS.email),
    subject: `[Iqra Harf] ${m.subject.trim().slice(0, LIMITS.subject)}`,
    message: m.message.trim().slice(0, LIMITS.message),
    lang: m.lang,
  };
  if (KEY) fields[KEY_FIELD] = KEY;
  const doFetch = opts.fetchFn ?? fetch;
  try {
    const body = FORMAT === 'form' ? Object.entries(fields).reduce((f, [k, v]) => (f.append(k, v), f), new FormData()) : JSON.stringify(fields);
    const res = await doFetch(endpoint, {
      method: 'POST',
      headers: FORMAT === 'form' ? { Accept: 'application/json' } : { 'Content-Type': 'application/json', Accept: 'application/json' },
      body,
    });
    return res.ok ? 'sent' : 'error';
  } catch {
    return typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error';
  }
}
