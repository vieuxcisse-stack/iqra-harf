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
      <nav className="crumbs" aria-label="breadcrumb">
        <Link to="/lecons">{t('lesson.back')}</Link>
        <span className="muted">/ {l(unit.title)}</span>
      </nav>
      <header className="lesson-head">
        <p className="eyebrow">{t('lesson.of', { n, total: LESSONS.length })} · {t('learn.minutes', { n: lesson.minutes })}</p>
        <h1>{l(lesson.title)}</h1>
        <p className="muted">{l(lesson.summary)}</p>
        {p && (
          <p>
            {p.completed && <span className="badge good">{t('learn.done')}</span>} <span className="muted">{t('learn.best', { score: p.best })}</span>
          </p>
        )}
      </header>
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
