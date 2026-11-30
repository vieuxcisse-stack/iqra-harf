import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { LESSONS, UNITS } from '../content/curriculum';
import { useProgress } from '../lib/progress';
import { dueKeys, useReview } from '../lib/review';
import { IconCheck } from '../components/Icons';

export function Learn() {
  const { t, l } = useI18n();
  const progress = useProgress();
  const nextId = LESSONS.find((x) => !progress.lessons[x.id]?.completed)?.id;
  const done = LESSONS.filter((x) => progress.lessons[x.id]?.completed).length;
  const due = dueKeys(useReview()).length;

  return (
    <div className="container">
      <h1>{t('learn.title')}</h1>
      <p className="muted">{t('learn.intro')}</p>
      <div className="progressbar" role="progressbar" aria-valuemin={0} aria-valuemax={LESSONS.length} aria-valuenow={done} aria-label={t('progress.lessons', { done, total: LESSONS.length })}>
        <span style={{ width: `${(done / LESSONS.length) * 100}%` }} />
      </div>
      <p className="muted" style={{ fontSize: '0.9rem', marginTop: 6 }}>{t('progress.lessons', { done, total: LESSONS.length })}</p>
      {due > 0 && (
        <Link className="card review-cta" to="/revision">
          <strong>{t('review.due', { n: String(due) })}</strong>
          <span className="muted">{t('review.start')} →</span>
        </Link>
      )}
      {UNITS.map((u, ui) => (
        <section className="unit" key={u.id} aria-labelledby={`unit-${u.id}`}>
          <div className="unit-head">
            <p className="eyebrow">{t('learn.unit', { n: ui + 1 })}</p>
            <h2 id={`unit-${u.id}`}>{l(u.title)}</h2>
            <p className="muted" style={{ margin: 0 }}>{l(u.summary)}</p>
          </div>
          <ol className="lesson-list">
            {u.lessons.map((lesson) => {
              const p = progress.lessons[lesson.id];
              const isNext = lesson.id === nextId;
              return (
                <li key={lesson.id}>
                  <Link to={`/lecons/${lesson.id}`} className={`lesson-tile ${p?.completed ? 'done' : ''} ${isNext ? 'next' : ''}`}>
                    <span className="emblem" lang="ar" aria-hidden="true">{p?.completed ? <IconCheck /> : lesson.emblem}</span>
                    <span>
                      <span className="title">{l(lesson.title)}</span>
                      <span className="meta">
                        <span>{t('learn.minutes', { n: lesson.minutes })}</span>
                        {p?.completed && <span className="badge good">{t('learn.done')}</span>}
                        {p && <span>{t('learn.best', { score: p.best })}</span>}
                        {isNext && <span className="badge accent">{t('learn.next')}</span>}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
