import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useSurah, useSurahIndex } from '../lib/quran';
import { SurahReader, useSurahPlayback } from '../components/SurahReader';
import { savedSurface, SURFACES, type Surface } from '../lib/theme';
import { TajwidLegend } from '../components/TajwidText';
import { storage } from '../lib/storage';
import { useTitle } from '../lib/useTitle';
import { NotFound } from './NotFound';
import { IconArrowL, IconArrowR, IconPause, IconPlay, IconType } from '../components/Icons';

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

function Switch({ label, short, checked, onChange }: { label: string; short: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle" title={label}>
      <input type="checkbox" role="switch" checked={checked} aria-label={label} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-long">{label}</span>
      <span className="toggle-short" aria-hidden="true">{short}</span>
    </label>
  );
}

const onOff = (key: string, fallback: boolean) => {
  const v = storage.get(key);
  return v === 'on' ? true : v === 'off' ? false : fallback;
};

export function ReadSurah() {
  const { n: raw } = useParams();
  const n = Number(raw);
  const { t, lang } = useI18n();
  const { data } = useSurahIndex();
  const info = data?.find((s) => s.n === n);
  const [size, setSize] = useState(() => Number(storage.get('qsize')) || 2);
  const [colours, setColours] = useState(() => storage.get('tajwid') !== 'off');
  const [autoplay, setAutoplay] = useState(() => onOff('autoplay', false));
  const [translation, setTranslation] = useState(() => onOff('translation', false));
  const [surface, setSurface] = useState<Surface>(savedSurface);
  const [panel, setPanel] = useState(false);
  const surah = useSurah(Number.isInteger(n) && n >= 1 && n <= 114 ? n : null);
  const total = surah.data?.length ?? 0;
  const playback = useSurahPlayback(n, total, autoplay);
  useTitle(info ? info.tr : t('read.title'));

  if (!Number.isInteger(n) || n < 1 || n > 114) return <NotFound />;

  const save = (key: string, v: boolean) => storage.set(key, v ? 'on' : 'off');
  const playing = playback.active >= 0;

  return (
    <div className="container narrow reader" data-surface={surface} style={{ ['--qsize' as string]: `${size}rem` }}>
      <nav className="crumbs" aria-label="breadcrumb">
        <Link to="/lire">{t('read.back')}</Link>
      </nav>
      <header className="lesson-head">
        <div className="surah-title">
          <span className="surah-num">{n}</span>
          <h1>{info?.tr ?? '…'}</h1>
        </div>
        {info && <p className="meta-line" style={{ marginTop: 8 }}><span>{info[lang]}</span><span>{t('read.ayahs', { n: info.ayahs })}</span></p>}
      </header>
      <div className="reader-bar">
        <div className="reader-bar-row">
          {autoplay && (
            <button
              type="button"
              className={`btn play-all ${playing ? 'is-playing' : ''}`}
              disabled={!playback.ready || !total}
              onClick={() => (playing ? playback.stop() : playback.start(playback.last))}
              title={playing ? t('read.nowPlaying', { n: playback.active + 1 }) : undefined}
            >
              {playing ? <IconPause /> : <IconPlay />}
              <span className="play-all-text">
                {playing ? t('read.pause') : playback.last > 0 ? t('read.resume', { n: playback.last + 1 }) : t('read.playAll')}
              </span>
            </button>
          )}
          <div className="switches">
            <Switch
              label={t('read.autoplay')}
              short={t('read.autoplayShort')}
              checked={autoplay}
              onChange={(v) => {
                setAutoplay(v);
                save('autoplay', v);
              }}
            />
            <Switch
              label={t('read.translation')}
              short={t('read.translation')}
              checked={translation}
              onChange={(v) => {
                setTranslation(v);
                save('translation', v);
              }}
            />
            <Switch
              label={t('read.colours')}
              short={t('read.coloursShort')}
              checked={colours}
              onChange={(v) => {
                setColours(v);
                storage.set('tajwid', v ? 'on' : 'off');
              }}
            />
          </div>
          <button
            type="button"
            className="icon-btn display-btn"
            aria-expanded={panel}
            aria-controls="reader-display"
            onClick={() => setPanel((p) => !p)}
            title={t('read.display')}
          >
            <IconType />
            <span className="display-text">{t('read.display')}</span>
          </button>
        </div>
        {panel && (
          <div className="reader-panel" id="reader-display">
            <div className="panel-group">
              <span className="panel-label" id="size-label">{t('read.size')}</span>
              <div className="segmented" role="group" aria-labelledby="size-label">
                {SIZES.map((v, i) => (
                  <button
                    key={v}
                    type="button"
                    className={`a-${['sm', 'md', 'lg', 'xl'][i]}`}
                    aria-pressed={nearest(size) === v}
                    aria-label={t('read.sizeOption', { n: i + 1 })}
                    onClick={() => {
                      setSize(v);
                      storage.set('qsize', String(v));
                    }}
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
                    aria-checked={surface === sf}
                    className="surface-chip"
                    data-swatch={sf}
                    onClick={() => {
                      setSurface(sf);
                      storage.set('surface', sf);
                    }}
                  >
                    <span className="swatch-dot" aria-hidden="true" />
                    {t(`read.surface.${sf}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {colours && <TajwidLegend />}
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
          autoplay={autoplay}
          translation={translation}
          colours={colours}
          active={playback.active}
          onPlay={playback.start}
        />
      )}
      <nav className="pager">
        {n > 1 ? <Link className="btn ghost" to={`/lire/${n - 1}`}><IconArrowL /> {n - 1}</Link> : <span />}
        {n < 114 && <Link className="btn secondary" to={`/lire/${n + 1}`}>{n + 1} <IconArrowR /></Link>}
      </nav>
    </div>
  );
}
