import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { Quiz } from '../components/Quiz';
import { useReview } from '../lib/review';
import { buildSession, deckStages, deckStore, keyKind, SESSION_MAX, useDeck, useQueue, type Deck } from '../lib/deck';
import { localDay } from '../lib/progress';
import { RULE_CARDS } from '../content/tajwidRules';
import { IconArrowR, IconCheck, IconPlus } from '../components/Icons';
import { announce } from '../components/Study';
import { reviewMinutes, StreakCard } from '../components/Practice';
import { useTitle } from '../lib/useTitle';
import type { ReviewState } from '../lib/review';
import type { QuizSpec } from '../types';

const NO_SPEC: QuizSpec = { kind: 'manual', questions: [] };
const ESSENTIAL = RULE_CARDS.filter((c) => c.tier === 1).map((c) => c.slug);

export function ReviewPage() {
  const { t, lang } = useI18n();
  useTitle(t('review.title'));
  const queue = useQueue();
  const deck = useDeck();
  const review = useReview();
  const [round, setRound] = useState(0);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<{ right: number; total: number } | null>(null);

  // Built once per round, so answering does not reshuffle the session under the learner.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const session = useMemo(() => buildSession(queue), [round, started]);

  const left = queue.entries.length;
  const doneToday = queue.doneToday;
  const next = nextOn(review, deck, lang);
  const stages = deckStages(deck);
  const deckSize = stages.learning + stages.settling + stages.steady;
  const tajwidIn = Object.entries(deck.items).filter(([k, v]) => k.startsWith('t:') && !v.off).length;
  const essentialLeft = ESSENTIAL.filter((s) => !deckStore.has(s)).length;

  const kinds = { letters: 0, lessons: 0, tajwid: 0 };
  for (const e of queue.entries) kinds[keyKind(e.key)]++;

  const restart = () => {
    setResult(null);
    setRound((r) => r + 1);
  };

  let main;
  if (result) {
    main = (
      <div className="card review-done" role="status">
        <p className="review-done-score">{t('review.finish', result)}</p>
        <p className="muted">{t('review.finishNote')}</p>
        <p className="goal-reached">
          <IconCheck /> {t('deck.streakNote')}
        </p>
        {left === 0 && next && <p>{t('review.nextOn', { date: next })}</p>}
        <div className="btn-row">
          {left > 0 && (
            <button className="btn" onClick={restart}>
              {t('review.again')} <IconArrowR />
            </button>
          )}
          <Link className="btn secondary" to="/lecons">
            {t('review.back')}
          </Link>
        </div>
      </div>
    );
  } else if (started && session.questions.length > 0) {
    main = (
      <Quiz
        key={round}
        lessonId=""
        spec={NO_SPEC}
        questions={session.questions}
        record={false}
        onAnswer={(q, right) => deckStore.answer(session.deckKeys.get(q.id) ?? null, right)}
        onDone={(_, right, total) => setResult({ right, total })}
      />
    );
  } else if (left > 0) {
    const total = doneToday + left;
    const n = Math.min(left, SESSION_MAX);
    main = (
      <section className="card review-today" aria-labelledby="today-title">
        <div className="review-today-head">
          <h2 id="today-title">{t('deck.today')}</h2>
          <p className="tabular">{t('deck.count', { n: left, m: reviewMinutes(left) })}</p>
        </div>
        {doneToday > 0 && (
          <div className="day-bar">
            <div className="progressbar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneToday} aria-label={t('deck.dayBar', { done: doneToday, total })}>
              <span style={{ width: `${(doneToday / total) * 100}%` }} />
            </div>
            <span className="muted small tabular" aria-hidden="true">{t('deck.dayBar', { done: doneToday, total })}</span>
          </div>
        )}
        <div className="review-mix">
          <h3 className="sr-only">{t('deck.mix')}</h3>
          <ul className="chips" aria-label={t('deck.mix')}>
            {queue.missed > 0 && <li className="chip src-missed">{t('deck.src.missed', { n: queue.missed })}</li>}
            {queue.due > 0 && <li className="chip">{t('deck.src.due', { n: queue.due })}</li>}
            {queue.fresh > 0 && <li className="chip">{t('deck.src.new', { n: queue.fresh })}</li>}
            {(['letters', 'lessons', 'tajwid'] as const)
              .filter((k) => kinds[k] > 0)
              .map((k) => (
                <li key={k} className="chip kind">
                  {t(`deck.kind.${k}`)} <span className="chip-count">{kinds[k]}</span>
                </li>
              ))}
          </ul>
        </div>
        <button
          className="btn"
          onClick={() => {
            setRound((r) => r + 1);
            setStarted(true);
          }}
        >
          {t('review.start')} <IconArrowR />
          {left > n && <span className="sr-only"> ({n})</span>}
        </button>
      </section>
    );
  } else {
    main = (
      <div className="card review-today">
        {doneToday > 0 ? (
          <p className="goal-reached">
            <IconCheck /> {t('deck.allDone')}
          </p>
        ) : (
          <p style={{ marginTop: 0 }}>{t('deck.empty')}</p>
        )}
        {next && <p>{t('review.nextOn', { date: next })}</p>}
        <Link className="btn secondary" to="/lecons">
          {t('review.back')}
        </Link>
      </div>
    );
  }

  return (
    <div className="container narrow review-page">
      <h1>{t('review.title')}</h1>
      <p className="muted">{t('deck.intro')}</p>
      {main}
      {!(started && !result) && (
        <>
          {deckSize > 0 && (
            <section className="deck-stages" aria-labelledby="stages-title">
              <h2 id="stages-title">{t('deck.stages.title')}</h2>
              <div
                className="stage-bar"
                role="img"
                aria-label={t('deck.stagesLabel', { a: stages.learning, b: stages.settling, c: stages.steady })}
              >
                {(['learning', 'settling', 'steady'] as const).map((k) =>
                  stages[k] > 0 ? <span key={k} className={k} style={{ flexGrow: stages[k] }} /> : null,
                )}
              </div>
              <ul className="stage-legend">
                {(['learning', 'settling', 'steady'] as const).map((k) => (
                  <li key={k}>
                    <span className={`swatch ${k}`} aria-hidden="true" />
                    <strong className="tabular">{stages[k]}</strong> {t(`deck.stage.${k}`)}
                  </li>
                ))}
              </ul>
              <p className="muted small">{t('deck.stages.intro')}</p>
            </section>
          )}
          <section className="card deck-tajwid" aria-labelledby="deck-tajwid-title">
            <h2 id="deck-tajwid-title">{t('deck.tajwid.title')}</h2>
            <p className="muted">{tajwidIn > 0 ? t('deck.tajwid.some', { n: tajwidIn }) : t('deck.tajwid.none')}</p>
            <div className="btn-row">
              {essentialLeft > 0 && (
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => {
                    deckStore.addCards(ESSENTIAL);
                    announce(t('deck.tajwid.added', { n: essentialLeft }));
                  }}
                >
                  <IconPlus /> {t('deck.tajwid.addTier', { n: ESSENTIAL.length })}
                </button>
              )}
              <Link className="btn ghost" to="/tajwid">
                {t('deck.tajwid.pick')} <IconArrowR />
              </Link>
            </div>
          </section>
          <StreakCard full />
        </>
      )}
    </div>
  );
}

/** The earliest day something comes back after today, as a readable date. */
function nextOn(review: ReviewState, deck: Deck, lang: string): string | null {
  const today = localDay(new Date());
  const days = [...Object.values(review.items).map((i) => i.due), ...Object.values(deck.items).filter((i) => !i.off).map((i) => i.due)]
    .filter((d) => d > today)
    .sort();
  if (!days.length) return null;
  const [y, m, d] = days[0].split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}
