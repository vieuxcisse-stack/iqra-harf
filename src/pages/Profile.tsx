import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { Avatar, useDisplayName } from '../components/Account';
import { ago } from '../components/MiniPlayer';
import { Ring } from '../components/Ring';
import { IconCheck, IconCloud } from '../components/Icons';
import { authDialog } from '../lib/authDialog';
import { localDay } from '../lib/progress';
import { deleteCloudCopy, signOut, syncNow, useAccount, type AccountState } from '../lib/sync';
import { GOAL_CHOICES, goalsStore, initials, NAME_MAX, profileStore, useGoals } from '../lib/userdata';
import { useTitle } from '../lib/useTitle';

function SyncStatus({ account }: { account: AccountState }) {
  const { t, lang } = useI18n();
  // Re-render every half minute so "2 minutes ago" stays true.
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, []);
  const s = account.sync;
  const text =
    s === 'synced' && account.lastSync
      ? t('profile.sync.synced', { when: ago(Date.parse(account.lastSync), lang, t('player.justNow')) })
      : s === 'syncing'
        ? t('profile.sync.syncing')
        : s === 'offline'
          ? t('profile.sync.offline')
          : s === 'error'
            ? t('profile.sync.error')
            : t('profile.sync.idle');
  return (
    <p className={`sync-status ${s}`} role="status">
      <span className="sync-icon" aria-hidden="true">{s === 'synced' ? <IconCheck /> : <IconCloud />}</span>
      <span>{text}</span>
    </p>
  );
}

function DailyGoal() {
  const { t } = useI18n();
  const goals = useGoals();
  const today = goals.log[localDay(new Date())] ?? 0;
  const goal = goals.daily;
  return (
    <section className="card profile-section" aria-labelledby="goal-title">
      <h2 id="goal-title">{t('profile.goal.title')}</h2>
      <p className="muted">{t('profile.goal.intro')}</p>
      <div className="chips" role="group" aria-label={t('profile.goal.label')}>
        {GOAL_CHOICES.map((n) => (
          <button key={n} type="button" className="chip" aria-pressed={goal === n} onClick={() => goalsStore.setDaily(n)}>
            {n === 0 ? t('profile.goal.off') : n}
          </button>
        ))}
      </div>
      <div className="goal-today">
        {goal > 0 && <Ring value={today} max={goal} size={52} stroke={5} title={t('profile.goal.ring', { n: today, goal })} />}
        <div>
          <strong className="tabular">{goal > 0 ? t('profile.goal.today', { n: today, goal }) : t('profile.goal.todayNone', { n: today })}</strong>
          {goal > 0 && today >= goal && <p className="goal-reached">{t('profile.goal.reached')}</p>}
        </div>
      </div>
    </section>
  );
}

function NameForm({ current }: { current: string }) {
  const { t } = useI18n();
  const [name, setName] = useState(current);
  const [saved, setSaved] = useState(false);
  useEffect(() => setName(current), [current]);
  const clean = name.trim().slice(0, NAME_MAX);
  return (
    <form
      className="name-form"
      onSubmit={(e) => {
        e.preventDefault();
        profileStore.setName(clean);
        setSaved(true);
      }}
    >
      <div className="field">
        <label htmlFor="profile-name">{t('profile.name')}</label>
        <div className="field-row">
          <input
            id="profile-name"
            type="text"
            autoComplete="nickname"
            maxLength={NAME_MAX}
            aria-describedby="profile-name-hint"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSaved(false);
            }}
          />
          <button className="btn secondary" type="submit" disabled={clean === current}>{t('profile.save')}</button>
        </div>
        <small id="profile-name-hint">{t('profile.nameHint')}</small>
      </div>
      {saved && <p role="status" className="saved-note">{t('profile.saved')}</p>}
    </form>
  );
}

export function ProfilePage() {
  const { t } = useI18n();
  useTitle(t('profile.title'));
  const account = useAccount();
  const name = useDisplayName(account);
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const user = account.user;

  if (!user) {
    return (
      <div className="container narrow profile">
        <header className="profile-head">
          <Avatar text="" size="lg" />
          <div>
            <h1>{t('profile.guest')}</h1>
            <p className="muted">{t('profile.guestBody')}</p>
          </div>
        </header>
        {account.configured ? (
          <section className="card profile-section">
            <p>{t('auth.lead')}</p>
            <div className="btn-row">
              <button type="button" className="btn" onClick={() => authDialog.open('signin')}>{t('auth.toSignin')}</button>
              <button type="button" className="btn secondary" onClick={() => authDialog.open('signup')}>{t('auth.toSignup')}</button>
            </div>
          </section>
        ) : (
          <section className="card profile-section">
            <h2>{t('auth.off.title')}</h2>
            <p className="muted">{t('auth.off.body')}</p>
          </section>
        )}
        <DailyGoal />
      </div>
    );
  }

  return (
    <div className="container narrow profile">
      <header className="profile-head">
        <Avatar text={initials(name, user.email)} size="lg" />
        <div className="profile-id">
          <h1>{name || user.email.split('@')[0]}</h1>
          <p className="email">{user.email}</p>
          <p className="muted small">{user.provider === 'google' ? t('profile.via.google') : t('profile.via.email')}</p>
        </div>
      </header>

      <section className="card profile-section" aria-labelledby="sync-title">
        <h2 id="sync-title">{t('profile.sync.title')}</h2>
        <SyncStatus account={account} />
        <p className="muted small">{t('profile.sync.what')}</p>
        <button type="button" className="btn secondary" onClick={() => void syncNow()} disabled={account.sync === 'syncing'}>
          {t('profile.sync.now')}
        </button>
      </section>

      <DailyGoal />

      <section className="card profile-section" aria-labelledby="account-title">
        <h2 id="account-title">{t('profile.account')}</h2>
        <NameForm current={name} />
        <div className="btn-row account-actions">
          <button
            type="button"
            className="btn secondary"
            onClick={async () => {
              await signOut();
              navigate('/', { viewTransition: true });
            }}
          >
            {t('profile.signOut')}
          </button>
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              if (!confirmDelete) return setConfirmDelete(true);
              setConfirmDelete(false);
              void deleteCloudCopy();
            }}
            onBlur={() => setConfirmDelete(false)}
          >
            {confirmDelete ? t('profile.deleteConfirm') : t('profile.delete')}
          </button>
        </div>
        <p className="muted small">{t('profile.signOutNote')}</p>
      </section>
    </div>
  );
}
