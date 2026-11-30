import type { L10n } from '../types';

export type Makhraj = 'jawf' | 'halq' | 'lisan' | 'shafatan' | 'khayshum';

export type Letter = {
  id: string;
  char: string;
  /** Name of the letter in Arabic. */
  nameAr: string;
  /** Name of the letter in transliteration. */
  name: string;
  /** The consonant sound in transliteration. */
  sound: string;
  makhraj: Makhraj;
  /** Where the sound is made, in the learner's language. */
  place: L10n;
  /** How to pronounce it, with a comparison the learner already knows. */
  hint: L10n;
  /** Heavy letter (istiʿlāʾ): always pronounced with a full mouth. */
  heavy?: boolean;
  /** One of the five qalqala letters. */
  qalqala?: boolean;
  /** Does not join the letter that follows it. */
  nonJoining?: boolean;
  /** Sun letter: the lām of "al-" merges into it. */
  sun?: boolean;
};

export const LETTERS: Letter[] = [
  {
    id: 'alif', char: 'ا', nameAr: 'أَلِف', name: 'Alif', sound: 'ā', makhraj: 'jawf', nonJoining: true,
    place: { fr: 'Le vide de la bouche et de la gorge', en: 'The open space of the mouth and throat' },
    hint: {
      fr: "L'alif n'a pas de son propre : il porte une hamza ou allonge le « a » qui le précède.",
      en: 'Alif has no sound of its own: it carries a hamza or stretches the "a" before it.',
    },
  },
  {
    id: 'ba', char: 'ب', nameAr: 'بَاء', name: 'Bāʾ', sound: 'b', makhraj: 'shafatan', qalqala: true,
    place: { fr: 'Les deux lèvres qui se ferment', en: 'Both lips pressed together' },
    hint: { fr: 'Comme le « b » de « bateau ».', en: 'Like the "b" in "boat".' },
  },
  {
    id: 'ta', char: 'ت', nameAr: 'تَاء', name: 'Tāʾ', sound: 't', makhraj: 'lisan', sun: true,
    place: { fr: 'Le bout de la langue contre la racine des incisives du haut', en: 'Tongue tip against the roots of the upper front teeth' },
    hint: { fr: 'Un « t » léger, comme dans « tapis ».', en: 'A light "t", as in "tip" but without the puff of air.' },
  },
  {
    id: 'tha', char: 'ث', nameAr: 'ثَاء', name: 'Thāʾ', sound: 'th', makhraj: 'lisan', sun: true,
    place: { fr: 'Le bout de la langue sous le bord des incisives du haut', en: 'Tongue tip just under the edge of the upper front teeth' },
    hint: { fr: 'Le « th » anglais de « think » : la langue sort à peine entre les dents.', en: 'The "th" in "think": the tongue peeks out between the teeth.' },
  },
  {
    id: 'jim', char: 'ج', nameAr: 'جِيم', name: 'Jīm', sound: 'j', makhraj: 'lisan', qalqala: true,
    place: { fr: 'Le milieu de la langue contre le palais', en: 'Middle of the tongue against the roof of the mouth' },
    hint: { fr: 'Comme « dj » dans « Djibouti ».', en: 'Like the "j" in "jam".' },
  },
  {
    id: 'hha', char: 'ح', nameAr: 'حَاء', name: 'Ḥāʾ', sound: 'ḥ', makhraj: 'halq',
    place: { fr: 'Le milieu de la gorge', en: 'The middle of the throat' },
    hint: {
      fr: 'Un souffle serré au milieu de la gorge, comme quand on souffle sur des lunettes pour les nettoyer, mais plus resserré.',
      en: 'A tight breath from the middle of the throat, like fogging a mirror, but narrower.',
    },
  },
  {
    id: 'kha', char: 'خ', nameAr: 'خَاء', name: 'Khāʾ', sound: 'kh', makhraj: 'halq', heavy: true,
    place: { fr: 'Le haut de la gorge, près de la bouche', en: 'The top of the throat, nearest the mouth' },
    hint: { fr: 'Comme la « jota » espagnole, ou un « r » raclé très fort.', en: 'Like the "ch" in Scottish "loch".' },
  },
  {
    id: 'dal', char: 'د', nameAr: 'دَال', name: 'Dāl', sound: 'd', makhraj: 'lisan', qalqala: true, nonJoining: true, sun: true,
    place: { fr: 'Le bout de la langue contre la racine des incisives du haut', en: 'Tongue tip against the roots of the upper front teeth' },
    hint: { fr: 'Comme le « d » de « dent ».', en: 'Like the "d" in "door".' },
  },
  {
    id: 'dhal', char: 'ذ', nameAr: 'ذَال', name: 'Dhāl', sound: 'dh', makhraj: 'lisan', nonJoining: true, sun: true,
    place: { fr: 'Le bout de la langue sous le bord des incisives du haut', en: 'Tongue tip just under the edge of the upper front teeth' },
    hint: { fr: 'Le « th » anglais de « this », un son vibrant.', en: 'The "th" in "this", a buzzing sound.' },
  },
  {
    id: 'ra', char: 'ر', nameAr: 'رَاء', name: 'Rāʾ', sound: 'r', makhraj: 'lisan', nonJoining: true, sun: true,
    place: { fr: 'Le bout de la langue, un peu en arrière, vers le palais', en: 'Tongue tip, slightly further back, towards the palate' },
    hint: { fr: 'Un « r » roulé, mais une seule frappe de la langue.', en: 'A tapped "r", as in Spanish "pero": one flick of the tongue.' },
  },
  {
    id: 'zay', char: 'ز', nameAr: 'زَاي', name: 'Zāy', sound: 'z', makhraj: 'lisan', nonJoining: true, sun: true,
    place: { fr: 'Le bout de la langue près des incisives du bas', en: 'Tongue tip near the lower front teeth' },
    hint: { fr: 'Comme le « z » de « zèbre ».', en: 'Like the "z" in "zoo".' },
  },
  {
    id: 'sin', char: 'س', nameAr: 'سِين', name: 'Sīn', sound: 's', makhraj: 'lisan', sun: true,
    place: { fr: 'Le bout de la langue près des incisives du bas', en: 'Tongue tip near the lower front teeth' },
    hint: { fr: 'Comme le « s » de « soleil ».', en: 'Like the "s" in "sun".' },
  },
  {
    id: 'shin', char: 'ش', nameAr: 'شِين', name: 'Shīn', sound: 'sh', makhraj: 'lisan', sun: true,
    place: { fr: 'Le milieu de la langue contre le palais', en: 'Middle of the tongue against the roof of the mouth' },
    hint: { fr: 'Comme le « ch » de « chat ».', en: 'Like the "sh" in "ship".' },
  },
  {
    id: 'sad', char: 'ص', nameAr: 'صَاد', name: 'Ṣād', sound: 'ṣ', makhraj: 'lisan', heavy: true, sun: true,
    place: { fr: 'Le bout de la langue près des incisives du bas, le dos de la langue relevé', en: 'Tongue tip near the lower front teeth, back of the tongue raised' },
    hint: { fr: 'Un « s » épais, la bouche pleine, comme si l\'on disait « sô ».', en: 'A thick "s" with a full mouth, as if saying "saw" deeply.' },
  },
  {
    id: 'dad', char: 'ض', nameAr: 'ضَاد', name: 'Ḍād', sound: 'ḍ', makhraj: 'lisan', heavy: true, sun: true,
    place: { fr: 'Le bord de la langue contre les molaires du haut', en: 'The side of the tongue against the upper molars' },
    hint: {
      fr: 'Un « d » lourd et prolongé, produit par le côté de la langue. C\'est la lettre la plus propre à l\'arabe.',
      en: 'A heavy, drawn-out "d" made with the side of the tongue. It is the letter most unique to Arabic.',
    },
  },
  {
    id: 'tta', char: 'ط', nameAr: 'طَاء', name: 'Ṭāʾ', sound: 'ṭ', makhraj: 'lisan', heavy: true, qalqala: true, sun: true,
    place: { fr: 'Le bout de la langue contre la racine des incisives du haut, le dos relevé', en: 'Tongue tip against the roots of the upper teeth, back of the tongue raised' },
    hint: { fr: 'Un « t » lourd et plein.', en: 'A heavy, full "t".' },
  },
  {
    id: 'zza', char: 'ظ', nameAr: 'ظَاء', name: 'Ẓāʾ', sound: 'ẓ', makhraj: 'lisan', heavy: true, sun: true,
    place: { fr: 'Le bout de la langue sous le bord des incisives du haut, le dos relevé', en: 'Tongue tip under the edge of the upper teeth, back of the tongue raised' },
    hint: { fr: 'Le son de ذ, mais lourd et la bouche pleine.', en: 'The sound of ذ, but heavy with a full mouth.' },
  },
  {
    id: 'ayn', char: 'ع', nameAr: 'عَيۡن', name: 'ʿAyn', sound: 'ʿ', makhraj: 'halq',
    place: { fr: 'Le milieu de la gorge', en: 'The middle of the throat' },
    hint: {
      fr: 'Un son serré au milieu de la gorge, sans équivalent en français. Écoutez et imitez.',
      en: 'A squeezed sound from the middle of the throat, with no English equivalent. Listen and imitate.',
    },
  },
  {
    id: 'ghayn', char: 'غ', nameAr: 'غَيۡن', name: 'Ghayn', sound: 'gh', makhraj: 'halq', heavy: true,
    place: { fr: 'Le haut de la gorge, près de la bouche', en: 'The top of the throat, nearest the mouth' },
    hint: { fr: 'Comme le « r » parisien de « Paris », raclé.', en: 'Like a gargled French "r".' },
  },
  {
    id: 'fa', char: 'ف', nameAr: 'فَاء', name: 'Fāʾ', sound: 'f', makhraj: 'shafatan',
    place: { fr: 'Le bout des incisives du haut sur l\'intérieur de la lèvre du bas', en: 'Upper front teeth on the inside of the lower lip' },
    hint: { fr: 'Comme le « f » de « fleur ».', en: 'Like the "f" in "fish".' },
  },
  {
    id: 'qaf', char: 'ق', nameAr: 'قَاف', name: 'Qāf', sound: 'q', makhraj: 'lisan', heavy: true, qalqala: true,
    place: { fr: 'L\'arrière de la langue contre le voile du palais', en: 'The very back of the tongue against the soft palate' },
    hint: { fr: 'Un « k » profond, pris au fond de la bouche.', en: 'A deep "k" made at the very back of the mouth.' },
  },
  {
    id: 'kaf', char: 'ك', nameAr: 'كَاف', name: 'Kāf', sound: 'k', makhraj: 'lisan',
    place: { fr: 'L\'arrière de la langue, un peu plus en avant que le ق', en: 'Back of the tongue, a little further forward than ق' },
    hint: { fr: 'Comme le « k » de « kilo ».', en: 'Like the "k" in "kite".' },
  },
  {
    id: 'lam', char: 'ل', nameAr: 'لَام', name: 'Lām', sound: 'l', makhraj: 'lisan', sun: true,
    place: { fr: 'Le bord avant de la langue contre le haut des gencives', en: 'Front edges of the tongue against the upper gums' },
    hint: { fr: 'Comme le « l » de « lune ».', en: 'Like the "l" in "leaf".' },
  },
  {
    id: 'mim', char: 'م', nameAr: 'مِيم', name: 'Mīm', sound: 'm', makhraj: 'shafatan',
    place: { fr: 'Les deux lèvres, avec un passage par le nez', en: 'Both lips, with sound through the nose' },
    hint: { fr: 'Comme le « m » de « maman ».', en: 'Like the "m" in "moon".' },
  },
  {
    id: 'nun', char: 'ن', nameAr: 'نُون', name: 'Nūn', sound: 'n', makhraj: 'lisan', sun: true,
    place: { fr: 'Le bout de la langue contre les gencives du haut, avec un passage par le nez', en: 'Tongue tip against the upper gums, with sound through the nose' },
    hint: { fr: 'Comme le « n » de « nuit ».', en: 'Like the "n" in "night".' },
  },
  {
    id: 'ha', char: 'ه', nameAr: 'هَاء', name: 'Hāʾ', sound: 'h', makhraj: 'halq',
    place: { fr: 'Le fond de la gorge', en: 'The deepest part of the throat' },
    hint: { fr: 'Un « h » soufflé, comme en anglais « house ».', en: 'A breathed "h", as in "house".' },
  },
  {
    id: 'waw', char: 'و', nameAr: 'وَاو', name: 'Wāw', sound: 'w', makhraj: 'shafatan', nonJoining: true,
    place: { fr: 'Les deux lèvres arrondies', en: 'Both lips rounded' },
    hint: { fr: 'Comme le « w » de « week-end », ou « ou » quand il allonge un son.', en: 'Like the "w" in "water", or "oo" when it lengthens a sound.' },
  },
  {
    id: 'ya', char: 'ي', nameAr: 'يَاء', name: 'Yāʾ', sound: 'y', makhraj: 'lisan',
    place: { fr: 'Le milieu de la langue contre le palais', en: 'Middle of the tongue against the roof of the mouth' },
    hint: { fr: 'Comme le « y » de « yoga », ou « î » quand il allonge un son.', en: 'Like the "y" in "yes", or "ee" when it lengthens a sound.' },
  },
];

