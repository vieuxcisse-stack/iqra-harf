import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useSurahIndex } from '../lib/quran';
import { SurahText } from '../components/SurahText';
import { TajwidLegend } from '../components/TajwidText';
import { storage } from '../lib/storage';
import { useTitle } from '../lib/useTitle';
import { NotFound } from './NotFound';
import { IconArrowL, IconArrowR } from '../components/Icons';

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

export function ReadSurah() {
  const { n: raw } = useParams();
  const n = Number(raw);
  const { t, lang } = useI18n();
  const { data } = useSurahIndex();
  const info = data?.find((s) => s.n === n);
  const [size, setSize] = useState(() => Number(storage.get('qsize')) || 2);
  const [colours, setColours] = useState(() => storage.get('tajwid') !== 'off');
  useTitle(info ? info.tr : t('read.title'));

  if (!Number.isInteger(n) || n < 1 || n > 114) return <NotFound />;

  return (
    <div className="container narrow" style={{ ['--qsize' as string]: `${size}rem` }}>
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
        <div className="segmented" role="group" aria-label={t('read.size')}>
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
        <label className="toggle">
          <input
            type="checkbox"
            role="switch"
            checked={colours}
            onChange={(e) => {
              setColours(e.target.checked);
              storage.set('tajwid', e.target.checked ? 'on' : 'off');
            }}
          />
          {t('read.colours')}
        </label>
      </div>
      {colours && <TajwidLegend />}
      <SurahText n={n} colours={colours} />
      <nav className="pager">
        {n > 1 ? <Link className="btn ghost" to={`/lire/${n - 1}`}><IconArrowL /> {n - 1}</Link> : <span />}
        {n < 114 && <Link className="btn secondary" to={`/lire/${n + 1}`}>{n + 1} <IconArrowR /></Link>}
      </nav>
    </div>
  );
}
