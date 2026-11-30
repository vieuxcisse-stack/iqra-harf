import { useState } from 'react';
import { useI18n } from '../i18n';
import { deleteCloudCopy, sendMagicLink, signOut, syncNow, useSync } from '../lib/sync';

export function SyncCard() {
  const { t } = useI18n();
  const s = useSync();
  const [email, setEmail] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (s.status === 'off') return <p className="muted">{t('progress.sync.soon')}</p>;

  const signedIn = s.status === 'syncing' || s.status === 'synced' || (s.status === 'error' && s.email);

  if (!signedIn) {
    return (
      <>
        <p className="muted">{t('sync.intro')}</p>
        <form
          className="btn-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) void sendMagicLink(email.trim());
          }}
        >
          <input
            className="search"
            style={{ flex: '1 1 220px', width: 'auto' }}
            type="email"
            required
            autoComplete="email"
            placeholder={t('sync.email')}
            aria-label={t('sync.email')}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="btn" type="submit">{t('sync.send')}</button>
        </form>
        {s.status === 'link-sent' && <p role="status" style={{ marginTop: 12 }}>{t('sync.sent', { email: s.email })}</p>}
        {s.status === 'error' && <p role="alert" style={{ marginTop: 12 }}>{t('sync.error', { message: s.message })}</p>}
        <p className="muted" style={{ fontSize: '0.85rem', marginTop: 12 }}>{t('sync.privacy')}</p>
      </>
    );
  }

  return (
    <>
      <p role="status">
        {s.status === 'syncing' && t('sync.syncing')}
        {s.status === 'synced' && t('sync.synced', { email: s.email })}
        {s.status === 'error' && t('sync.error', { message: s.message })}
      </p>
      <div className="btn-row">
        <button className="btn secondary" onClick={() => void syncNow()} disabled={s.status === 'syncing'}>{t('sync.now')}</button>
        <button className="btn secondary" onClick={() => void signOut()}>{t('sync.signOut')}</button>
        <button
          className="btn danger"
          onClick={() => {
            if (!confirmDelete) return setConfirmDelete(true);
            setConfirmDelete(false);
            void deleteCloudCopy();
          }}
          onBlur={() => setConfirmDelete(false)}
        >
          {confirmDelete ? t('sync.deleteConfirm') : t('sync.delete')}
        </button>
      </div>
    </>
  );
}
