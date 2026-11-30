import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { authDialog, useAuthDialog } from '../lib/authDialog';
import { useAccount, type AccountState } from '../lib/sync';
import { initials, useProfile } from '../lib/userdata';
import { AuthPanel } from './AuthPanel';
import { IconUser, IconX } from './Icons';

/** The name to show for a signed-in learner: the one they typed, else the one from sign-up or Google. */
export function useDisplayName(account: AccountState): string {
  const profile = useProfile();
  return profile.name || account.user?.metaName || '';
}

/** Circle with the learner's initials, or a guest silhouette. Purely visual. */
export function Avatar({ text, size = 'sm' }: { text: string; size?: 'sm' | 'lg' }) {
  return (
    <span className={`avatar ${size} ${text ? '' : 'guest'}`} aria-hidden="true">
      {text || <IconUser />}
    </span>
  );
}

/** Top-bar account button: initials when signed in, a guest icon otherwise. */
export function AccountButton() {
  const { t } = useI18n();
  const account = useAccount();
  const name = useDisplayName(account);
  const navigate = useNavigate();
  const user = account.user;
  const text = user ? initials(name, user.email) : '';
  const attention = user && (account.sync === 'offline' || account.sync === 'error');

  return (
    <button
      type="button"
      className={`account-btn ${user ? 'signed-in' : ''}`}
      aria-label={user ? t('account.signedIn', { name: name || user.email }) : t('account.guest')}
      title={user ? name || user.email : t('account.label')}
      onClick={() => (user || !account.configured ? navigate('/profile', { viewTransition: true }) : authDialog.open('signin'))}
    >
      <Avatar text={text} />
      {attention && <span className="account-dot" aria-hidden="true" />}
    </button>
  );
}

/** The sign-in dialog, mounted once in the layout. Closes itself once the learner is signed in. */
export function AuthDialog() {
  const { t } = useI18n();
  const mode = useAuthDialog();
  const account = useAccount();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (mode && !d.open) {
      opener.current = document.activeElement;
      d.showModal?.();
    } else if (!mode && d.open) d.close();
  }, [mode]);

  useEffect(() => {
    if (mode && account.user && !account.recovery) authDialog.close();
  }, [mode, account.user, account.recovery]);

  return (
    <dialog
      ref={ref}
      className="sheet auth-sheet"
      aria-label={t('account.label')}
      onClose={() => {
        authDialog.close();
        (opener.current as HTMLElement | null)?.focus?.();
      }}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      {mode && (
        <div className="sheet-body">
          <button type="button" className="icon-btn sheet-close" onClick={() => ref.current?.close()} aria-label={t('auth.close')}>
            <IconX />
          </button>
          <AuthPanel key={mode} initialMode={mode} onDone={() => ref.current?.close()} onGuest={() => ref.current?.close()} />
        </div>
      )}
    </dialog>
  );
}
