import { useEffect } from 'react';
import { goalsStore } from './userdata';

/** How long a verse must stay on screen to count as read: about a third of a second a word, 2 to 15 seconds. */
export const dwellFor = (text: string) => Math.min(15_000, Math.max(2_000, text.trim().split(/\s+/).length * 330));

/**
 * Counts verses read in the reader toward the daily target. A verse counts once it has been at
 * least half on screen (or filled most of the screen, for long verses) for its dwell time while
 * the page is visible. goalsStore.countVerse counts each verse once a day, so reading a verse
 * and then hearing it, or scrolling back to it, does not count it twice.
 */
export function useReadingCounter(surah: number, verses: string[] | undefined) {
  useEffect(() => {
    if (!surah || !verses?.length || typeof IntersectionObserver === 'undefined') return;
    const timers = new Map<number, ReturnType<typeof setTimeout>>();
    const done = new Set<number>();
    const stop = (a: number) => {
      clearTimeout(timers.get(a));
      timers.delete(a);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const a = Number((e.target as HTMLElement).dataset.ayah);
          if (!a || done.has(a)) continue;
          const vh = window.innerHeight || 1;
          const seen = e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= vh * 0.45);
          if (!seen) {
            stop(a);
            continue;
          }
          if (timers.has(a)) continue;
          timers.set(
            a,
            setTimeout(() => {
              timers.delete(a);
              if (document.visibilityState !== 'visible') return;
              done.add(a);
              goalsStore.countVerse(`${surah}:${a}`);
              io.unobserve(e.target);
            }, dwellFor(verses[a - 1] ?? '')),
          );
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    // The verse elements can be replaced when the layout changes (Autoplay, translation), so
    // observe again whenever the reader's content changes.
    const observeAll = () => document.querySelectorAll<HTMLElement>('.reader [data-ayah]').forEach((el) => !done.has(Number(el.dataset.ayah)) && io.observe(el));
    observeAll();
    const root = document.querySelector('.reader');
    const mo = root ? new MutationObserver(observeAll) : null;
    mo?.observe(root!, { childList: true, subtree: true });
    // Hidden page: nothing is being read. Visible again: observe afresh so what is on screen starts over.
    const hidden = () => {
      if (document.visibilityState !== 'visible') return [...timers.keys()].forEach(stop);
      io.disconnect();
      observeAll();
    };
    document.addEventListener('visibilitychange', hidden);
    return () => {
      io.disconnect();
      mo?.disconnect();
      timers.forEach((id) => clearTimeout(id));
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [surah, verses]);
}
