import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { localDay } from '../lib/progress';
import { GOAL_MAX, GOAL_PRESETS, goalsStore, useGoals } from '../lib/userdata';
import { canShareNatively, copyText, reminderStore, shareSite, SITE_URL, useReminder, whatsappUrl, type ShareResult } from '../lib/study';
import { askNotify, iosNeedsInstall, notifySupport, useReminderDue, type NotifySupport } from '../lib/reminder';
import { IconArrowR, IconBell, IconChat, IconCheck, IconLink, IconShare, Logo } from './Icons';
import { Ring } from './Ring';

/** Today's count against the target. */
export function useToday() {
  const goals = useGoals();
  const today = goals.log[localDay(new Date())] ?? 0;
  return { goal: goals.daily, today, left: Math.max(0, goals.daily - today), reached: goals.daily > 0 && today >= goals.daily };
}

/* ------------------------------------------------------------------ daily target */

/**
 * The daily reading target: preset pills (Off, 5, 10, 20), a custom number, and a ring that
 * fills as verses are read on screen or heard. Includes the reminder unless `reminder` is false.
 */
export function DailyTarget({ reminder = true, id = 'target' }: { reminder?: boolean; id?: string }) {
  const { t } = useI18n();
  const { goal, today, left, reached } = useToday();
  const custom = goal > 0 && !GOAL_PRESETS.includes(goal);
  const [typing, setTyping] = useState(custom);
  const [value, setValue] = useState(custom ? String(goal) : '');
  const inputId = useId();
  useEffect(() => {
    if (custom) {
      setTyping(true);
      setValue(String(goal));
    }
  }, [goal, custom]);

  const n = Math.round(Number(value));
  const valid = Number.isFinite(n) && n >= 1 && n <= GOAL_MAX;

  return (
    <section className="card target-card" id={id} aria-labelledby={`${id}-title`}>
      <div className="target-top">
        <div className="target-text">
          <h2 id={`${id}-title`}>{t('target.title')}</h2>
          <p className="muted">{t('target.intro')}</p>
        </div>
        {goal > 0 && (
          <Ring
            value={today}
            max={goal}
            size={88}
            stroke={8}
            title={t('target.progress', { n: today, goal })}
            label={
              <span className="target-ring-label tabular">
                <strong>{today}</strong>
                <small>/{goal}</small>
              </span>
            }
          />
        )}
      </div>
      <div className="chips target-chips" role="group" aria-label={t('profile.goal.label')}>
        <button type="button" className="chip" aria-pressed={goal === 0} onClick={() => (setTyping(false), goalsStore.setDaily(0))}>
          {t('profile.goal.off')}
        </button>
        {GOAL_PRESETS.map((p) => (
          <button key={p} type="button" className="chip tabular" aria-pressed={goal === p} onClick={() => (setTyping(false), goalsStore.setDaily(p))}>
            {p}
          </button>
        ))}
        <button type="button" className="chip" aria-pressed={custom || typing} aria-expanded={typing} aria-controls={inputId + '-row'} onClick={() => setTyping(true)}>
          {custom ? `${t('target.custom')} · ${goal}` : t('target.custom')}
        </button>
      </div>
      {typing && (
        <form
          className="field target-custom"
          id={inputId + '-row'}
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) goalsStore.setDaily(n);
          }}
        >
          <label htmlFor={inputId}>{t('target.customLabel')}</label>
          <div className="field-row">
            <input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={1}
              max={GOAL_MAX}
              step={1}
              value={value}
              aria-describedby={inputId + '-hint'}
              aria-invalid={value !== '' && !valid}
              onChange={(e) => setValue(e.target.value)}
            />
            <button type="submit" className="btn secondary" disabled={!valid || n === goal}>
              {t('target.set')}
            </button>
          </div>
          <small id={inputId + '-hint'}>{t('target.customHint')}</small>
        </form>
      )}
      <div className="target-status" aria-live="polite">
        {goal === 0 ? (
          <p className="tabular">{t('target.none', { n: today })}</p>
        ) : reached ? (
          <p className="goal-reached">
            <IconCheck /> {t('target.reached')}
          </p>
        ) : (
          <p className="tabular">
            {t('target.progress', { n: today, goal })}. {t('target.left', { n: left })}
          </p>
        )}
        {goal > 0 && !reached && (
          <Link className="btn ghost" to="/lire">
            {t('target.read')} <IconArrowR />
          </Link>
        )}
      </div>
      {reminder && <ReminderSettings />}
    </section>
  );
}

/** Small ring with "3 of 10 today", for the reader header and the home page. */
export function DailyMini({ link = true }: { link?: boolean }) {
  const { t } = useI18n();
  const { goal, today, reached } = useToday();
  if (goal <= 0) return null;
  const body = (
    <>
      <Ring value={today} max={goal} size={26} stroke={3.5} title={t('target.progress', { n: today, goal })} />
      <span className="tabular" aria-hidden="true">
        {t('target.mini', { n: today, goal })}
      </span>
      {reached && <IconCheck />}
    </>
  );
  return link ? (
    <Link className={`daily-mini ${reached ? 'reached' : ''}`} to="/progres#target">
      {body}
    </Link>
  ) : (
    <span className={`daily-mini ${reached ? 'reached' : ''}`}>{body}</span>
  );
}

