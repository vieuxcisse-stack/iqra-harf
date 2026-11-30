import { useI18n } from '../i18n';
import type { L10n } from '../types';
import { IconMic } from './Icons';

/** "Recitation: <name>" credit, with the name highlighted. */
export function Reciter({ names }: { names: L10n[] }) {
  const { t, l } = useI18n();
  if (!names.length) return null;
  return (
    <p className="reciter">
      <IconMic />
      <span>
        {t('audio.byLabel')} <strong>{[...new Set(names.map(l))].join(', ')}</strong>
      </span>
    </p>
  );
}
