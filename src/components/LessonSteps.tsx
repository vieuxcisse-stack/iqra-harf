import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { stepsStore } from '../lib/steps';
import type { StringKey } from '../i18n/strings';
import type { Lesson } from '../types';

export type Part = { id: string; title: string };

/** A lesson's parts: each block, then the exercise. Named by its heading, or by what it holds. */
export function useLessonParts(lesson: Lesson): Part[] {
  const { t, l } = useI18n();
  return useMemo(
    () => [
      ...lesson.blocks.map((b, i) => ({
        id: `part-${i + 1}`,
        title: 'title' in b && b.title ? l(b.title) : t(`steps.kind.${b.kind}` as StringKey),
      })),
      { id: `part-${lesson.blocks.length + 1}`, title: t('steps.kind.quiz') },
    ],
    [lesson, t, l],
  );
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The lesson's progress bar: one segment per part, pinned under the top bar. Read parts are
 * filled, the current one fills as you scroll through it, and each segment is a button that
 * jumps to its part. The furthest part reached is saved (`steps.v1`) for "Resume at part 3".
 */
export function LessonSteps({ lessonId, parts }: { lessonId: string; parts: Part[] }) {
  const { t } = useI18n();
  const [pos, setPos] = useState({ current: 0, frac: 0 });
  const bar = useRef<HTMLDivElement>(null);
  const last = useRef(pos);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const offset = (bar.current?.getBoundingClientRect().bottom ?? 0) + 8;
      const anchor = offset + (window.innerHeight - offset) * 0.3;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      let current = 0;
      let frac = 0;
      parts.forEach((p, i) => {
        const el = document.getElementById(p.id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= anchor) {
          current = i;
          frac = Math.max(0, Math.min(1, (anchor - r.top) / Math.max(1, r.height)));
        }
      });
      if (atEnd) {
        current = parts.length - 1;
        frac = 1;
      }
      const prev = last.current;
      if (prev.current !== current || Math.abs(prev.frac - frac) > 0.02) {
        last.current = { current, frac };
        setPos(last.current);
      }
      // A part counts as reached once its top has passed the reading line.
      if (window.scrollY > 0 || current > 0) stepsStore.reach(lessonId, current + 1, parts.length);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [lessonId, parts]);

  const go = (p: Part) => {
    const el = document.getElementById(p.id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };

  const here = parts[pos.current];
  return (
    <nav className="lesson-steps" ref={bar} aria-label={t('steps.label')}>
      <p className="steps-label">
        <span className="tabular">{t('steps.part', { n: pos.current + 1, total: parts.length })}</span>
        <span className="steps-title">{here?.title}</span>
      </p>
      <ol className="steps-track">
        {parts.map((p, i) => {
          const state = i < pos.current ? 'done' : i === pos.current ? 'here' : 'ahead';
          const fill = state === 'done' ? 1 : state === 'here' ? pos.frac : 0;
          return (
            <li key={p.id}>
              <button
                type="button"
                className={`step ${state}`}
                aria-current={state === 'here' ? 'step' : undefined}
                aria-label={t('steps.goto', { n: i + 1, title: p.title, state: t(`steps.state.${state}` as StringKey) })}
                title={p.title}
                onClick={() => go(p)}
              >
                <span className="step-fill" style={{ transform: `scaleX(${fill})` }} />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** A small, static version for lesson lists: how many parts have been read. */
export function PartsBar({ seen, of, label }: { seen: number; of: number; label: string }) {
  return (
    <span className="parts-bar" role="img" aria-label={label}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < seen ? 'on' : ''} />
      ))}
    </span>
  );
}
