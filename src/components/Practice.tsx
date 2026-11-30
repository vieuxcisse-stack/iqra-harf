import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useStreak, type WeekDay } from '../lib/streak';
import { deckStore, useDeck, useQueue } from '../lib/deck';
import { announce } from './Study';
import type { CSSProperties } from 'react';
import { IconArrowR, IconCheck, IconPlus, IconRepeat, IconSprout } from './Icons';
import type { StringKey } from '../i18n/strings';

/* ------------------------------------------------------------------ streak */

/** Seven small days, Monday first, with the state of each one in words for screen readers. */
export function WeekStrip({ week, labels = true }: { week: WeekDay[]; labels?: boolean }) {
  const { t, lang } = useI18n();
  const name = (day: string, style: 'narrow' | 'long') => {
    const [y, m, d] = day.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: style });
  };
  const list = week.map((w) => `${name(w.day, 'long')} ${t(`streak.state.${w.state}` as StringKey)}`).join(', ');
  return (
    <ol className={`week-strip ${labels ? '' : 'compact'}`} role="img" aria-label={t('streak.weekLabel', { list })}>
      {week.map((w) => (
        <li key={w.day} data-state={w.state}>
          {labels && (
            <span className="wd" aria-hidden="true">
              {name(w.day, 'narrow')}
            </span>
          )}
          <span className="dot" aria-hidden="true">
            {w.state === 'done' && <IconCheck />}
          </span>
        </li>
      ))}
    </ol>
  );
}

function streakMessage(s: ReturnType<typeof useStreak>): StringKey {
  if (s.welcomeBack) return 'streak.msg.back';
  if (s.studiedToday) return 'streak.msg.done';
  if (s.current === 0) return 'streak.msg.none';
  if (s.restYesterday) return 'streak.msg.rest';
  return 'streak.msg.open';
}

/** The streak: a short card on Home that links to Progress, and the full panel on Progress. */
export function StreakCard({ full = false }: { full?: boolean }) {
  const { t } = useI18n();
  const s = useStreak();
  const body = (
    <>
      <div className="streak-top">
        <span className={`streak-badge ${s.studiedToday ? 'lit' : ''}`} aria-hidden="true">
          <IconSprout />
        </span>
        <div className="streak-count">
          <span className="num tabular">{s.current}</span>
          <span className="label">{t('streak.label', { n: s.current })}</span>
        </div>
        {full && s.best > 0 && <span className="streak-best tabular">{t('streak.best', { n: s.best })}</span>}
      </div>
      <WeekStrip week={s.week} labels={full} />
      <p className="streak-msg">{t(streakMessage(s))}</p>
      {full && (
        <p className="muted small streak-rule">
          {t('streak.rule')} {t('streak.counts')}
        </p>
      )}
    </>
  );
  if (full)
    return (
      <section className="card streak-card full" id="streak" aria-labelledby="streak-title">
        <h2 id="streak-title">{t('streak.title')}</h2>
        {body}
      </section>
    );
  return (
    <Link className="card streak-card" to="/progres#streak" aria-label={`${t('streak.title')}: ${t('streak.short', { n: s.current })}`}>
      {body}
    </Link>
  );
}

/* ------------------------------------------------------------------ review */

export const reviewMinutes = (n: number) => Math.max(1, Math.ceil((n * 12) / 60));

/** "Today's review: 7 questions, about 2 min". Shown on Home, Lessons and Progress when something is waiting. */
export function ReviewCta({ style }: { style?: CSSProperties }) {
  const { t } = useI18n();
  const q = useQueue();
  const n = q.entries.length;
  if (!n) return null;
  return (
    <Link className="card review-cta" to="/revision" style={style}>
      <span className="review-cta-icon" aria-hidden="true">
        <IconRepeat />
      </span>
      <span className="review-cta-text">
        <strong>{t('deck.today')}</strong>
        <span className="muted tabular">{t('deck.count', { n, m: reviewMinutes(n) })}</span>
      </span>
      <IconArrowR />
    </Link>
  );
}

/** The key on each tajwīd card that puts it into (or takes it out of) the daily review. */
export function DeckToggle({ slug, title }: { slug: string; title: string }) {
  const { t } = useI18n();
  useDeck();
  const on = deckStore.has(slug);
  return (
    <button
      type="button"
      className="chip deck-toggle"
      aria-pressed={on}
      aria-label={t('deck.card.label', { action: t('deck.card.add'), title })}
      onClick={() => {
        deckStore.toggleCard(slug, !on);
        announce(t(on ? 'deck.card.off' : 'deck.card.on'));
      }}
    >
      {on ? <IconCheck /> : <IconPlus />} {on ? t('deck.card.in') : t('deck.card.add')}
    </button>
  );
}
