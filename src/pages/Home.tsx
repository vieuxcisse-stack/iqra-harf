import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { findLesson, LESSONS, UNITS } from '../content/curriculum';
import { useProgress } from '../lib/progress';
import { IconArrowR } from '../components/Icons';
import { Ring } from '../components/Ring';
import { DailyMini, ShareCard, useToday } from '../components/Engage';
import { ReviewCta, StreakCard } from '../components/Practice';
import { useSteps } from '../lib/steps';
import { PartsBar } from '../components/LessonSteps';

export function Home() {
  const { t, l } = useI18n();
  const progress = useProgress();
  const started = Object.keys(progress.lessons).length > 0;
  const next = LESSONS.find((x) => !progress.lessons[x.id]?.completed) ?? LESSONS[0];
  const done = LESSONS.filter((x) => progress.lessons[x.id]?.completed).length;
  const steps = useSteps();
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
    const read = steps.lessons[next.id];
    const resumeAt = read && read.seen < read.of ? read.seen : 0;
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
              {read && (
                <p className="continue-parts">
                  <PartsBar seen={read.seen} of={read.of} label={t('steps.read', { n: read.seen, total: read.of })} />
                  <span className="muted tabular" aria-hidden="true">{t('steps.read', { n: read.seen, total: read.of })}</span>
                </p>
              )}
              <Link className="btn" to={resumeAt ? `/lecons/${next.id}#part-${resumeAt}` : `/lecons/${next.id}`}>
                {resumeAt ? t('steps.resume', { n: resumeAt }) : p ? t('home.today.resume') : t('home.today.startNext')}
                <IconArrowR />
              </Link>
            </div>
          </div>
          <div className="today-side">
            <StreakCard />
            <Link className="card streak" to="/lecons">
              <Ring value={done} max={LESSONS.length} size={56} stroke={6} title={t('learn.courseProgress', { done, total: LESSONS.length })} />
              <strong>{t('learn.courseProgress', { done, total: LESSONS.length })}</strong>
            </Link>
            {target.goal > 0 && (
              <Link className="card today-target" to="/progres#target">
                <strong>{t('target.title')}</strong>
                <DailyMini link={false} />
              </Link>
            )}
            <ReviewCta style={{ margin: 0 }} />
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
          {/* A writing desk at dawn, in three layers that drift apart a little on scroll.
              The image holds no lettering: the Arabic word is live text (see DESIGN.md). */}
          <div className="hero-scene">
            {[0, 1, 2].map((i) => (
              <img
                key={i}
                className={`hero-layer l${i}`}
                src={`/hero/layer-${i}-800.webp`}
                srcSet={`/hero/layer-${i}-800.webp 800w, /hero/layer-${i}-1600.webp 1600w`}
                sizes="(min-width: 820px) 480px, 100vw"
                width={800}
                height={600}
                alt=""
                decoding="async"
                fetchPriority={i === 0 ? 'high' : undefined}
              />
            ))}
          </div>
          <span className="hero-word" lang="ar">ٱقۡرَأۡ</span>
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
