import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { LESSONS, UNITS } from '../content/curriculum';
import { useProgress } from '../lib/progress';
import { ReviewCta } from '../components/Practice';
import { PartsBar } from '../components/LessonSteps';
import { useSteps } from '../lib/steps';
import { IconCheck } from '../components/Icons';
import { Ring } from '../components/Ring';

export function Learn() {
  const { t, l } = useI18n();
  const progress = useProgress();
  const { hash } = useLocation();
  const nextId = LESSONS.find((x) => !progress.lessons[x.id]?.completed)?.id;
  const done = LESSONS.filter((x) => progress.lessons[x.id]?.completed).length;
  const steps = useSteps();

  // Links from the home page land on a stage.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, [hash]);

  return (
    <div className="container narrow">
      <div className="course-head">
        <Ring value={done} max={LESSONS.length} size={56} stroke={6} label={done} title={t('learn.courseProgress', { done, total: LESSONS.length })} />
        <div>
          <h1>{t('learn.title')}</h1>
          <p className="muted" style={{ margin: 0 }}>{t('learn.courseProgress', { done, total: LESSONS.length })}</p>
        </div>
      </div>
      <p className="muted" style={{ marginTop: 12 }}>{t('learn.intro')}</p>
      <ReviewCta />
      {UNITS.map((u, ui) => {
        const unitDone = u.lessons.filter((x) => progress.lessons[x.id]?.completed).length;
        return (
          <section className="unit" key={u.id} id={`unit-${u.id}`} aria-labelledby={`unit-title-${u.id}`}>
            <div className="unit-head">
              <Ring value={unitDone} max={u.lessons.length} size={44} stroke={4} label={`${unitDone}/${u.lessons.length}`} title={t('learn.unitProgress', { done: unitDone, total: u.lessons.length })} />
              <div>
                <h2 id={`unit-title-${u.id}`}>
                  <span className="n" aria-hidden="true">{ui + 1}</span>
                  <span className="sr-only">{t('learn.unit', { n: ui + 1 })}, </span>
                  {l(u.title)}
                </h2>
                <p>{l(u.summary)}</p>
              </div>
            </div>
            <ol className="path">
              {u.lessons.map((lesson) => {
                const p = progress.lessons[lesson.id];
                const isNext = lesson.id === nextId;
                const n = LESSONS.indexOf(lesson) + 1;
                const state = p?.completed ? 'done' : isNext ? 'next' : '';
                const read = !p?.completed ? steps.lessons[lesson.id] : undefined;
                return (
                  <li key={lesson.id} className={state}>
                    <Link to={`/lecons/${lesson.id}`} className="path-row" aria-current={isNext ? 'step' : undefined}>
                      <span className="node" aria-hidden="true">{p?.completed ? <IconCheck /> : n}</span>
                      <span>
                        <span className="title">{l(lesson.title)}</span>
                        <span className="meta">
                          <span>{t('learn.minutes', { n: lesson.minutes })}</span>
                          {p?.completed && <span className="badge good">{t('learn.done')}</span>}
                          {p && <span>{t('learn.best', { score: p.best })}</span>}
                          {isNext && <span className="badge accent">{t('learn.next')}</span>}
                        </span>
                        {read && (
                          <span className="row-parts">
                            <PartsBar seen={read.seen} of={read.of} label={t('steps.read', { n: read.seen, total: read.of })} />
                            <span className="tabular" aria-hidden="true">{read.seen}/{read.of}</span>
                          </span>
                        )}
                      </span>
                      <span className="emblem" lang="ar" aria-hidden="true">{lesson.emblem}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
