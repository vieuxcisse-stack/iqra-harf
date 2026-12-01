import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { PASS_MARK, progressStore } from '../lib/progress';
import { buildQuiz, isChoice } from '../lib/quiz';
import { itemKey, reviewStore } from '../lib/review';
import type { Choice, L10n, Question, QuizSpec } from '../types';
import { AudioButton } from './AudioButton';
import { IconCheck, IconX } from './Icons';
import { Ring } from './Ring';
import { RichText } from './RichText';

type Props = {
  lessonId: string;
  spec: QuizSpec;
  onDone?: (score: number, right: number, total: number) => void;
  seed?: () => number;
  /** False for review sessions: the score is not a lesson attempt. */
  record?: boolean;
  /** Called once per checked answer (the daily review uses it to move its deck along). */
  onAnswer?: (q: Question, right: boolean) => void;
  /** Fixed questions, used as given instead of being built from `spec`. */
  questions?: Question[];
};

export function Quiz({ lessonId, spec, onDone, seed, record = true, onAnswer, questions: fixed }: Props) {
  const { t, l } = useI18n();
  const [round, setRound] = useState(0);
  const questions = useMemo(() => fixed ?? buildQuiz(spec, seed), [spec, round, seed, fixed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [right, setRight] = useState(0);
  const [finished, setFinished] = useState<number | null>(null);

  const label = (c: Choice | L10n) => (isChoice(c) ? c.text : l(c));
  const root = useRef<HTMLDivElement>(null);
  const keys = useRef<{ pick: (k: number) => void; go: () => void }>({ pick: () => {}, go: () => {} });

  // Number keys pick an answer, Enter checks or moves on. Ignored while typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (!root.current || !document.body.contains(root.current)) return;
      if (/^[1-9]$/.test(e.key)) {
        keys.current.pick(Number(e.key) - 1);
      } else if (e.key === 'Enter' && !(el instanceof HTMLButtonElement) && !(el instanceof HTMLAnchorElement)) {
        e.preventDefault();
        keys.current.go();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (finished !== null) {
    keys.current = { pick: () => {}, go: () => {} };
    const passed = finished >= PASS_MARK;
    return (
      <div className={`quiz result ${passed ? '' : 'failed'}`} aria-live="polite">
        <h2>{t('quiz.finish.title')}</h2>
        <Ring value={finished} max={100} size={132} stroke={10} label={<CountUp to={finished} suffix=" %" />} title={`${finished} %`} />
        <p className="muted">{t('quiz.finish.score', { right, total: questions.length })}</p>
        <p>{passed ? t('quiz.finish.passed') : t('quiz.finish.retry')}</p>
        <div className="btn-row" style={{ justifyContent: 'center' }}>
          <button
            className="btn secondary"
            onClick={() => {
              setRound((r) => r + 1);
              setI(0);
              setPicked(null);
              setChecked(false);
              setRight(0);
              setFinished(null);
            }}
          >
            {t('quiz.retry')}
          </button>
          {!passed && record && (
            <button className="btn ghost" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              {t('quiz.reread')}
            </button>
          )}
        </div>
      </div>
    );
  }

  const q = questions[i];
  const isRight = picked === q.answer;

  const check = () => {
    if (picked === null) return;
    setChecked(true);
    if (isRight) setRight((n) => n + 1);
    // Missed items come back in Review; right answers move reviewed items along.
    const key = itemKey(q, lessonId);
    if (key) reviewStore.answer(key, isRight);
    onAnswer?.(q, isRight);
  };
  keys.current = {
    pick: (k) => {
      if (finished === null && !checked && k < q.choices.length) setPicked(k);
    },
    go: () => {
      if (finished !== null) return;
      if (checked) next();
      else check();
    },
  };
  const next = () => {
    if (i + 1 < questions.length) {
      setI(i + 1);
      setPicked(null);
      setChecked(false);
      return;
    }
    const score = Math.round((right / questions.length) * 100);
    if (record) progressStore.recordQuiz(lessonId, score);
    setFinished(score);
    onDone?.(score, right, questions.length);
  };

  return (
    <div className="quiz" ref={root}>
      <div className="quiz-top">
        <span>{t('quiz.question', { n: i + 1, total: questions.length })}</span>
        <div className="progressbar" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={i}>
          <span style={{ width: `${(i / questions.length) * 100}%` }} />
        </div>
      </div>
      <p className="quiz-prompt"><RichText text={l(q.prompt)} /></p>
      {q.ar ? (
        <div className="quiz-ar" lang="ar">
          {q.ar}
          {q.audio && <AudioButton id={q.audio} />}
        </div>
      ) : (
        q.audio && (
          <p>
            <AudioButton id={q.audio} />
          </p>
        )
      )}
      <div className="choices" role="group" aria-label={l(q.prompt)}>
        {q.choices.map((c, k) => {
          const ar = isChoice(c) && c.ar;
          const state = checked ? (k === q.answer ? (picked === k ? 'right mine' : 'right missed') : k === picked ? 'wrong' : '') : '';
          return (
            <button
              key={k}
              type="button"
              className={`choice ${ar ? 'ar-choice' : ''} ${state}`}
              aria-pressed={picked === k}
              disabled={checked}
              onClick={() => setPicked(k)}
            >
              {k < 9 && <span className="kbd" aria-hidden="true">{k + 1}</span>}
              <span lang={ar ? 'ar' : undefined}>{label(c)}</span>
            </button>
          );
        })}
      </div>
      {checked && (
        <div className={`feedback ${isRight ? 'good' : 'bad'}`} role="status">
          {isRight ? <IconCheck /> : <IconX />}
          <div>
            {isRight ? t('quiz.correct') : t('quiz.wrong', { answer: label(q.choices[q.answer]) })}
            {q.explain && <p><RichText text={l(q.explain)} /></p>}
          </div>
        </div>
      )}
      <div className="quiz-actions">
        {checked ? (
          <button className="btn" onClick={next} autoFocus>
            {t('quiz.continue')}
          </button>
        ) : (
          <button className="btn" onClick={check} disabled={picked === null}>
            {t('quiz.check')}
          </button>
        )}
        <span className="quiz-hint">{t('quiz.hint')}</span>
      </div>
    </div>
  );
}

/** Counts up to a number once, or shows it at once when motion is reduced. */
function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [n, setN] = useState(() => (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches ? to : 0));
  useEffect(() => {
    if (n === to) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, (now - start) / 700);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to]);
  return (
    <>
      {n}
      {suffix}
    </>
  );
}
