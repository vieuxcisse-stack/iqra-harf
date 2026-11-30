import type { Block, L10n, Unit } from '../../types';
import { t } from '../helpers';
import { LETTERS } from '../letters';
import { syllable, type Vowel } from '../syllables';

const ALL = LETTERS.map((l) => l.id);
const NO_ALIF = ALL.filter((id) => id !== 'alif');

/** A grid of drill syllables, 7 per row, in alphabetical order. */
export function syllableGrid(letters: string[], vowels: Vowel[], title?: L10n): Block {
  const cells = letters.flatMap((id) => vowels.map((v) => syllable(id, v)));
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return { kind: 'syllables', rows, title };
}

export const unit3: Unit = {
  id: 'vowels',
  title: t('Les voyelles brèves', 'Short vowels'),
  summary: t('Fatḥa, kasra et ḍamma : donner une voix aux lettres.', 'Fatḥa, kasra and ḍamma: giving the letters a voice.'),
  lessons: [
    {
      id: 'vowels-1',
      emblem: 'بَ',
      minutes: 8,
      title: t('La fatḥa : « a »', 'Fatḥa: "a"'),
      summary: t('Un petit trait au-dessus de la lettre.', 'A small stroke above the letter.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Les lettres arabes sont des consonnes. Pour les lire, on leur ajoute de petits signes appelés ḥarakāt. Le premier est la fatḥa, un petit trait penché au-dessus de la lettre : َ. Elle donne le son « a ». ب avec une fatḥa se lit « ba ».",
            'Arabic letters are consonants. To read them, small signs called ḥarakāt are added. The first is fatḥa, a small slanted stroke above the letter: َ. It gives an "a" sound. ب with a fatḥa reads "ba".',
          ),
        },
        {
          kind: 'tip',
          body: t(
            "Après une lettre lourde (خ ص ض ط ظ غ ق), la fatḥa s'assombrit et tire vers le « o » : قَ se dit avec la bouche pleine. Après une lettre légère, elle reste claire : كَ.",
            'After a heavy letter (خ ص ض ط ظ غ ق), fatḥa darkens towards "o": قَ is said with a full mouth. After a light letter it stays bright: كَ.',
          ),
        },
        syllableGrid(NO_ALIF, ['a'], t('Lisez chaque ligne de droite à gauche', 'Read each row from right to left')),
      ],
      quiz: { kind: 'syllables', letters: NO_ALIF, vowels: ['a'], count: 8 },
    },
    {
      id: 'vowels-2',
      emblem: 'بِ',
      minutes: 8,
      title: t('La kasra : « i »', 'Kasra: "i"'),
      summary: t('Un petit trait sous la lettre.', 'A small stroke below the letter.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            'La kasra est le même petit trait, mais placé sous la lettre : ِ. Elle donne le son « i ». بِ se lit « bi ». Pour bien la prononcer, abaissez légèrement la mâchoire sans arrondir les lèvres.',
            'Kasra is the same small stroke, placed below the letter: ِ. It gives an "i" sound. بِ reads "bi". To say it well, lower the jaw slightly without rounding the lips.',
          ),
        },
        syllableGrid(NO_ALIF, ['i'], t('Lisez chaque ligne de droite à gauche', 'Read each row from right to left')),
      ],
      quiz: { kind: 'syllables', letters: NO_ALIF, vowels: ['a', 'i'], count: 8 },
    },
    {
      id: 'vowels-3',
      emblem: 'بُ',
      minutes: 8,
      title: t('La ḍamma : « ou »', 'Ḍamma: "u"'),
      summary: t('Un petit wāw au-dessus de la lettre.', 'A small wāw above the letter.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            'La ḍamma ressemble à un tout petit و posé au-dessus de la lettre : ُ. Elle donne le son « ou » bref. بُ se lit « bou ». Arrondissez bien les lèvres, sans traîner.',
            'Ḍamma looks like a tiny و sitting above the letter: ُ. It gives a short "u" sound, as in "put". بُ reads "bu". Round the lips fully, without dragging the sound.',
          ),
        },
        syllableGrid(NO_ALIF, ['u'], t('Lisez chaque ligne de droite à gauche', 'Read each row from right to left')),
      ],
      quiz: { kind: 'syllables', letters: NO_ALIF, vowels: ['a', 'i', 'u'], count: 8 },
    },
    {
      id: 'vowels-4',
      emblem: 'خَلَقَ',
      minutes: 10,
      title: t('Vos premiers mots du Coran', 'Your first words from the Qur\'an'),
      summary: t('Lire des mots entiers avec les trois voyelles.', 'Reading whole words with all three vowels.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            'Vous connaissez maintenant les trois voyelles brèves. Lisez chaque lettre avec sa voyelle, puis enchaînez sans pause. Tous les mots ci-dessous viennent du Coran ; la référence indique la sourate et le verset.',
            'You now know all three short vowels. Read each letter with its vowel, then join them without pausing. All the words below come from the Qur\'an; the reference gives the surah and verse.',
          ),
        },
        syllableGrid(['ba', 'ta', 'kaf', 'qaf', 'sad', 'ayn', 'ha'], ['a', 'i', 'u']),
        {
          kind: 'examples',
          title: t('Lisez ces mots', 'Read these words'),
          size: 'lg',
          items: [
            { ar: 'خَلَقَ', tr: 'khalaqa', ref: '113:2' },
            { ar: 'حَسَدَ', tr: 'ḥasada', ref: '113:5' },
            { ar: 'وَقَبَ', tr: 'waqaba', ref: '113:3' },
            { ar: 'كَسَبَ', tr: 'kasaba', ref: '111:2' },
            { ar: 'فَعَلَ', tr: 'faʿala', ref: '105:1' },
            { ar: 'جَمَعَ', tr: 'jamaʿa', ref: '104:2' },
            { ar: 'مَلِكِ', tr: 'maliki', ref: '114:2' },
          ],
        },
      ],
      quiz: { kind: 'syllables', letters: NO_ALIF, vowels: ['a', 'i', 'u'], count: 10 },
    },
  ],
};
