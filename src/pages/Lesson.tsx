import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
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
import { LessonSteps, useLessonParts } from '../components/LessonSteps';
import type { Lesson } from '../types';

export function LessonPage() {
  const { id = '' } = useParams();
  const { t, l } = useI18n();
  const found = findLesson(id);
  const { hash } = useLocation();
  const progress = useProgress();
  const [quizOpen, setQuizOpen] = useState(false);
  const quizRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQuizOpen(false), [id]);
  useEffect(() => {
    if (quizOpen) quizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [quizOpen]);

  useTitle(found ? l(found.lesson.title) : t('lesson.notFound'));

  // "Resume at part 3" links land on /lecons/:id#part-3.
  useEffect(() => {
    if (!hash.startsWith('#part-')) return;
    const id = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(id);
  }, [id, hash]);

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
      <Parts lesson={lesson} />
      {lesson.blocks.map((b, i) => (
        <div className="lesson-part" id={`part-${i + 1}`} tabIndex={-1} key={i}>
          <BlockView block={b} />
        </div>
      ))}
      <section className="block lesson-part" id={`part-${lesson.blocks.length + 1}`} tabIndex={-1} ref={quizRef} aria-labelledby="quiz-title">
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

function Parts({ lesson }: { lesson: Lesson }) {
  const parts = useLessonParts(lesson);
  return <LessonSteps lessonId={lesson.id} parts={parts} />;
}
