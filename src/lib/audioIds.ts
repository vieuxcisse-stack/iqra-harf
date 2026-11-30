import type { AyahRef, Example } from '../types';

export const letterAudio = (letterId: string) => `letter.${letterId}`;
export const ayahAudio = (ref: AyahRef | `${number}:${number}`) => {
  const [s, a] = ref.split(':');
  return `ayah.${s}.${a}`;
};
/**
 * Word-level clip for a Qur'anic example: a segment of the verse recitation. The id carries
 * the Arabic text itself, which is quoted verbatim from the verse.
 */
export const wordAudio = (ref: string, ar: string) => {
  const [s, a] = ref.split(':');
  return `word.${s}.${a}.${ar}`;
};
export const exampleAudio = (e: Example) => e.audio ?? (e.ref ? wordAudio(e.ref, e.ar) : undefined);
