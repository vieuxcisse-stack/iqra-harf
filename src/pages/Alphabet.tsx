import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { ALL_LETTERS } from '../content/letters';
import { LetterRow } from '../components/LetterCard';
import { AudioButton } from '../components/AudioButton';
import { letterAudio } from '../lib/audioIds';
import { IconArrowL, IconArrowR, IconX } from '../components/Icons';
import { useTitle } from '../lib/useTitle';
import { RECITERS } from '../content/reciters';
import { Reciter } from '../components/Reciter';

type Filter = 'all' | 'sun' | 'moon' | 'heavy';
const FILTERS: Filter[] = ['all', 'sun', 'moon', 'heavy'];

export function Alphabet() {
  const { t } = useI18n();
  useTitle(t('alphabet.title'));
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const letters = ALL_LETTERS.filter((l) =>
    filter === 'all' ? true : filter === 'heavy' ? l.heavy : l.id !== 'hamza' && (filter === 'sun' ? l.sun : !l.sun),
  );
  const current = open === null ? null : letters[open];

  const show = (i: number) => {
    setOpen(i);
    if (!dialog.current?.open) dialog.current?.showModal?.();
  };
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + letters.length) % letters.length));

  // Arrow keys move between letters while the sheet is open. Arabic reads right to left,
  // so the left arrow goes to the next letter.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') step(1);
      if (e.key === 'ArrowRight') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, letters.length]);

  return (
    <div className="container">
      <h1>{t('alphabet.title')}</h1>
      <p className="muted">{t('alphabet.intro')}</p>
      <div className="chips" role="group" aria-label={t('alphabet.filter')}>
        {FILTERS.map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {t(`alphabet.filter.${f}`)}
          </button>
        ))}
      </div>
      {RECITERS.contracted ? <Reciter names={[RECITERS.contracted]} /> : <p className="audio-note" role="note">{t('audio.soonNote')}</p>}
      <div className="letter-grid" style={{ direction: 'rtl' }}>
        {letters.map((l, i) => (
          <div key={l.id} className="letter-cell" style={{ direction: 'ltr' }}>
            <button type="button" className="letter-card" onClick={() => show(i)} aria-label={`${l.name} ${l.char}`}>
              <div className={`glyph ${l.heavy ? 'heavy' : ''}`} lang="ar">{l.char}</div>
              <div className="name">{l.name}</div>
              <div className="sound">/{l.sound}/</div>
              {l.heavy && <span className="badge accent">{t('letters.heavy')}</span>}
            </button>
            <AudioButton id={letterAudio(l.id)} className="letter-play" />
          </div>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="sheet"
        aria-label={current?.name}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <div className="sheet-body">
          <div className="sheet-head">
            <div className="btn-row">
              <button className="icon-btn" onClick={() => step(1)} aria-label={t('alphabet.next')}><IconArrowL /></button>
              <button className="icon-btn" onClick={() => step(-1)} aria-label={t('alphabet.prev')}><IconArrowR /></button>
            </div>
            {open !== null && <span className="pos">{t('alphabet.pos', { n: open + 1, total: letters.length })}</span>}
            <button className="icon-btn" onClick={() => dialog.current?.close()} aria-label={t('alphabet.close')}><IconX /></button>
          </div>
          {current && <LetterRow l={current} showForms />}
        </div>
      </dialog>
    </div>
  );
}
