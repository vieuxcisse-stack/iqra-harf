import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { LESSONS } from '../content/curriculum';
import { parseProgress, progressStore, streak, useProgress } from '../lib/progress';
import { useTitle } from '../lib/useTitle';
import { SyncCard } from '../components/SyncCard';
import { dueKeys, reviewStore, useReview } from '../lib/review';

export function ProgressPage() {
  const { t, l } = useI18n();
  useTitle(t('progress.title'));
  const progress = useProgress();
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const done = LESSONS.filter((x) => progress.lessons[x.id]?.completed);
  const due = dueKeys(useReview()).length;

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
          <div className="num">{done.length} / {LESSONS.length}</div>
          <div className="muted">{t('progress.lessons', { done: done.length, total: LESSONS.length })}</div>
          <div className="progressbar" style={{ marginTop: 10 }} aria-hidden="true">
            <span style={{ width: `${(done.length / LESSONS.length) * 100}%` }} />
          </div>
        </div>
        <div className="card stat">
          <div className="num">{streak(progress.days)}</div>
          <div className="muted">{t('progress.streak', { n: streak(progress.days) })}</div>
        </div>
      </div>
      {due > 0 && (
        <Link className="card review-cta" to="/revision">
          <strong>{t('review.due', { n: String(due) })}</strong>
          <span className="muted">{t('review.start')} →</span>
        </Link>
      )}
      {Object.keys(progress.lessons).length === 0 ? (
        <p>
          {t('progress.empty')} <Link to={`/lecons/${LESSONS[0].id}`}>{l(LESSONS[0].title)} →</Link>
        </p>
      ) : (
        <ul>
          {LESSONS.filter((x) => progress.lessons[x.id]).map((x) => (
            <li key={x.id}>
              <Link to={`/lecons/${x.id}`}>{l(x.title)}</Link> · <span className="muted">{t('learn.best', { score: progress.lessons[x.id].best })}</span>
            </li>
          ))}
        </ul>
      )}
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
