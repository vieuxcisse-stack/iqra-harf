import { letter } from './letters';

export type Vowel = 'a' | 'i' | 'u' | 'an' | 'in' | 'un' | 'sukun';

export const MARK: Record<Vowel, string> = {
  a: 'َ', // fatḥa
  i: 'ِ', // kasra
  u: 'ُ', // ḍamma
  an: 'ً', // tanwīn al-fatḥ
  in: 'ٍ', // tanwīn al-kasr
  un: 'ٌ', // tanwīn aḍ-ḍamm
  sukun: 'ۡ', // sukūn as written in the Madinah muṣḥaf
};

/** Builds a drill syllable such as بَ (ba). Not Qur'anic text. */
export function syllable(letterId: string, v: Vowel): { ar: string; tr: string; audio: string } {
  const l = letter(letterId);
  let base = l.char;
  let sound = l.sound;
  if (l.id === 'alif' || l.id === 'hamza') {
    base = v === 'i' || v === 'in' ? 'إ' : 'أ';
    sound = 'ʾ';
  }
  let ar = base + MARK[v];
  // Tanwīn al-fatḥ is followed by an alif in writing (except after hamza and tāʾ marbūṭa).
  if (v === 'an') ar += 'ا';
  const vowelSound: Record<Vowel, string> = { a: 'a', i: 'i', u: 'u', an: 'an', in: 'in', un: 'un', sukun: '' };
  const tr = v === 'sukun' ? sound : sound + vowelSound[v];
  // For sukūn, a drill needs a vowel before it: أَبۡ (ab).
  if (v === 'sukun') return { ar: 'أَ' + ar, tr: 'a' + sound, audio: `syl.${l.id}.sukun` };
  return { ar, tr, audio: `syl.${l.id}.${v}` };
}
