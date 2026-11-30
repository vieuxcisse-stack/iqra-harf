import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { authDialog } from '../lib/authDialog';
import { useAccount } from '../lib/sync';

/** The account card on the Progress page: a way in for guests, a status line once signed in. */
export function SyncCard() {
  const { t } = useI18n();
  const account = useAccount();

  if (!account.configured) return <p className="muted">{t('progress.sync.soon')}</p>;

  if (!account.user)
    return (
      <>
        <p className="muted">{t('progress.account.guest')}</p>
        <button type="button" className="btn" onClick={() => authDialog.open('signin')}>{t('progress.account.signin')}</button>
      </>
    );

  return (
    <p>
      {t('progress.account.synced', { email: account.user.email })} <Link to="/profile">{t('progress.account.manage')}</Link>
    </p>
  );
}