/** The hamza is not counted among the 28 letters but is learnt with them. */
export const HAMZA: Letter = {
  id: 'hamza', char: 'ء', nameAr: 'هَمۡزَة', name: 'Hamza', sound: 'ʾ', makhraj: 'halq',
  place: { fr: 'Le fond de la gorge', en: 'The deepest part of the throat' },
  hint: {
    fr: 'Un petit arrêt net de la voix, comme la coupure au milieu de « oh ! oh ! ».',
    en: 'A short catch in the voice, like the break in "uh-oh".',
  },
};

export const ALL_LETTERS: Letter[] = [...LETTERS, HAMZA];

const byId = new Map(ALL_LETTERS.map((l) => [l.id, l]));

export function letter(id: string): Letter {
  const l = byId.get(id);
  if (!l) throw new Error(`Unknown letter id: ${id}`);
  return l;
}

const ZWJ = '‍';

/** The four positional shapes of a letter, rendered with zero-width joiners. */
export function forms(l: Letter): { isolated: string; initial: string; medial: string; final: string } {
  if (l.id === 'hamza') return { isolated: l.char, initial: l.char, medial: l.char, final: l.char };
  return {
    isolated: l.char,
    initial: l.nonJoining ? l.char : l.char + ZWJ,
    medial: l.nonJoining ? ZWJ + l.char : ZWJ + l.char + ZWJ,
    final: ZWJ + l.char,
  };
}

export const MAKHRAJ_LABEL: Record<Makhraj, L10n> = {
  jawf: { fr: 'Le vide intérieur (al-jawf)', en: 'The inner cavity (al-jawf)' },
  halq: { fr: 'La gorge (al-ḥalq)', en: 'The throat (al-ḥalq)' },
  lisan: { fr: 'La langue (al-lisān)', en: 'The tongue (al-lisān)' },
  shafatan: { fr: 'Les lèvres (ash-shafatān)', en: 'The lips (ash-shafatān)' },
  khayshum: { fr: 'Le nez (al-khayshūm)', en: 'The nose (al-khayshūm)' },
};
