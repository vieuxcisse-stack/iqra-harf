import { useI18n } from '../i18n';
import { useAudio } from '../lib/audio';
import { IconMute, IconPause, IconPlay } from './Icons';

export function AudioButton({ id, label, className = '' }: { id?: string; label?: string; className?: string }) {
  const { t } = useI18n();
  const { url, playing, toggle } = useAudio(id);
  const title = url ? (label ?? t('audio.play')) : t('audio.missing');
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
