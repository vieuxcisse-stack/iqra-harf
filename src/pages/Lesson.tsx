import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { findLesson, LESSONS } from '../content/curriculum';
import { BlockView } from '../components/Blocks';
import { Quiz } from '../components/Quiz';
import { IconArrowL, IconArrowR } from '../components/Icons';
import { useProgress } from '../lib/progress';
import { NotFound } from './NotFound';
import { useTitle } from '../lib/useTitle';
import { RichText } from '../components/RichText';
import { RECITERS } from '../content/reciters';

/** Thin bar under the top bar that fills as the learner scrolls through the lesson. */
function ReadProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty('--p', String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return (
    <div className="read-progress" aria-hidden="true">
      <span ref={bar} />
    </div>
  );
}

export function LessonPage() {
  const { id = '' } = useParams();
  const { t, l } = useI18n();
  const found = findLesson(id);
  const progress = useProgress();
  const [quizOpen, setQuizOpen] = useState(false);
  const quizRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQuizOpen(false), [id]);
  useEffect(() => {
    if (quizOpen) quizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [quizOpen]);

  useTitle(found ? l(found.lesson.title) : t('lesson.notFound'));

  if (!found) return <NotFound message={t('lesson.notFound')} />;
  const { lesson, unit, prev, next } = found;
  const n = LESSONS.indexOf(lesson) + 1;
  const p = progress.lessons[lesson.id];

  return (
    <article className="container narrow">
      <ReadProgress />
      <nav className="crumbs" aria-label="breadcrumb">
        <Link to="/lecons">{t('lesson.back')}</Link>
        <span className="muted">/ {l(unit.title)}</span>
      </nav>
      <header className="lesson-head">
        <h1>{l(lesson.title)}</h1>
        <p className="meta-line">
          <span>{t('lesson.of', { n, total: LESSONS.length })}</span>
          <span>{t('learn.minutes', { n: lesson.minutes })}</span>
        </p>
        <p className="muted"><RichText text={l(lesson.summary)} /></p>
        {p && (
          <p>
            {p.completed && <span className="badge good">{t('learn.done')}</span>} <span className="muted">{t('learn.best', { score: p.best })}</span>
          </p>
        )}
      </header>
      {!RECITERS.contracted && lesson.blocks.some((b) => b.kind === 'letters' || b.kind === 'syllables') && (
        <p className="audio-note" role="note">{t('audio.soonNote')}</p>
      )}
      {lesson.blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
      <section className="block" ref={quizRef} aria-labelledby="quiz-title">
        <h2 id="quiz-title">{t('lesson.quiz')}</h2>
        {quizOpen ? (
          <Quiz key={lesson.id} lessonId={lesson.id} spec={lesson.quiz} />
        ) : (
          <button className="btn" onClick={() => setQuizOpen(true)}>{t('lesson.startQuiz')}</button>
        )}
      </section>
      <nav className="pager">
        {prev ? (
          <Link className="btn ghost" to={`/lecons/${prev.id}`}><IconArrowL /> {t('lesson.prev')}</Link>
        ) : <span />}
        {next && (
          <Link className="btn secondary" to={`/lecons/${next.id}`}>{t('lesson.next')} <IconArrowR /></Link>
        )}
      </nav>
    </article>
  );
}
