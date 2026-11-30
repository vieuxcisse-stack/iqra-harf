import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { LESSONS } from '../content/curriculum';
import { parseProgress, progressStore, streak, useProgress } from '../lib/progress';
import { useTitle } from '../lib/useTitle';
import { SyncCard } from '../components/SyncCard';
import { dueKeys, reviewStore, useReview } from '../lib/review';
import { localDay } from '../lib/progress';
import { Ring } from '../components/Ring';
import { IconArrowR, IconBookmark, IconNote, IconStar } from '../components/Icons';
import { DailyTarget, ShareCard } from '../components/Engage';
import { useBookmarks, useFavourites, useNotes } from '../lib/userdata';
import { liveEntries } from '../lib/study';

const WEEKS = 12;

/** The last 12 full weeks plus this one, Monday first, oldest first. */
function recentDays(days: string[], today = new Date()) {
  const set = new Set(days);
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = new Date(end);
  start.setDate(start.getDate() - ((end.getDay() + 6) % 7) - (WEEKS - 1) * 7);
  const out: { day: string; on: boolean; today: boolean; future: boolean }[] = [];
  for (let d = new Date(start), i = 0; i < WEEKS * 7; i++, d.setDate(d.getDate() + 1)) {
    const key = localDay(d);
    out.push({ day: key, on: set.has(key), today: key === localDay(end), future: d > end });
  }
  return out;
}

function Activity({ days, label }: { days: string[]; label: string }) {
  return (
    <div className="activity-grid" role="img" aria-label={label}>
      {recentDays(days).map((d) => (
        <span key={d.day} className={`${d.on ? 'on' : ''} ${d.today ? 'today' : ''} ${d.future ? 'future' : ''}`} title={d.future ? undefined : d.day} />
      ))}
    </div>
  );
}

export function ProgressPage() {
  const { t, l } = useI18n();
  useTitle(t('progress.title'));
  const progress = useProgress();
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const done = LESSONS.filter((x) => progress.lessons[x.id]?.completed);
  const due = dueKeys(useReview()).length;
  const days = streak(progress.days);
  const tried = LESSONS.filter((x) => progress.lessons[x.id]);
  const average = tried.length ? Math.round(tried.reduce((n, x) => n + progress.lessons[x.id].best, 0) / tried.length) : null;
  const active = recentDays(progress.days).filter((d) => d.on).length;
  const nb = { f: liveEntries(useFavourites()).length, b: liveEntries(useBookmarks()).length, n: liveEntries(useNotes()).length };

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `iqra-harf-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importFile = async (f: File) => {
    try {
      progressStore.replace(parseProgress(JSON.parse(await f.text())));
      setMessage(t('progress.imported'));
    } catch {
      setMessage(t('progress.importError'));
    }
  };

  return (
    <div className="container narrow">
      <h1>{t('progress.title')}</h1>
      <div className="stat-grid">
        <div className="card stat">
          <Ring value={done.length} max={LESSONS.length} size={60} stroke={6} title={t('progress.lessons', { done: done.length, total: LESSONS.length })} />
          <div>
            <div className="num">{done.length}<span className="muted" style={{ fontSize: '1.1rem' }}> / {LESSONS.length}</span></div>
            <div className="label">{t('progress.lessonsShort', { n: done.length })}</div>
          </div>
        </div>
        <div className="card stat">
          <div>
            <div className="num">{days}</div>
            <div className="label">{t('progress.streakShort', { n: days })}</div>
          </div>
        </div>
        {average !== null && (
          <div className="card stat">
            <div>
              <div className="num">{average} %</div>
              <div className="label">{t('progress.average')}</div>
            </div>
          </div>
        )}
      </div>
      {due > 0 && (
        <Link className="card review-cta" to="/revision">
          <strong>{t('review.due', { n: String(due) })}</strong>
          <span className="muted">{t('review.start')} <IconArrowR /></span>
        </Link>
      )}
      <DailyTarget />
      <Link className="card notebook-link" to="/carnet">
        <span className="notebook-icons" aria-hidden="true">
          <IconStar />
          <IconBookmark />
          <IconNote />
        </span>
        <span>
          <strong>{t('notebook.title')}</strong>
          <span className="muted">{t('notebook.summary', nb)}</span>
        </span>
        <IconArrowR />
      </Link>
      <section className="activity" aria-labelledby="activity-title">
        <h2 id="activity-title">{t('progress.activity')}</h2>
        <Activity days={progress.days} label={t('progress.activityLabel', { n: active })} />
      </section>
      {Object.keys(progress.lessons).length === 0 ? (
        <p>
          {t('progress.empty')} <Link to={`/lecons/${LESSONS[0].id}`}>{l(LESSONS[0].title)}</Link>
        </p>
      ) : (
        <section aria-labelledby="scores-title">
          <h2 id="scores-title">{t('progress.scores')}</h2>
          <ul className="lesson-scores">
            {tried.map((x) => (
              <li key={x.id}>
                <Link to={`/lecons/${x.id}`}>{l(x.title)}</Link>
                <span className="score">{t('learn.best', { score: progress.lessons[x.id].best })}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ShareCard />
      <p className="muted">{t('progress.local')}</p>
      <section className="card" style={{ marginTop: 20 }}>
        <h2>{t('progress.sync.title')}</h2>
        <SyncCard />
      </section>
      <section className="card" style={{ marginTop: 16 }}>
        <div className="btn-row">
          <button className="btn secondary" onClick={exportFile}>{t('progress.export')}</button>
          <button className="btn secondary" onClick={() => file.current?.click()}>{t('progress.import')}</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
          <button
            className="btn danger"
            onClick={() => {
              if (!confirmReset) return setConfirmReset(true);
              progressStore.reset();
              reviewStore.reset();
              setConfirmReset(false);
            }}
            onBlur={() => setConfirmReset(false)}
          >
            {confirmReset ? t('progress.resetConfirm') : t('progress.reset')}
          </button>
        </div>
        {message && <p role="status" style={{ marginTop: 12 }}>{message}</p>}
      </section>
    </div>
  );
}
