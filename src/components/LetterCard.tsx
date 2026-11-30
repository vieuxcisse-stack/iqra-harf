import { useI18n } from '../i18n';
import { forms, MAKHRAJ_LABEL, type Letter } from '../content/letters';
import { letterAudio } from '../lib/audioIds';
import { AudioButton } from './AudioButton';
import { RichText } from './RichText';

export function LetterTags({ l }: { l: Letter }) {
  const { t } = useI18n();
  return (
    <div className="tags">
      {l.heavy && <span className="badge accent">{t('letters.heavy')}</span>}
      {l.qalqala && <span className="badge">{t('letters.qalqala')}</span>}
      {l.nonJoining && <span className="badge">{t('letters.nonJoining')}</span>}
      {l.id !== 'hamza' && <span className="badge">{l.sun ? t('letters.sun') : t('letters.moon')}</span>}
    </div>
  );
}

export function Forms({ l }: { l: Letter }) {
  const { t } = useI18n();
  const f = forms(l);
  const items: [string, string][] = [
    [f.isolated, t('letters.isolated')],
    [f.initial, t('letters.initial')],
    [f.medial, t('letters.medial')],
    [f.final, t('letters.final')],
  ];
  return (
    <div className="forms" aria-label={t('letters.forms')}>
      {items.map(([g, label]) => (
        <div key={label}>
          <span className="ar" lang="ar">{g}</span>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}

/** Full description of a letter: used in lessons and in the alphabet dialog. */
export function LetterRow({ l, showForms = false }: { l: Letter; showForms?: boolean }) {
  const { t, l: tr } = useI18n();
  return (
    <div className="letter-row">
      <div className="glyph ar" lang="ar">{l.char}</div>
      <div>
        <h3>
          <span>{l.name}</span>
          <span className="ar muted" lang="ar" style={{ fontSize: '1.3rem' }}>{l.nameAr}</span>
          <span className="muted" style={{ fontWeight: 400 }}>/{l.sound}/</span>
          <AudioButton id={letterAudio(l.id)} />
        </h3>
        <p><RichText text={tr(l.hint)} /></p>
        <p className="muted" style={{ fontSize: '0.9rem' }}>
          <strong>{t('letters.place')}</strong> <RichText text={tr(l.place)} /> · {tr(MAKHRAJ_LABEL[l.makhraj])}
        </p>
        <LetterTags l={l} />
        {showForms && <Forms l={l} />}
      </div>
    </div>
  );
}
