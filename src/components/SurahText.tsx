import { useI18n } from '../i18n';
import { ayahAudio } from '../lib/audioIds';
import { arabicNumber, showsBasmala, useSurah } from '../lib/quran';
import { AudioButton } from './AudioButton';
import { RECITERS } from '../content/reciters';
import { Reciter } from './Reciter';
import { TajwidText } from './TajwidText';

export function SurahText({ n, colours = false }: { n: number; colours?: boolean }) {
  const { t } = useI18n();
  const { data, error, retry } = useSurah(n);
  if (error)
    return (
      <div className="card" role="alert">
        <p>{t('read.error')}</p>
        <button className="btn secondary" onClick={retry} aria-label={t('quiz.retry')}>↻</button>
      </div>
    );
  if (!data) return <p className="muted">{t('read.loading')}</p>;
  return (
    <div className="mushaf">
      <Reciter names={[RECITERS.kfgqpc]} />
      {showsBasmala(n) && <div className="bismillah" lang="ar">{t('read.bismillah')}</div>}
      {data.map((text, i) => (
        <div className="ayah" key={i}>
          <AudioButton id={ayahAudio(`${n}:${i + 1}`)} label={t('audio.ayah')} />
          <p className="ar" lang="ar" translate="no" style={{ margin: 0 }}>
            {colours ? <TajwidText text={text} /> : text} <span className="ayah-num" aria-label={`${i + 1}`}>{arabicNumber(i + 1)}</span>
          </p>
        </div>
      ))}
    </div>
  );
}
