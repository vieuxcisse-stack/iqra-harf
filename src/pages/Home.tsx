import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { findLesson, LESSONS, UNITS } from '../content/curriculum';
import { streak, useProgress } from '../lib/progress';
import { dueKeys, useReview } from '../lib/review';
import { IconArrowR } from '../components/Icons';
import { Ring } from '../components/Ring';
import { DailyMini, ShareCard, useToday } from '../components/Engage';

export function Home() {
  const { t, l } = useI18n();
  const progress = useProgress();
  const due = dueKeys(useReview()).length;
  const started = Object.keys(progress.lessons).length > 0;
  const next = LESSONS.find((x) => !progress.lessons[x.id]?.completed) ?? LESSONS[0];
  const done = LESSONS.filter((x) => progress.lessons[x.id]?.completed).length;
  const days = streak(progress.days);
  const target = useToday();

  const facts = [
    ['home.feature.steps.title', 'home.feature.steps.body'],
    ['home.feature.quran.title', 'home.feature.quran.body'],
    ['home.feature.free.title', 'home.feature.free.body'],
    ['home.feature.offline.title', 'home.feature.offline.body'],
  ] as const;

  const course = (
    <section aria-labelledby="course-title">
      <h2 id="course-title">{t('home.course.title')}</h2>
      <ol className="stages">
        {UNITS.map((u, i) => (
          <li key={u.id}>
            <Link to={`/lecons#unit-${u.id}`}>
              <span className="n" aria-hidden="true">{i + 1}</span>
              <strong>{l(u.title)}</strong>
              <span className="count">{t('home.course.count', { n: u.lessons.length })}</span>
              <span className="sum">{l(u.summary)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );

  if (started) {
    const found = findLesson(next.id)!;
    const p = progress.lessons[next.id];
    return (
      <div className="container">
        <h1>{t('home.today.title')}</h1>
        <div className="today">
          <div className="continue">
            <span className="emblem-lg" lang="ar" aria-hidden="true">{next.emblem}</span>
            <div>
              <p className="meta-line">
                <span>{t('home.today.lesson', { n: LESSONS.indexOf(next) + 1, unit: l(found.unit.title) })}</span>
                <span>{t('learn.minutes', { n: next.minutes })}</span>
                {p && <span>{t('learn.best', { score: p.best })}</span>}
              </p>
              <h2>{l(next.title)}</h2>
              <p className="muted" style={{ margin: 0 }}>{l(next.summary)}</p>
              <Link className="btn" to={`/lecons/${next.id}`}>
                {p ? t('home.today.resume') : t('home.today.startNext')}
                <IconArrowR />
              </Link>
            </div>
          </div>
          <div className="today-side">
            <Link className="card streak" to="/progres">
              <Ring value={done} max={LESSONS.length} size={64} stroke={6} title={t('learn.courseProgress', { done, total: LESSONS.length })} />
              <span>
                <strong>{t('learn.courseProgress', { done, total: LESSONS.length })}</strong>
                <br />
                <span className="muted">{days > 0 ? t('home.streak.days', { n: days }) : t('home.streak.none')}</span>
              </span>
            </Link>
            {target.goal > 0 && (
              <Link className="card today-target" to="/progres#target">
                <strong>{t('target.title')}</strong>
                <DailyMini link={false} />
              </Link>
            )}
            {due > 0 && (
              <Link className="card review-cta" to="/revision" style={{ margin: 0 }}>
                <strong>{t('review.due', { n: String(due) })}</strong>
                <span className="muted">{t('review.start')} <IconArrowR /></span>
              </Link>
            )}
          </div>
        </div>
        {course}
        <ShareCard />
      </div>
    );
  }

  return (
    <div className="container">
      <section className="hero">
        <div>
          <h1>{t('home.hero.title')}</h1>
          <p className="lead">{t('home.hero.body')}</p>
          <div className="btn-row">
            <Link className="btn" to={`/lecons/${LESSONS[0].id}`}>
              {t('home.start')}
              <IconArrowR />
            </Link>
            <Link className="btn secondary" to="/lecons">{t('home.browse')}</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          ٱقۡرَأۡ
          <small>{t('home.hero.caption')}</small>
        </div>
      </section>
      {course}
      <dl className="facts">
        {facts.map(([title, body]) => (
          <div key={title}>
            <dt>{t(title)}</dt>
            <dd>{t(body, { lessons: LESSONS.length, units: UNITS.length })}</dd>
          </div>
        ))}
      </dl>
      <ShareCard />
    </div>
  );
}
