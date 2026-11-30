import { useEffect, useRef, type MouseEvent } from 'react';
import { useI18n } from '../i18n';
import { ayahAudio } from '../lib/audioIds';
import { resolveClip, useManifest } from '../lib/audio';
import * as recitation from '../lib/recitation';
import { setMode, useBookmark, useRecitation, type RecitationMode } from '../lib/recitation';
import { arabicNumber, showsBasmala, useTranslation } from '../lib/quran';
import { RECITERS } from '../content/reciters';
import { TRANSLATIONS } from '../content/translations';
import { IconMute, IconPause, IconPlay, IconReplay } from './Icons';
import { Reciter } from './Reciter';
import { TajwidText } from './TajwidText';
import { VerseNote, VerseTools } from './Study';

/**
 * Scrolls so `el` sits in the middle of the visible reading area (below the top bar and the
 * sticky reader bar, above the bottom tab bar). A verse taller than that area is aligned to its top.
 */
function followVerse(el: HTMLElement) {
  const header = document.querySelector('.reader-bar')?.getBoundingClientRect().bottom ?? 0;
  const footer = document.querySelector('.bottomnav')?.getBoundingClientRect();
  const bottom = footer && footer.height > 0 ? footer.top : window.innerHeight;
  const room = bottom - header;
  const box = el.getBoundingClientRect();
  const offset = box.height >= room - 24 ? 12 : (room - box.height) / 2;
  const top = window.scrollY + box.top - header - offset;
  // Already comfortably in view: leave the page still.
  if (box.top >= header + 8 && box.bottom <= bottom - 8 && Math.abs(box.top - header - offset) < room / 4) return;
  window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

const prefersReducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The reader's view of the app-wide recitation (src/lib/recitation.ts) for surah `n`.
 * `current` is the verse the session points at in this surah (playing or paused), or -1.
 */
export function useSurahPlayback(n: number, total: number, mode: RecitationMode) {
  const m = useManifest();
  const rec = useRecitation();
  const here = !!rec && rec.surah === n && !rec.finished;
  const current = here ? rec!.ayah - 1 : -1;
  const playing = here && rec!.playing;
  const bookmark = useBookmark();

  // Switching Autoplay or Whole Qur'an applies to the session already running in this surah.
  useEffect(() => {
    if (rec && rec.surah === n && rec.mode !== mode && mode !== 'single') setMode(mode);
  }, [mode, n, rec]);

  const resumeAt = current >= 0 ? current : bookmark?.surah === n ? bookmark.ayah - 1 : 0;
  return {
    ready: !!m && !!resolveClip(m, ayahAudio(`${n}:1`)),
    current,
    playing,
    resumeAt,
    start: (i: number) => void recitation.start(n, i + 1, mode, total),
    /** Play button: resumes the paused verse, or starts at `resumeAt`. */
    play: () => (here && !rec!.playing ? void recitation.resume() : void recitation.start(n, resumeAt + 1, mode, total)),
    pause: recitation.pause,
    /** A verse card's own button: pauses it if it is the one playing, otherwise plays it alone. */
    toggleVerse: (i: number) =>
      playing && current === i ? recitation.pause() : here && current === i ? void recitation.resume() : void recitation.start(n, i + 1, 'single', total),
  };
}

type Props = {
  n: number;
  verses: string[] | undefined;
  autoplay: boolean;
  translation: boolean;
  /** Translation edition (folder under public/data/translations/). */
  edition: string;
  colours: boolean;
  /** Verse the session points at here (0-based), or -1; `playing` says whether it is sounding. */
  active: number;
  playing: boolean;
  onPlay: (i: number) => void;
  onToggleVerse: (i: number) => void;
  /** Passage mode: the verse picked for the action bar (0-based), or -1. */
  selected?: number;
  onSelect?: (i: number) => void;
};

/** The text of a surah in the reader: a flowing passage (autoplay) or one card per verse. */
export function SurahReader({ n, verses, autoplay, translation, edition, colours, active, playing, onPlay, onToggleVerse, selected = -1, onSelect }: Props) {
  const { t, lang } = useI18n();
  const ready = !!resolveClip(useManifest(), ayahAudio(`${n}:1`));
  const tr = TRANSLATIONS[lang].find((e) => e.edition === edition) ?? TRANSLATIONS[lang][0];
  const trans = useTranslation(translation ? tr.edition : null, n);
  const root = useRef<HTMLDivElement>(null);

  // Bring the verse being recited into view each time playback moves on (all modes), centred in
  // the space left under the sticky header. Runs again once the translation has loaded, since
  // that changes where the verse sits.
  const lineCount = translation ? (trans.data?.length ?? 0) : 0;
  useEffect(() => {
    if (active < 0 || !playing) return;
    const frame = requestAnimationFrame(() => {
      const el = root.current?.querySelector<HTMLElement>(`[data-ayah="${active + 1}"]`);
      if (el) followVerse(el);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, playing, lineCount]);

  if (!verses) return null;
  const total = verses.length;
  // Western numeral with the place in the surah, e.g. "3/7", next to each Arabic verse marker.
  const place = (i: number) => (
    <bdi className="ayah-place" dir="ltr">
      {i + 1}/{total}
    </bdi>
  );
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
        className="ayah-mark"
        aria-label={t('read.playAyahOf', { n: i + 1, total })}
        title={t('read.playAyahOf', { n: i + 1, total })}
        onClick={() => onPlay(i)}
      >
        <span className="ayah-num" aria-hidden="true">{arabicNumber(i + 1)}</span>
        <span aria-hidden="true">{place(i)}</span>
      </button>
    );
    // Keyboard and screen-reader way to the verse tools; pointer users tap the verse itself.
    const pick = (i: number) =>
      onSelect && (
        <button type="button" className="verse-pick" aria-label={t('study.selectVerse', { n: i + 1 })} aria-expanded={selected === i} onClick={() => onSelect(i)}>
          <span aria-hidden="true">···</span>
        </button>
      );
    const tap = (i: number) => (e: MouseEvent) => {
      if (!onSelect || (e.target as HTMLElement).closest('button')) return;
      // Leave a text selection (copying a verse) alone.
      if (window.getSelection?.()?.toString()) return;
      onSelect(i);
    };
    return (
      <div ref={root} className="mushaf passage">
        {head}
        {onSelect && <p className="tap-hint">{t('study.tapHint')}</p>}
        {basmala}
        {lines ? (
          verses.map((v, i) => (
            <div key={i} className={`flow-ayah ${active === i ? 'is-active' : ''} ${selected === i ? 'is-selected' : ''}`} data-ayah={i + 1} onClick={tap(i)}>
              <p className="ar" lang="ar" translate="no">
                <span className="ayah-text">{text(v)}</span> {marker(i)}
                {pick(i)}
              </p>
              <VerseNote surah={n} ayah={i + 1} />
              {trLine(i)}
            </div>
          ))
        ) : (
          <p className="ar flow" lang="ar" translate="no">
            {verses.map((v, i) => (
              <span key={i} className={`ayah-text ${active === i ? 'is-active' : ''} ${selected === i ? 'is-selected' : ''}`} data-ayah={i + 1} onClick={tap(i)}>
                {text(v)} {marker(i)}
                {pick(i)}{' '}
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
        const on = active === i;
        const sounding = on && playing;
        return (
          <article key={i} className={`ayah-card ${on ? 'is-active' : ''}`} data-ayah={i + 1} aria-label={t('read.ayahOf', { n: i + 1, total })}>
            <header className="ayah-card-head">
              <span className="ayah-num" aria-hidden="true">
                {arabicNumber(i + 1)}
              </span>
              <span className="ayah-label" aria-hidden="true">
                {place(i)}
              </span>
              <span className="ayah-actions">
                <VerseButton kind="replay" ok={ready} label={t('read.replay')} onPress={() => onPlay(i)} />
                <VerseButton
                  kind={sounding ? 'pause' : 'play'}
                  ok={ready}
                  label={sounding ? t('read.pause') : t('read.playAyah', { n: i + 1 })}
                  onPress={() => onToggleVerse(i)}
                />
              </span>
            </header>
            <p className="ar" lang="ar" translate="no">
              {text(v)}
            </p>
            {trLine(i)}
            <VerseNote surah={n} ayah={i + 1} />
            <footer className="ayah-card-foot">
              <VerseTools surah={n} ayah={i + 1} />
            </footer>
          </article>
        );
      })}
    </div>
  );
}

/** Play, pause or replay for one verse card. The reciter is named in every label, as on all players. */
function VerseButton({ kind, ok, label, onPress }: { kind: 'play' | 'pause' | 'replay'; ok: boolean; label: string; onPress: () => void }) {
  const { t, l } = useI18n();
  const title = ok ? `${label} · ${l(RECITERS.kfgqpc)}` : t('audio.missing');
  return (
    <button
      type="button"
      className={`play ${kind === 'replay' ? 'replay' : ''} ${kind === 'pause' ? 'playing' : ''}`}
      disabled={!ok}
      aria-label={title}
      title={title}
      onClick={onPress}
    >
      {!ok ? <IconMute /> : kind === 'replay' ? <IconReplay /> : kind === 'pause' ? <IconPause /> : <IconPlay />}
    </button>
  );
}
