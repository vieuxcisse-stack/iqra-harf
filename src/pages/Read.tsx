import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useSurah, useSurahIndex } from '../lib/quran';
import { SurahReader, useSurahPlayback } from '../components/SurahReader';
import { savedSurface, SURFACES, type Surface } from '../lib/theme';
import { TajwidLegend } from '../components/TajwidText';
import { storage } from '../lib/storage';
import { useRecitation } from '../lib/recitation';
import { chooseTranslation, translationFor, TRANSLATIONS } from '../content/translations';
import { ResumeCard } from '../components/MiniPlayer';
import { useTitle } from '../lib/useTitle';
import { NotFound } from './NotFound';
import { IconArrowL, IconArrowR, IconBookmark, IconPause, IconPlay, IconStar, IconType } from '../components/Icons';
import { useBookmarks } from '../lib/userdata';
import { liveEntries } from '../lib/study';
import { VerseActionBar } from '../components/Study';
import { DailyMini } from '../components/Engage';
import { useReadingCounter } from '../lib/readingCounter';

/** Text sizes in rem. `qsize` keeps storing a plain number, as before. */
const SIZES = [1.6, 2, 2.5, 3.1];
const nearest = (v: number) => SIZES.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ'ʿʾ\-\s]/g, '').toLowerCase();

