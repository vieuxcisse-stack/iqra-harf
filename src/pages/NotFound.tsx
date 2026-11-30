import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useTitle } from '../lib/useTitle';

export function NotFound({ message }: { message?: string }) {
  const { t } = useI18n();
  useTitle(t('notFound.title'));
  return (
    <div className="container narrow">
      <h1>{t('notFound.title')}</h1>
      {message && <p>{message}</p>}
      <Link className="btn" to="/">{t('notFound.home')}</Link>
    </div>
  );
}
