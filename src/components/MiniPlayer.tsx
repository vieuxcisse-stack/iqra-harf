import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import * as recitation from '../lib/recitation';
import { useBookmark, useRecitation } from '../lib/recitation';
import { useSurahIndex } from '../lib/quran';
import { IconNext, IconPause, IconPlay, IconX } from './Icons';
import { Reciter } from './Reciter';
import { RECITERS } from '../content/reciters';
import { storage } from '../lib/storage';

/**
 * Slim bar that keeps the recitation within reach on every page except the reader of the surah
 * being recited (which has its own toolbar).
 */
export function MiniPlayer() {
  const { t } = useI18n();
  const rec = useRecitation();
  const { pathname } = useLocation();
  const { data } = useSurahIndex();
  if (!rec || rec.mode === 'single' || pathname === `/lire/${rec.surah}`) return null;
  const info = data?.[rec.surah - 1];
  const total = info?.ayahs ?? rec.total;
  return (
    <>
      <div className="mini-spacer" aria-hidden="true" />
      <section className="mini-player" aria-label={t('player.label')}>
        <button
          type="button"
          className={`play ${rec.playing ? 'playing' : ''}`}
          onClick={recitation.toggle}
          aria-label={rec.playing ? t('read.pause') : t('player.play')}
          title={rec.playing ? t('read.pause') : t('player.play')}
        >
          {rec.playing ? <IconPause /> : <IconPlay />}
        </button>
        <div className="mini-text">
          <Link to={`/lire/${rec.surah}`} className="mini-title">
            {info?.tr ?? rec.surah}
            <span className="mini-place">{t('read.verseOf', { n: rec.ayah, total })}</span>
            {rec.mode === 'quran' && <span className="mini-mode">{t('read.wholeQuranShort')}</span>}
          </Link>
          <Reciter names={[RECITERS.kfgqpc]} />
        </div>
        <button type="button" className="icon-btn mini-next" onClick={recitation.next} aria-label={t('player.next')} title={t('player.next')}>
          <IconNext />
        </button>
        <button type="button" className="icon-btn mini-close" onClick={recitation.close} aria-label={t('player.close')} title={t('player.close')}>
          <IconX />
        </button>
      </section>
    </>
  );
}

export function ago(at: number, lang: 'fr' | 'en', justNow: string) {
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  const min = Math.round((at - Date.now()) / 60000);
  if (min > -1) return justNow;
  if (Math.abs(min) < 60) return rtf.format(min, 'minute');
  const h = Math.round(min / 60);
  if (Math.abs(h) < 24) return rtf.format(h, 'hour');
  return rtf.format(Math.round(h / 24), 'day');
}

/** "Resume recitation" card on the Read page, from the listening bookmark (not lesson progress). */
export function ResumeCard({ fallback = null }: { fallback?: ReactNode } = {}) {
  const { t, lang } = useI18n();
  const rec = useRecitation();
  const bookmark = useBookmark();
  const { data } = useSurahIndex();
  const navigate = useNavigate();
  const [, tick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => tick((x) => x + 1), 60000);
    return () => window.clearInterval(id);
  }, []);
  if (rec?.playing) return null;
  if (!bookmark) return <>{fallback}</>;
  const info = data?.[bookmark.surah - 1];
  return (
    <section className="resume-card" aria-labelledby="resume-title">
      <div>
        <h2 id="resume-title">{t('player.resumeTitle')}</h2>
        <p>
          {info?.tr ?? bookmark.surah}, {t('read.verseOf', { n: bookmark.ayah, total: info?.ayahs ?? '…' })}
          {bookmark.mode === 'quran' && <> · {t('read.wholeQuranShort')}</>} · {ago(bookmark.at, lang, t('player.justNow'))}
        </p>
      </div>
      <div className="resume-actions">
        <button
          type="button"
          className="btn"
          onClick={() => {
            // A continuous session resumes in a reader set up for it.
            storage.set('autoplay', 'on');
            storage.set('wholeQuran', bookmark.mode === 'quran' ? 'on' : 'off');
            if (rec) void recitation.resume();
            else void recitation.start(bookmark.surah, bookmark.ayah, bookmark.mode);
            navigate(`/lire/${bookmark.surah}`);
          }}
        >
          <IconPlay /> {t('player.resume')}
        </button>
        <button type="button" className="icon-btn" onClick={recitation.clearBookmark} aria-label={t('player.forget')} title={t('player.forget')}>
          <IconX />
        </button>
      </div>
    </section>
  );
}
