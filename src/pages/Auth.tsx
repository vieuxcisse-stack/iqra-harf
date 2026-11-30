import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { AuthPanel } from '../components/AuthPanel';
import { takeReturn, useAccount } from '../lib/sync';
import type { AuthMode } from '../lib/authDialog';
import { useTitle } from '../lib/useTitle';

const MODES: AuthMode[] = ['signin', 'signup', 'reset', 'link'];

/**
 * /auth: the sign-in panel as a page. It is also where Google and the email links come back to;
 * once the session is in, the learner goes back to where they were (or to their profile).
 */
export function AuthPage() {
  const { t } = useI18n();
  useTitle(t('auth.page'));
  const account = useAccount();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const asked = params.get('mode') as AuthMode | null;
  const mode = asked && MODES.includes(asked) ? asked : 'signin';

  useEffect(() => {
    if (account.user && !account.recovery) navigate(takeReturn(), { replace: true });
  }, [account.user, account.recovery, navigate]);

  const leave = () => (window.history.length > 1 ? navigate(-1) : navigate('/'));

  return (
    <div className="container auth-page">
      <div className="card auth-card">
        {account.user && !account.recovery ? (
          <p role="status">
            {t('auth.signedIn')} <Link to="/profile">{t('progress.account.manage')}</Link>
          </p>
        ) : (
          <AuthPanel
            key={mode}
            headingLevel={1}
            initialMode={mode}
            onDone={() => navigate(account.recovery ? '/profile' : takeReturn(), { replace: true })}
            onGuest={leave}
          />
        )}
      </div>
    </div>
  );
}
