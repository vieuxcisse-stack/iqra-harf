import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { Quiz } from '../components/Quiz';
import { buildReview, dueKeys, reviewStore } from '../lib/review';
import { useTitle } from '../lib/useTitle';
import type { QuizSpec } from '../types';

export function ReviewPage() {
  const { t } = useI18n();
  useTitle(t('review.title'));
  // Read once per round, so answering does not reshuffle the session under the learner.
  const [round, setRound] = useState(0);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<{ right: number; total: number } | null>(null);
  const state = useMemo(() => reviewStore.get(), [round, result]);
  const due = dueKeys(state).length;
  const later = Object.keys(state.items).length - due;
  const spec = useMemo<QuizSpec>(() => ({ kind: 'manual', questions: buildReview(reviewStore.get()) }), [round]);

  return (
    <div className="container narrow">
      <h1>{t('review.title')}</h1>
      <p className="muted">{t('review.intro')}</p>
      {result ? (
        <div className="card" role="status">
          <p style={{ fontSize: '1.2rem', margin: 0 }}>{t('review.finish', result)}</p>
          <p className="muted">{t('review.finishNote')}</p>
          <div className="btn-row">
            {due > 0 && (
              <button
                className="btn"
                onClick={() => {
                  setResult(null);
                  setRound((r) => r + 1);
                }}
              >
                {t('review.again')}
              </button>
            )}
            <Link className="btn secondary" to="/lecons">{t('review.back')}</Link>
          </div>
        </div>
      ) : started && spec.kind === 'manual' && spec.questions.length > 0 ? (
        <Quiz key={round} lessonId="" spec={spec} record={false} onDone={(_, right, total) => setResult({ right, total })} />
      ) : due > 0 ? (
        <div className="card">
          <p style={{ fontSize: '1.2rem', marginTop: 0 }}>{t('review.due', { n: String(due) })}</p>
          <button className="btn" onClick={() => setStarted(true)}>{t('review.start')}</button>
        </div>
      ) : (
        <div className="card">
          <p style={{ marginTop: 0 }}>{t('review.none')}</p>
          {later > 0 && <p className="muted">{t('review.later', { n: String(later) })}</p>}
          <Link to="/lecons">{t('review.back')} →</Link>
        </div>
      )}
    </div>
  );
}