/* ------------------------------------------------------------------ reminder */

function ReminderSettings() {
  const { t } = useI18n();
  const r = useReminder();
  const [perm, setPerm] = useState<NotifySupport>(notifySupport);
  const timeId = useId();
  const ios = iosNeedsInstall();

  return (
    <div className="reminder" aria-labelledby={timeId + '-title'}>
      <h3 id={timeId + '-title'}>
        <IconBell /> {t('reminder.title')}
      </h3>
      <label className="toggle setting-row" data-on={r.on}>
        <span className="setting-text">
          <span>{t('reminder.label')}</span>
          <small>{t('reminder.how')}</small>
        </span>
        <span className="switch-ctl">
          <input type="checkbox" role="switch" checked={r.on} onChange={(e) => reminderStore.update({ on: e.target.checked })} />
          <span className="switch-word" aria-hidden="true">
            {r.on ? t('read.on') : t('read.off')}
          </span>
        </span>
      </label>
      {r.on && (
        <div className="reminder-more">
          <div className="field reminder-time">
            <label htmlFor={timeId}>{t('reminder.time')}</label>
            <input id={timeId} type="time" value={r.time} step={300} onChange={(e) => e.target.value && reminderStore.update({ time: e.target.value, dismissed: '', notified: '' })} />
          </div>
          <div className="reminder-notify">
            {perm === 'granted' ? (
              <p className="note-ok">
                <IconCheck /> {t('reminder.notifyOn')}
              </p>
            ) : perm === 'denied' ? (
              <p className="muted small">{t('reminder.notifyDenied')}</p>
            ) : ios ? (
              <p className="muted small">{t('reminder.ios')}</p>
            ) : perm === 'unsupported' ? (
              <p className="muted small">{t('reminder.notifyNone')}</p>
            ) : (
              <button type="button" className="btn secondary" onClick={async () => setPerm(await askNotify())}>
                <IconBell /> {t('reminder.notifyAsk')}
              </button>
            )}
          </div>
          <p className="muted small">
            {t('reminder.limits')} {t('reminder.device')}
          </p>
        </div>
      )}
    </div>
  );
}

/** The in-app reminder: a quiet banner at the top of the page once the reminder time has passed. */
export function ReminderBanner() {
  const { t } = useI18n();
  const due = useReminderDue();
  const { goal, today } = useToday();
  if (!due) return null;
  return (
    <div className="container">
      <aside className="reminder-banner" aria-label={t('reminder.title')}>
        <span className="reminder-icon" aria-hidden="true">
          <IconBell />
        </span>
        <p>{goal > 0 ? t('reminder.banner', { n: today, goal }) : t('reminder.bannerNoGoal')}</p>
        <div className="reminder-actions">
          <Link className="btn" to="/lire" onClick={() => reminderStore.update({ dismissed: localDay(new Date()) })}>
            {t('reminder.bannerGo')}
          </Link>
          <button type="button" className="btn ghost" onClick={() => reminderStore.update({ dismissed: localDay(new Date()) })}>
            {t('reminder.bannerLater')}
          </button>
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ share */

/**
 * The "Share Iqra Harf" card: the system share sheet where there is one, WhatsApp, and Copy link,
 * all always on screen, with the address in a field that can be selected by hand. Nothing here
 * hides after a share: on phones the share sheet can fail to reopen after coming back from an app
 * (Android reports the first share as still open), so every other way stays one tap away.
 */
export function ShareCard() {
  const { t } = useI18n();
  const [result, setResult] = useState<ShareResult | null>(null);
  const [native] = useState(canShareNatively);
  const field = useId();

  useEffect(() => {
    if (!result || result === 'failed') return;
    const id = setTimeout(() => setResult(null), 4000);
    return () => clearTimeout(id);
  }, [result]);

  const copy = async () => setResult((await copyText(SITE_URL)) ? 'copied' : 'failed');
  const share = async () => {
    const r = await shareSite({ title: t('app.name'), text: t('share.text') });
    setResult(r === 'cancelled' ? null : r);
  };

  return (
    <section className="share-card" aria-labelledby="share-title">
      <span className="share-mark" aria-hidden="true">
        <Logo />
      </span>
      <div className="share-text">
        <h2 id="share-title">{t('share.title')}</h2>
        <p>{t('share.body')}</p>
        <label className="sr-only" htmlFor={field}>
          {t('share.linkLabel')}
        </label>
        <input
          id={field}
          className="share-url"
          type="text"
          readOnly
          value={SITE_URL}
          translate="no"
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      </div>
      <div className="share-actions">
        {native && (
          <button type="button" className="btn share-main" onClick={() => void share()}>
            <IconShare /> {t('share.button')}
          </button>
        )}
        <a className={`btn ${native ? 'share-alt' : 'share-main'}`} href={whatsappUrl(t('share.text'))} target="_blank" rel="noopener noreferrer">
          <IconChat /> WhatsApp
        </a>
        <button type="button" className="btn share-alt" onClick={() => void copy()}>
          {result === 'copied' ? <IconCheck /> : <IconLink />} {t('share.copy')}
        </button>
        <p className="share-status" role="status">
          {result === 'copied' ? t('share.copied') : result === 'shared' ? t('share.shared') : result === 'failed' ? t('share.failed') : ''}
        </p>
      </div>
    </section>
  );
}
