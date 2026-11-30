import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import type { StringKey } from '../i18n/strings';
import {
  rememberReturn,
  sendMagicLink,
  sendPasswordReset,
  signInWithGoogle,
  signInWithPassword,
  signUpWithPassword,
  updatePassword,
  useAccount,
  type AuthErrorCode,
} from '../lib/sync';
import type { AuthMode } from '../lib/authDialog';
import { NAME_MAX } from '../lib/userdata';
import { IconEye, IconEyeOff, IconGoogle, IconMail } from './Icons';

export const MIN_PASSWORD = 8;

function Field({ label, hint, children, id }: { label: string; hint?: string; children: ReactNode; id: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

function PasswordInput({ id, value, onChange, autoComplete, hint }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string; hint?: boolean }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);
  return (
    <div className="password">
      <input
        id={id}
        type={shown ? 'text' : 'password'}
        required
        minLength={autoComplete === 'new-password' ? MIN_PASSWORD : undefined}
        autoComplete={autoComplete}
        aria-describedby={hint ? `${id}-hint` : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" className="reveal" aria-pressed={shown} aria-label={shown ? t('auth.hide') : t('auth.show')} title={shown ? t('auth.hide') : t('auth.show')} onClick={() => setShown((s) => !s)}>
        {shown ? <IconEyeOff /> : <IconEye />}
      </button>
    </div>
  );
}

type Sent = { kind: 'signup' | 'link' | 'reset'; email: string };

/**
 * Sign in, sign up, password reset, sign-in link and "choose a new password", in one panel.
 * Used in the dialog (from the avatar) and on the /auth page. Always offers "Continue as a guest".
 */
export function AuthPanel({ initialMode = 'signin', onDone, onGuest, headingLevel = 2 }: { initialMode?: AuthMode; onDone: () => void; onGuest: () => void; headingLevel?: 1 | 2 }) {
  const { t } = useI18n();
  const account = useAccount();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthErrorCode | 'short' | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const uid = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const current: AuthMode = account.recovery ? 'update' : mode;

  // Moving between forms keeps focus in the panel, on its new title.
  useEffect(() => {
    if (first.current) return void (first.current = false);
    heading.current?.focus();
  }, [current, sent]);

  const go = (m: AuthMode) => {
    setMode(m);
    setError(null);
    setSent(null);
  };

  const H = headingLevel === 1 ? 'h1' : 'h2';

  if (!account.configured) {
    return (
      <div className="auth">
        <H ref={heading} tabIndex={-1}>{t('auth.off.title')}</H>
        <p className="muted">{t('auth.off.body')}</p>
        <button type="button" className="btn wide" onClick={onGuest}>{t('auth.guest')}</button>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="auth auth-sent">
        <span className="auth-mark" aria-hidden="true"><IconMail /></span>
        <H ref={heading} tabIndex={-1}>{t('auth.sent.title')}</H>
        <p role="status">{t(`auth.sent.${sent.kind}`, { email: sent.email })}</p>
        <p className="muted small">{t('auth.sent.spam')}</p>
        <div className="auth-actions">
          <button type="button" className="btn secondary wide" onClick={() => go('signin')}>{t('auth.back')}</button>
          <button type="button" className="btn ghost wide" onClick={onGuest}>{t('auth.guest')}</button>
        </div>
      </div>
    );
  }

  const submit = async (as: AuthMode = current) => {
    setError(null);
    if ((as === 'signup' || as === 'update') && password.length < MIN_PASSWORD) return setError('short');
    setBusy(true);
    const e = email.trim();
    const r =
      as === 'signin'
        ? await signInWithPassword(e, password)
        : as === 'signup'
          ? await signUpWithPassword(e, password, name)
          : as === 'reset'
            ? await sendPasswordReset(e)
            : as === 'link'
              ? await sendMagicLink(e)
              : await updatePassword(password);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    if (r.next === 'check-email') return setSent({ kind: as === 'signup' ? 'signup' : as === 'reset' ? 'reset' : 'link', email: e });
    setPassword('');
    onDone();
  };

  const google = async () => {
    setError(null);
    rememberReturn(location.pathname === '/auth' ? '/profile' : location.pathname + location.search);
    setBusy(true);
    const r = await signInWithGoogle();
    // On success the browser leaves for Google; only a failure comes back here.
    if (!r.ok) {
      setBusy(false);
      setError(r.error);
    }
  };

  const lead: Record<AuthMode, StringKey | null> = { signin: 'auth.lead', signup: 'auth.lead', reset: 'auth.lead.reset', link: 'auth.lead.link', update: null };
  const withPassword = current === 'signin' || current === 'signup' || current === 'update';
  const errorId = `${uid}-error`;

  return (
    <div className="auth">
      <H ref={heading} tabIndex={-1}>{t(`auth.title.${current}`)}</H>
      {lead[current] && <p className="muted auth-lead">{t(lead[current]!)}</p>}

      {(current === 'signin' || current === 'signup') && (
        <>
          <button type="button" className="btn secondary wide google" onClick={google} disabled={busy}>
            <IconGoogle />
            {t('auth.google')}
          </button>
          <div className="auth-or" role="separator">
            <span>{t('auth.or')}</span>
          </div>
        </>
      )}

      <form
        className="auth-form"
        aria-describedby={error ? errorId : undefined}
        onSubmit={(ev) => {
          ev.preventDefault();
          void submit();
        }}
      >
        {current === 'signup' && (
          <Field id={`${uid}-name`} label={t('auth.name')} hint={t('auth.nameHint')}>
            <input id={`${uid}-name`} type="text" autoComplete="nickname" maxLength={NAME_MAX} aria-describedby={`${uid}-name-hint`} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        )}
        {current !== 'update' && (
          <Field id={`${uid}-email`} label={t('auth.email')}>
            <input id={`${uid}-email`} type="email" required autoComplete="email" inputMode="email" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
        )}
        {withPassword && (
          <Field
            id={`${uid}-pw`}
            label={current === 'update' ? t('auth.passwordNew') : t('auth.password')}
            hint={current === 'signin' ? undefined : t('auth.passwordHint')}
          >
            <PasswordInput id={`${uid}-pw`} value={password} onChange={setPassword} autoComplete={current === 'signin' ? 'current-password' : 'new-password'} hint={current !== 'signin'} />
          </Field>
        )}
        {current === 'signin' && (
          <button type="button" className="link-btn forgot" onClick={() => go('reset')}>{t('auth.forgot')}</button>
        )}
        {error && (
          <p className="form-error" role="alert" id={errorId}>
            {t(`auth.err.${error}`)}
          </p>
        )}
        <button className="btn wide" type="submit" disabled={busy} aria-busy={busy}>
          {t(`auth.submit.${current}`)}
        </button>
        {current === 'reset' && (
          <button
            type="button"
            className="btn secondary wide"
            disabled={busy}
            onClick={(e) => {
              // Same address, but a one-tap sign-in link instead of a new password.
              if (!e.currentTarget.form?.reportValidity()) return;
              void submit('link');
            }}
          >
            {t('auth.useLink')}
          </button>
        )}
      </form>

      {current === 'signin' && (
        <>
          <p className="auth-switch">
            {t('auth.noAccount')} <button type="button" className="link-btn" onClick={() => go('signup')}>{t('auth.toSignup')}</button>
          </p>
        </>
      )}
      {current === 'signup' && (
        <p className="auth-switch">
          {t('auth.haveAccount')} <button type="button" className="link-btn" onClick={() => go('signin')}>{t('auth.toSignin')}</button>
        </p>
      )}
      {(current === 'reset' || current === 'link') && (
        <p className="auth-switch">
          <button type="button" className="link-btn" onClick={() => go('signin')}>{t('auth.back')}</button>
        </p>
      )}

      {current !== 'update' && (
        <div className="auth-guest">
          <button type="button" className="btn ghost wide" onClick={onGuest}>{t('auth.guest')}</button>
          <p className="muted small">{t('auth.guestNote')}</p>
        </div>
      )}
      <p className="fine">{t('auth.privacy')}</p>
    </div>
  );
}
