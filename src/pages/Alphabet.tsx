import { useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { ALL_LETTERS, type Letter } from '../content/letters';
import { LetterRow } from '../components/LetterCard';
import { AudioButton } from '../components/AudioButton';
import { letterAudio } from '../lib/audioIds';
import { IconX } from '../components/Icons';
import { useTitle } from '../lib/useTitle';
import { RECITERS } from '../content/reciters';
import { Reciter } from '../components/Reciter';

export function Alphabet() {
  const { t } = useI18n();
  useTitle(t('alphabet.title'));
  const [open, setOpen] = useState<Letter | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const show = (l: Letter) => {
    setOpen(l);
    dialog.current?.showModal?.();
  };

  return (
    <div className="container">
      <h1>{t('alphabet.title')}</h1>
      <p className="muted">{t('alphabet.intro')}</p>
      {RECITERS.contracted && <Reciter names={[RECITERS.contracted]} />}
      <div className="letter-grid" style={{ direction: 'rtl' }}>
        {ALL_LETTERS.map((l) => (
          <div key={l.id} style={{ position: 'relative', direction: 'ltr' }}>
            <button type="button" className="letter-card" onClick={() => show(l)} aria-label={`${l.name} ${l.char}`}>
              <div className={`glyph ${l.heavy ? 'heavy' : ''}`} lang="ar">{l.char}</div>
              <div className="name">{l.name}</div>
              <div className="sound">/{l.sound}/</div>
            </button>
            <AudioButton id={letterAudio(l.id)} className="letter-play" />
          </div>
        ))}
      </div>
      <dialog ref={dialog} className="sheet" onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <div className="sheet-body">
          <div className="sheet-head">
            <button className="icon-btn" onClick={() => dialog.current?.close()} aria-label={t('alphabet.close')}><IconX /></button>
          </div>
          {open && <LetterRow l={open} showForms />}
        </div>
      </dialog>
    </div>
  );
}