export function ReadIndex() {
  const { t, lang } = useI18n();
  useTitle(t('read.title'));
  const { data, error, retry } = useSurahIndex();
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    if (!data) return [];
    const f = fold(q);
    return f ? data.filter((s) => String(s.n) === q.trim() || fold(s.tr).includes(f) || fold(s[lang]).includes(f) || s.ar.includes(q.trim())) : data;
  }, [data, q, lang]);

  return (
    <div className="container">
      <h1>{t('read.title')}</h1>
      <p className="muted">{t('read.intro')}</p>
      <ResumeCard />
      <ReadShortcuts />
      <input className="search" type="search" placeholder={t('read.search')} aria-label={t('read.search')} value={q} onChange={(e) => setQ(e.target.value)} />
      {error && (
        <p role="alert">
          {t('read.error')} <button className="btn ghost" onClick={retry}>{t('quiz.retry')}</button>
        </p>
      )}
      {!data && !error && <p className="muted">{t('read.loading')}</p>}
      <ul className="surah-list">
        {list.map((s) => (
          <li key={s.n}>
            <Link className="surah-link" to={`/lire/${s.n}`}>
              <span className="surah-num">{s.n}</span>
              <span className="names">
                <strong>{s.tr}</strong>
                <small>{s[lang]} · {t('read.ayahs', { n: s.ayahs })}</small>
              </span>
              <span className="ar" lang="ar">{s.ar}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The latest manual bookmark ("Continue reading") and a link to the notebook, on the surah list. */
function ReadShortcuts() {
  const { t } = useI18n();
  const marks = liveEntries(useBookmarks()).filter((e) => e.ref.type === 'verse');
  const { data } = useSurahIndex();
  const last = marks.sort((a, b) => b.at - a.at)[0];
  const ref = last?.ref.type === 'verse' ? last.ref : null;
  return (
    <div className="read-shortcuts">
      {ref && (
        <Link className="chip-link" to={`/lire/${ref.surah}?v=${ref.ayah}`}>
          <IconBookmark filled />
          <span>
            {t('notebook.resumeReading')} · {t('notebook.verseRef', { name: data?.[ref.surah - 1]?.tr ?? ref.surah, a: ref.ayah })}
          </span>
        </Link>
      )}
      <Link className="chip-link" to="/carnet">
        <IconStar />
        <span>{t('nav.notebook')}</span>
      </Link>
    </div>
  );
}

/**
 * A settings row: the label on the left, an On/Off switch on the right. The switch says its state
 * in words as well as colour: solid emerald with "On" in white, or a neutral track with "Off".
 */
function SwitchRow({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const { t } = useI18n();
  return (
    <label className="toggle setting-row" data-on={checked}>
      <span className="setting-text">
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </span>
      <span className="switch-ctl">
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="switch-word" aria-hidden="true">
          {checked ? t('read.on') : t('read.off')}
        </span>
      </span>
    </label>
  );
}

const onOff = (key: string, fallback: boolean) => {
  const v = storage.get(key);
  return v === 'on' ? true : v === 'off' ? false : fallback;
};

const SIZE_NAMES = ['sm', 'md', 'lg', 'xl'];

type Prefs = {
  autoplay: boolean;
  whole: boolean;
  translation: boolean;
  colours: boolean;
  size: number;
  surface: Surface;
  edition: string;
};

/**
 * Every reading preference in one popover under the slim bar: the four switches, text size,
 * reading surface, the English edition and the tajwīd legend. It closes on a tap outside, on
 * Escape, when Play is pressed (the parent closes it), and 3.5 seconds after a change if the
 * learner does nothing else.
 */
function SettingsPopover({
  open,
  setOpen,
  prefs,
  change,
  pill,
}: {
  open: boolean;
  setOpen: (o: boolean) => void;
  prefs: Prefs;
  change: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void;
  pill: React.RefObject<HTMLButtonElement | null>;
}) {
  const { t, lang } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const changed = useRef(false);
  const editions = TRANSLATIONS[lang];

  const arm = () => {
    window.clearTimeout(timer.current);
    if (!changed.current) return;
    timer.current = window.setTimeout(() => {
      // Never close under the keyboard focus.
      if (box.current?.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')) return arm();
      setOpen(false);
    }, 3500);
  };
  const set = <K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    change(key, value);
    changed.current = true;
    arm();
  };

  useEffect(() => {
    if (!open) {
      changed.current = false;
      window.clearTimeout(timer.current);
      return;
    }
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!box.current?.contains(target) && !pill.current?.contains(target)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        pill.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
      window.clearTimeout(timer.current);
    };
  }, [open]);

  return (
    <div
      ref={box}
      className="settings-pop"
      id="reader-settings"
      data-open={open}
      inert={!open}
      role="region"
      aria-label={t('read.settings')}
      onPointerMove={arm}
      onPointerDown={arm}
    >
      <div className="settings-inner">
        <div className="settings-group">
          <SwitchRow label={t('read.autoplay')} hint={t('read.autoplayHint')} checked={prefs.autoplay} onChange={(v) => set('autoplay', v)} />
          {prefs.autoplay && (
            <SwitchRow label={t('read.wholeQuran')} hint={t('read.wholeQuranHint')} checked={prefs.whole} onChange={(v) => set('whole', v)} />
          )}
          <SwitchRow label={t('read.translation')} checked={prefs.translation} onChange={(v) => set('translation', v)} />
          <SwitchRow label={t('read.colours')} checked={prefs.colours} onChange={(v) => set('colours', v)} />
        </div>
        <div className="settings-group settings-wrap">
          <div className="panel-group">
            <span className="panel-label" id="size-label">{t('read.size')}</span>
            <div className="segmented" role="group" aria-labelledby="size-label">
              {SIZES.map((v, i) => (
                <button
                  key={v}
                  type="button"
                  className={`a-${SIZE_NAMES[i]}`}
                  aria-pressed={nearest(prefs.size) === v}
                  aria-label={t('read.sizeOption', { n: i + 1 })}
                  onClick={() => set('size', v)}
                >
                  A
                </button>
              ))}
            </div>
          </div>
          <div className="panel-group">
            <span className="panel-label" id="surface-label">{t('read.surface')}</span>
            <div className="surfaces" role="radiogroup" aria-labelledby="surface-label">
              {SURFACES.map((sf) => (
                <button
                  key={sf}
                  type="button"
                  role="radio"
                  aria-checked={prefs.surface === sf}
                  className="surface-chip"
                  data-swatch={sf}
                  onClick={() => set('surface', sf)}
                >
                  <span className="swatch-dot" aria-hidden="true" />
                  {t(`read.surface.${sf}`)}
                </button>
              ))}
            </div>
          </div>
          {prefs.translation && editions.length > 1 && (
            <div className="panel-group">
              <span className="panel-label" id="edition-label">{t('read.translationEdition')}</span>
              <div className="surfaces" role="radiogroup" aria-labelledby="edition-label">
                {editions.map((ed) => (
                  <button
                    key={ed.edition}
                    type="button"
                    role="radio"
                    aria-checked={prefs.edition === ed.edition}
                    className="surface-chip edition-chip"
                    onClick={() => set('edition', ed.edition)}
                  >
                    {ed.name} <small>{ed.year}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        {prefs.colours && (
          <div className="settings-group">
            <span className="panel-label">{t('read.legend')}</span>
            <TajwidLegend linked />
            <Link className="legend-more" to="/tajwid">
              {t('tajwid.legendLink')} <IconArrowR />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function ReadSurah() {
  const { n: raw } = useParams();
  const n = Number(raw);
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { data } = useSurahIndex();
  const info = data?.find((s) => s.n === n);
  const readPrefs = (): Prefs => ({
    autoplay: onOff('autoplay', false),
    whole: onOff('wholeQuran', false),
    translation: onOff('translation', false),
    colours: storage.get('tajwid') !== 'off',
    size: Number(storage.get('qsize')) || 2,
    surface: savedSurface(),
    edition: translationFor(lang).edition,
  });
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);
  useEffect(() => setPrefs((p) => ({ ...p, edition: translationFor(lang).edition })), [lang]);
  // Settings can arrive from another device through the cloud sync.
  useEffect(() => {
    const refresh = () => setPrefs(readPrefs());
    window.addEventListener('iqraharf:prefs', refresh);
    return () => window.removeEventListener('iqraharf:prefs', refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  const [open, setOpen] = useState(false);
  const pill = useRef<HTMLButtonElement>(null);
  const valid = Number.isInteger(n) && n >= 1 && n <= 114;
  const surah = useSurah(valid ? n : null);
  const total = surah.data?.length ?? 0;
  const mode = prefs.autoplay ? (prefs.whole ? 'quran' : 'surah') : 'single';
  const playback = useSurahPlayback(n, total, mode);
  const rec = useRecitation();
  useTitle(info ? info.tr : t('read.title'));
  // Verses that stay on screen long enough count toward the daily reading target.
  useReadingCounter(valid ? n : 0, surah.data);
  // Passage mode: the verse whose tools are open in the floating bar.
  const [selected, setSelected] = useState(-1);
  useEffect(() => setSelected(-1), [n, prefs.autoplay]);

  // /lire/2?v=255 (from the tajwīd cards): bring that verse into view once the text is there.
  const [search] = useSearchParams();
  const target = Number(search.get('v'));
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!surah.data || !Number.isInteger(target) || target < 1 || target > surah.data.length) return;
    const id = requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`.reader [data-ayah="${target}"]`);
      if (!el) return;
      el.scrollIntoView({ block: 'start' });
      el.classList.add('is-target');
      setFlash(target);
    });
    return () => cancelAnimationFrame(id);
  }, [surah.data, target, n]);
  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => document.querySelectorAll('.reader .is-target').forEach((el) => el.classList.remove('is-target')), 2600);
    return () => window.clearTimeout(id);
  }, [flash]);

  // In whole-Qur'an mode, follow the recitation into the next surah if it was playing here.
  const wasHere = useRef(false);
  useEffect(() => {
    if (rec?.playing && rec.surah === n) wasHere.current = true;
    else if (wasHere.current && rec?.playing && rec.mode === 'quran' && rec.surah === n + 1) {
      wasHere.current = false;
      navigate(`/lire/${n + 1}`);
    } else if (!rec?.playing) wasHere.current = false;
  }, [rec, n, navigate]);

  if (!valid) return <NotFound />;

  // Each preference keeps its own storage key, exactly as before.
  const change = <K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    setPrefs((p) => ({ ...p, [key]: value }));
    const v = value as unknown;
    if (key === 'autoplay') storage.set('autoplay', v ? 'on' : 'off');
    if (key === 'whole') storage.set('wholeQuran', v ? 'on' : 'off');
    if (key === 'translation') storage.set('translation', v ? 'on' : 'off');
    if (key === 'colours') storage.set('tajwid', v ? 'on' : 'off');
    if (key === 'size') storage.set('qsize', String(v));
    if (key === 'surface') storage.set('surface', String(v));
    if (key === 'edition') chooseTranslation(lang, String(v));
  };
  const { playing, current, resumeAt } = playback;
  const shown = current >= 0 ? current : resumeAt;

  return (
    <div className="container narrow reader" data-surface={prefs.surface} style={{ ['--qsize' as string]: `${prefs.size}rem` }}>
      <nav className="crumbs" aria-label="breadcrumb">
        <Link to="/lire">{t('read.back')}</Link>
      </nav>
      <header className="lesson-head">
        <div className="surah-title">
          <span className="surah-num">{n}</span>
          <h1>{info?.tr ?? '…'}</h1>
        </div>
        {info && (
          <div className="reader-meta">
            <p className="meta-line">
              <span>{info[lang]}</span>
              <span>{t('read.ayahs', { n: info.ayahs })}</span>
            </p>
            <DailyMini />
          </div>
        )}
      </header>
      <div className="reader-bar">
        <div className="reader-bar-row">
          <button
            type="button"
            className={`play play-main ${playing ? 'playing' : ''}`}
            disabled={!playback.ready || !total}
            onClick={() => {
              setOpen(false);
              if (playing) playback.pause();
              else playback.play();
            }}
            aria-label={
              playing ? t('read.pause') : !prefs.autoplay ? t('read.playAyah', { n: shown + 1 }) : resumeAt > 0 ? t('read.resume', { n: resumeAt + 1 }) : t('read.playAll')
            }
            title={playing ? t('read.pause') : prefs.autoplay ? t('read.playAll') : t('read.playAyah', { n: shown + 1 })}
          >
            {playing ? <IconPause /> : <IconPlay />}
          </button>
          <span className="play-status" aria-live="polite">
            {total > 0 && t('read.verseOf', { n: shown + 1, total })}
          </span>
          <button
            ref={pill}
            type="button"
            className="settings-pill"
            aria-expanded={open}
            aria-controls="reader-settings"
            onClick={() => setOpen((o) => !o)}
          >
            <IconType />
            <span className="settings-label">{t('read.settings')}</span>
            {/* One badge for the playback mode: solid when continuous, muted for a single verse. */}
            {prefs.autoplay && prefs.whole ? (
              <span className="mode-badge is-on">
                {t('read.flagQuran')} 1<IconArrowR />114
              </span>
            ) : prefs.autoplay ? (
              <span className="mode-badge is-on">{t('read.flagAuto')}</span>
            ) : (
              <span className="mode-badge">{t('read.flagSingle')}</span>
            )}
            <span className="swatch-dot mini" data-swatch={prefs.surface} aria-hidden="true" />
          </button>
        </div>
        <SettingsPopover open={open} setOpen={setOpen} prefs={prefs} change={change} pill={pill} />
      </div>
      {surah.error ? (
        <div className="card" role="alert">
          <p>{t('read.error')}</p>
          <button className="btn secondary" onClick={surah.retry}>{t('quiz.retry')}</button>
        </div>
      ) : !surah.data ? (
        <p className="muted">{t('read.loading')}</p>
      ) : (
        <SurahReader
          n={n}
          verses={surah.data}
          autoplay={prefs.autoplay}
          translation={prefs.translation}
          edition={prefs.edition}
          colours={prefs.colours}
          active={current}
          playing={playing}
          onPlay={playback.start}
          onToggleVerse={playback.toggleVerse}
          selected={selected}
          onSelect={(i) => setSelected((s) => (s === i ? -1 : i))}
        />
      )}
      {prefs.autoplay && selected >= 0 && total > 0 && (
        <VerseActionBar
          surah={n}
          ayah={selected + 1}
          total={total}
          onPlay={() => {
            playback.start(selected);
            setSelected(-1);
          }}
          onClose={() => setSelected(-1)}
        />
      )}
      <nav className="pager">
        {n > 1 ? <Link className="btn ghost" to={`/lire/${n - 1}`}><IconArrowL /> {n - 1}</Link> : <span />}
        {n < 114 && <Link className="btn secondary" to={`/lire/${n + 1}`}>{n + 1} <IconArrowR /></Link>}
      </nav>
    </div>
  );
}
