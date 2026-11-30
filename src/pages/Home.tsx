import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { LESSONS, UNITS } from '../content/curriculum';
import { useProgress } from '../lib/progress';
import { IconArrowR } from '../components/Icons';

export function Home() {
  const { t, l } = useI18n();
  const progress = useProgress();
  const started = Object.keys(progress.lessons).length > 0;
  const next = LESSONS.find((x) => !progress.lessons[x.id]?.completed) ?? LESSONS[0];

  const features = [
    ['home.feature.steps.title', 'home.feature.steps.body'],
    ['home.feature.quran.title', 'home.feature.quran.body'],
    ['home.feature.free.title', 'home.feature.free.body'],
    ['home.feature.offline.title', 'home.feature.offline.body'],
  ] as const;

  return (
    <div className="container">
      <section className="hero">
        <div>
          <p className="eyebrow">{t('app.name')}</p>
          <h1>{t('home.hero.title')}</h1>
          <p>{t('home.hero.body')}</p>
          <div className="btn-row">
            <Link className="btn" to={`/lecons/${next.id}`}>
              {started ? t('home.continue', { title: l(next.title) }) : t('home.start')}
              <IconArrowR />
            </Link>
            <Link className="btn secondary" to="/lecons">{t('home.browse')}</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          ٱقۡرَأۡ
          <small>iqraʾ · « Lis » · "Read"</small>
        </div>
      </section>
      <section className="features">
        {features.map(([title, body]) => (
          <div className="card" key={title}>
            <h2>{t(title)}</h2>
            <p>{t(body, { lessons: LESSONS.length, units: UNITS.length })}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
