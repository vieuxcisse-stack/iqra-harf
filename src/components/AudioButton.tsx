import { useI18n } from '../i18n';
import { useAudio } from '../lib/audio';
import { reciterOf } from '../content/reciters';
import { IconMute, IconPause, IconPlay } from './Icons';

export function AudioButton({ id, label, className = '' }: { id?: string; label?: string; className?: string }) {
  const { t, l } = useI18n();
  const { url, playing, toggle } = useAudio(id);
  const reciter = reciterOf(id);
  // e.g. "Listen to the verse · Sheikh ʿAlī al-Ḥudhayfī", so the reciter is named on every player.
  const title = url ? [label ?? t('audio.play'), reciter && l(reciter)].filter(Boolean).join(' · ') : t('audio.missing');
  return (
    <button
      type="button"
      className={`play ${playing ? 'playing' : ''} ${className}`}
      onClick={(e) => {
        e.stopPropagation();
        toggle();
      }}
      disabled={!url}
      aria-label={title}
      title={title}
    >
      {!url ? <IconMute /> : playing ? <IconPause /> : <IconPlay />}
    </button>
  );
}
