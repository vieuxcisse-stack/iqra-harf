import { useMemo, useState } from 'react';
import { useI18n } from '../i18n';
import { PASS_MARK, progressStore } from '../lib/progress';
import { buildQuiz, isChoice } from '../lib/quiz';
import { itemKey, reviewStore } from '../lib/review';
import type { Choice, L10n, QuizSpec } from '../types';
import { AudioButton } from './AudioButton';

type Props = {
  lessonId: string;
  spec: QuizSpec;
  onDone?: (score: number, right: number, total: number) => void;
  seed?: () => number;
  /** False for review sessions: the score is not a lesson attempt. */
  record?: boolean;
};

export function Quiz({ lessonId, spec, onDone, seed, record = true }: Props) {
  const { t, l } = useI18n();
  const [round, setRound] = useState(0);
  const questions = useMemo(() => buildQuiz(spec, seed), [spec, round, seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [right, setRight] = useState(0);
  const [finished, setFinished] = useState<number | null>(null);

  const label = (c: Choice | L10n) => (isChoice(c) ? c.text : l(c));

  if (finished !== null) {
    const passed = finished >= PASS_MARK;
    return (
      <div className="quiz result" aria-live="polite">
        <h2>{t('quiz.finish.title')}</h2>
        <div className="score">{finished} %</div>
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
    <div className="quiz">
      <div className="quiz-top">
        <span>{t('quiz.question', { n: i + 1, total: questions.length })}</span>
        <div className="progressbar" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={i}>
          <span style={{ width: `${(i / questions.length) * 100}%` }} />
        </div>
      </div>
      <p className="quiz-prompt">{l(q.prompt)}</p>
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
          const state = checked ? (k === q.answer ? 'right' : k === picked ? 'wrong' : '') : '';
          return (
            <button
              key={k}
              type="button"
              className={`choice ${ar ? 'ar-choice' : ''} ${state}`}
              lang={ar ? 'ar' : undefined}
              aria-pressed={picked === k}
              disabled={checked}
              onClick={() => setPicked(k)}
            >
              {label(c)}
            </button>
          );
        })}
      </div>
      {checked && (
        <div className={`feedback ${isRight ? 'good' : 'bad'}`} role="status">
          {isRight ? t('quiz.correct') : t('quiz.wrong', { answer: label(q.choices[q.answer]) })}
          {q.explain && <p>{l(q.explain)}</p>}
        </div>
      )}
      <div className="btn-row">
        {checked ? (
          <button className="btn" onClick={next} autoFocus>
            {t('quiz.continue')}
          </button>
        ) : (
          <button className="btn" onClick={check} disabled={picked === null}>
            {t('quiz.check')}
          </button>
        )}
      </div>
    </div>
  );
}
