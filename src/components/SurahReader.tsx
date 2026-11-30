import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n';
import { ayahAudio } from '../lib/audioIds';
import { onClipEnd, play, playingNow, preload, resolveClip, stop, useManifest, usePlayingId } from '../lib/audio';
import { arabicNumber, showsBasmala, useTranslation } from '../lib/quran';
import { RECITERS } from '../content/reciters';
import { TRANSLATIONS } from '../content/translations';
import { AudioButton } from './AudioButton';
import { IconReplay } from './Icons';
import { Reciter } from './Reciter';
import { TajwidText } from './TajwidText';

const prefersReducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Index (0-based) of the verse of surah `n` that is playing, or -1. */
export function playingAyah(playingId: string | null, n: number): number {
  const m = playingId ? /^ayah\.(\d+)\.(\d+)$/.exec(playingId) : null;
  return m && Number(m[1]) === n ? Number(m[2]) - 1 : -1;
}

/**
 * Continuous playback for one surah: when a verse ends and autoplay is on, the next one starts.
 * Returns `start(i)` to begin at verse i and `last`, the verse to resume from.
 */
export function useSurahPlayback(n: number, total: number, autoplay: boolean) {
  const m = useManifest();
  const playingId = usePlayingId();
  const active = playingAyah(playingId, n);
  const last = useRef(0);
  const live = useRef({ autoplay, total, m });
  live.current = { autoplay, total, m };
  if (active >= 0) last.current = active;

  const start = (i: number) => {
    const id = ayahAudio(`${n}:${i + 1}`);
    const clip = resolveClip(live.current.m, id);
    if (!clip) return;
    if (playingNow() === id) stop();
    play(id, clip);
    last.current = i;
    if (live.current.autoplay && i + 1 < live.current.total) preload(resolveClip(live.current.m, ayahAudio(`${n}:${i + 2}`)));
  };
  const startRef = useRef(start);
  startRef.current = start;

  useEffect(
    () =>
      onClipEnd((id) => {
        const i = playingAyah(id, n);
        if (i < 0 || !live.current.autoplay) return;
        if (i + 1 < live.current.total) startRef.current(i + 1);
        else last.current = 0;
      }),
    [n],
  );

  // Leaving the surah stops its recitation.
  useEffect(
    () => () => {
      if (playingAyah(playingNow(), n) >= 0) stop();
    },
    [n],
  );

  return { ready: !!m && !!resolveClip(m, ayahAudio(`${n}:1`)), active, last: last.current, start, stop };
}

type Props = {
  n: number;
  verses: string[] | undefined;
  autoplay: boolean;
  translation: boolean;
  colours: boolean;
  active: number;
  onPlay: (i: number) => void;
};

/** The text of a surah in the reader: a flowing passage (autoplay) or one card per verse. */
export function SurahReader({ n, verses, autoplay, translation, colours, active, onPlay }: Props) {
  const { t, lang } = useI18n();
  const tr = TRANSLATIONS[lang];
  const trans = useTranslation(translation ? tr.edition : null, n);
  const root = useRef<HTMLDivElement>(null);

  // Keep the verse being recited in view while the recitation flows.
  useEffect(() => {
    if (active < 0 || !autoplay) return;
    const el = root.current?.querySelector<HTMLElement>(`[data-ayah="${active + 1}"]`);
    el?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [active, autoplay]);

  if (!verses) return null;
  const lines = translation && trans.data?.length === verses.length ? trans.data : null;
  const text = (v: string) => (colours ? <TajwidText text={v} /> : v);
  const credit = translation && (
    <p className="tr-credit">
      {trans.error ? t('read.translationError') : t('read.translationBy', { name: tr.name })}
    </p>
  );
  const trLine = (i: number) =>
    lines && (
      <p className="tr" lang={lang} dir="ltr">
        {lines[i]}
      </p>
    );

  const head = (
    <div className="reader-credits">
      <Reciter names={[RECITERS.kfgqpc]} />
      {credit}
    </div>
  );
  const basmala = showsBasmala(n) && (
    <div className="bismillah" lang="ar">
      {t('read.bismillah')}
    </div>
  );

  if (autoplay) {
    // A verse marker is a small button: pressing it starts the recitation from that verse.
    const marker = (i: number) => (
      <button
        type="button"
        className="ayah-num ayah-mark"
        aria-label={t('read.playAyah', { n: i + 1 })}
        title={t('read.playAyah', { n: i + 1 })}
        onClick={() => onPlay(i)}
      >
        {arabicNumber(i + 1)}
      </button>
    );
    return (
      <div ref={root} className="mushaf passage">
        {head}
        {basmala}
        {lines ? (
          verses.map((v, i) => (
            <div key={i} className={`flow-ayah ${active === i ? 'is-active' : ''}`} data-ayah={i + 1}>
              <p className="ar" lang="ar">
                <span className="ayah-text">{text(v)}</span> {marker(i)}
              </p>
              {trLine(i)}
            </div>
          ))
        ) : (
          <p className="ar flow" lang="ar">
            {verses.map((v, i) => (
              <span key={i} className={`ayah-text ${active === i ? 'is-active' : ''}`} data-ayah={i + 1}>
                {text(v)} {marker(i)}{' '}
              </span>
            ))}
          </p>
        )}
      </div>
    );
  }

  return (
    <div ref={root} className="ayah-cards">
      {head}
      {basmala}
      {verses.map((v, i) => {
        const id = ayahAudio(`${n}:${i + 1}`);
        return (
          <article key={i} className={`ayah-card ${active === i ? 'is-active' : ''}`} data-ayah={i + 1} aria-label={t('read.ayahN', { n: i + 1 })}>
            <header className="ayah-card-head">
              <span className="ayah-num" aria-hidden="true">
                {arabicNumber(i + 1)}
              </span>
              <span className="ayah-label">{t('read.ayahN', { n: i + 1 })}</span>
              <span className="ayah-actions">
                <ReplayButton id={id} onReplay={() => onPlay(i)} />
                <AudioButton id={id} label={t('read.playAyah', { n: i + 1 })} />
              </span>
            </header>
            <p className="ar" lang="ar">
              {text(v)}
            </p>
            {trLine(i)}
          </article>
        );
      })}
    </div>
  );
}

function ReplayButton({ id, onReplay }: { id: string; onReplay: () => void }) {
  const { t } = useI18n();
  const m = useManifest();
  const ok = !!resolveClip(m, id);
  return (
    <button
      type="button"
      className="play replay"
      disabled={!ok}
      aria-label={t('read.replay')}
      title={t('read.replay')}
      onClick={onReplay}
    >
      <IconReplay />
    </button>
  );
}
