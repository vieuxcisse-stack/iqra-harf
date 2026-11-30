import type { L10n } from '../types';

/**
 * Who recites each kind of audio, shown next to the players and on the About page.
 * `contracted` stays null until the letters-and-syllables reciter is confirmed: fill in his
 * name here and it appears everywhere at once.
 */
export const RECITERS: { kfgqpc: L10n; contracted: L10n | null } = {
  kfgqpc: { fr: 'Cheikh ʿAlī al-Ḥudhayfī', en: 'Sheikh ʿAlī al-Ḥudhayfī' },
  contracted: null,
};

/** The reciter of a clip, from its id (verses and words: al-Ḥudhayfī; letters and syllables: contracted). */
export function reciterOf(clipId: string | undefined): L10n | null {
  if (!clipId) return null;
  if (clipId.startsWith('ayah.') || clipId.startsWith('word.')) return RECITERS.kfgqpc;
  if (clipId.startsWith('letter.') || clipId.startsWith('syl.')) return RECITERS.contracted;
  return null;
}
