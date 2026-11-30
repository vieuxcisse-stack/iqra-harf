import type { AyahRef, L10n } from '../types';
import { t } from './helpers';

/**
 * The Tajwīd rules card library (/tajwid). Ḥafṣ ʿan ʿĀṣim, by way of ash-Shāṭibiyya, as printed in the
 * Madinah muṣḥaf.
 *
 * Every example is copied verbatim from the app's own muṣḥaf text (public/data/quran), and
 * tests/tajwid-rules.test.ts checks that each one is found in the verse it links to. Wording is
 * original. Before launch, a teacher with an ijāza should review these cards (see docs/CONTENT.md).
 */

export type Tier = 1 | 2 | 3;

/** Reader colour a card shares with the tajwīd colouring (see the --tj-* tokens in styles.css). */
export type RuleColour = 'madd' | 'ikhfa' | 'ghunna' | 'qalqala' | 'silent' | 'idgham' | 'iqlab' | 'izhar' | 'heavy';

export type RuleExample = {
  /** Verse the text is taken from: the "See in surah" link opens it in the reader. */
  ref: AyahRef;
  /** Exactly as it appears in that verse (checked by tests). */
  ar: string;
  tr: string;
  note?: L10n;
  /** The example runs on into the next one, across the end of a verse. */
  joinNext?: boolean;
};

export type RuleCard = {
  n: number;
  slug: string;
  tier: Tier;
  /** Name of the rule in Arabic. */
  ar: string;
  title: L10n;
  /** Extra search terms: transliterated Arabic names, common spellings. */
  terms: string[];
  /** Duration pill. */
  hold: L10n;
  colour?: RuleColour;
  cue: { ar: string; text: L10n };
  rule: L10n;
  /** A short list under the rule (signs, checklist). */
  list?: { ar?: string; text: L10n }[];
  more?: L10n;
  examples: RuleExample[];
};

const x = (ref: AyahRef, ar: string, tr: string, note?: L10n, joinNext?: boolean): RuleExample => ({ ref, ar, tr, note, joinNext });

const NO_HOLD = t('Sans tenue', 'No hold');
const C2 = t('2 temps', '2 counts');
const C246 = t('2, 4 ou 6 temps', '2, 4 or 6 counts');

export const TIERS: { tier: Tier; title: L10n; summary: L10n }[] = [
  {
    tier: 1,
    title: t('Essentiel', 'Essential'),
    summary: t('Commencer, relier, s\'arrêter, le nūn et le mīm, la ghunna.', 'Starting, joining, stopping, nūn and mīm, ghunna.'),
  },
  {
    tier: 2,
    title: t('Lecteur confirmé', 'Core reader'),
    summary: t('Qalqala, les madd, les lettres épaisses et les signes de pause.', 'Qalqala, the madds, heavy letters and stop signs.'),
  },
  {
    tier: 3,
    title: t('Pour aller plus loin', 'Deep dive'),
    summary: t('Lettres détachées, alifs particuliers, sakt et marques propres à Ḥafṣ.', 'Disjointed letters, special alifs, sakt and marks unique to Ḥafṣ.'),
  },
];

export const RULE_CARDS: RuleCard[] = [
  // Tier 1: Essential
  {
    n: 1,
    slug: 'hamzat-al-wasl',
    tier: 1,
    ar: 'هَمۡزَةُ ٱلۡوَصۡلِ',
    title: t("Hamzat al-waṣl, l'alif de liaison", 'Hamzat al-waṣl, the joining alif'),
    terms: ['hamzat al-wasl', 'hamza wasl', 'wasla', 'alif wasla', 'liaison', 'joining'],
    hold: NO_HOLD,
    colour: 'silent',
    cue: {
      ar: 'ٱ',
      text: t(
        "Un alif coiffé d'une petite tête de ṣād (ٱ), toujours en début de mot.",
        'An alif with a small ṣād-shaped head on top (ٱ), always at the start of a word.',
      ),
    },
    rule: t(
      "Reliée au mot précédent, ٱ ne se prononce pas : on passe directement de la voyelle d'avant à la lettre suivante. Si vous commencez dessus, dites « a » pour l'article ٱلۡ, « ou » pour un verbe dont la troisième lettre porte une ḍamma, et « i » dans les autres cas.",
      'Joined to the word before, ٱ makes no sound: you slide straight from the previous vowel to the next letter. If you start on it, say "a" for the article ٱلۡ, "u" for a verb whose third letter has a ḍamma, and "i" everywhere else.',
    ),
    more: t(
      "Les quelques noms comme ٱسۡمُ ou ٱبۡنُ commencent par « i », pas par « a ». Certains verbes comme فَٱمۡشُواْ se lisent aussi avec « i » au début : la ḍamma de leur troisième lettre n'appartient pas à la forme de base.",
      'The handful of nouns such as ٱسۡمُ and ٱبۡنُ start with "i", not "a". A few verbs such as فَٱمۡشُواْ also start with "i", because the ḍamma on their third letter is not part of the base form.',
    ),
    examples: [
      x('96:1', 'ٱقۡرَأۡ', 'iqraʾ', t('Au début : la troisième lettre, ر, porte une fatḥa, donc « i ».', 'Starting: the third letter, ر, has a fatḥa, so "i".')),
      x('96:1', 'بِٱسۡمِ رَبِّكَ', 'bismi rabbika', t('Reliée : le ٱ de بِٱسۡمِ est muet.', 'Joined: the ٱ in بِٱسۡمِ is silent.')),
      x('5:23', 'ٱدۡخُلُواْ', 'udkhulū', t('Au début : la troisième lettre, خ, porte une ḍamma, donc « ou ».', 'Starting: the third letter, خ, has a ḍamma, so "u".')),
      x('1:2', 'ٱلۡحَمۡدُ', 'al-ḥamdu', t("Au début, sur l'article : « a ».", 'Starting on the article: "a".')),
    ],
  },
  {
    n: 2,
    slug: 'moon-sun-letters',
    tier: 1,
    ar: 'ٱللَّامُ ٱلۡقَمَرِيَّةُ وَٱلشَّمۡسِيَّةُ',
    title: t('Lettres lunaires et solaires', 'Moon and sun letters'),
    terms: ['lam qamariyya', 'lam shamsiyya', 'qamariyyah', 'shamsiyyah', 'lunaire', 'solaire', 'moon', 'sun', 'article', 'al'],
    hold: NO_HOLD,
    colour: 'silent',
    cue: {
      ar: 'ٱلۡقَ  ٱلشَّ',
      text: t(
        'Un sukūn sur le lām : on le prononce. Pas de signe sur le lām et une shadda sur la lettre suivante : on le saute.',
        'A sukūn on the lām: say it. No mark on the lām and a shadda on the next letter: skip it.',
      ),
    },
    rule: t(
      "Devant les 14 lettres lunaires, le lām de l'article se prononce nettement : al-qamar. Devant les 14 lettres solaires, il disparaît et la lettre suivante est doublée : ash-shams.",
      'Before the 14 moon letters, the lām of the article is said clearly: al-qamar. Before the 14 sun letters it disappears and the next letter is doubled: ash-shams.',
    ),
    list: [
      { ar: 'ء ب ج ح خ ع غ ف ق ك م و ه ي', text: t('Lettres lunaires', 'Moon letters') },
      { ar: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن', text: t('Lettres solaires', 'Sun letters') },
    ],
    examples: [
      x('91:1', 'وَٱلشَّمۡسِ', 'wash-shamsi', t('Solaire : le lām est muet, le ش est doublé.', 'Sun letter: the lām is silent and ش is doubled.')),
      x('91:2', 'وَٱلۡقَمَرِ', 'wal-qamari', t('Lunaire : le lām porte un sukūn et se prononce.', 'Moon letter: the lām has a sukūn and is said.')),
    ],
  },
  {
    n: 3,
    slug: 'silent-letters',
    tier: 1,
    ar: 'حُرُوفٌ تُكۡتَبُ وَلَا تُقۡرَأُ',
    title: t('Les lettres muettes', 'Silent letters'),
    terms: ['silent', 'muet', 'muette', 'sifr mustadir', 'round zero', 'zero rond', 'dagger alif', 'alif khanjariyya', 'salat'],
    hold: NO_HOLD,
    colour: 'silent',
    cue: {
      ar: 'ـُواْ',
      text: t(
        "Un petit zéro rond sur une lettre : elle s'écrit mais ne se lit jamais.",
        'A small round zero over a letter: it is written but never read.',
      ),
    },
    rule: t(
      "Sautez toute lettre qui porte le petit zéro rond, que vous vous arrêtiez ou non. Quand un wāw ou un yāʾ porte un petit alif vertical à la place d'une voyelle, lisez un « ā » long, comme dans aṣ-ṣalāh.",
      'Skip any letter that carries the small round zero, whether you stop or carry on. When a wāw or yāʾ carries a small upright alif instead of a vowel, read a long "ā", as in aṣ-ṣalāh.',
    ),
    more: t(
      "À ne pas confondre avec le zéro ovale et vertical posé sur un alif : celui-là se lit quand on s'arrête (fiche 21).",
      'Not the same as the upright oval zero over an alif: that one is read when you stop (card 21).',
    ),
    examples: [
      x('2:25', 'قَالُواْ', 'qālū', t("L'alif final est muet.", 'The final alif is silent.')),
      x('2:3', 'ٱلصَّلَوٰةَ', 'aṣ-ṣalāta', t('Le wāw au petit alif se lit « ā ».', 'The wāw with a small alif is read "ā".')),
      x('2:5', 'أُوْلَـٰٓئِكَ', 'ulāʾika', t('Le wāw après la première hamza est muet.', 'The wāw after the first hamza is silent.')),
    ],
  },
  {
    n: 4,
    slug: 'stopping-on-a-word',
    tier: 1,
    ar: 'ٱلۡوَقۡفُ عَلَىٰ أَوَاخِرِ ٱلۡكَلِمِ',
    title: t("S'arrêter en fin de mot", 'Stopping at the end of a word'),
    terms: ['waqf', 'stop', 'arret', 'pause', 'sukun', 'ta marbuta', 'tanwin', 'fathatan'],
    hold: NO_HOLD,
    cue: {
      ar: 'ـٗا  ـَةٍ',
      text: t(
        "La dernière voyelle du mot où vous vous arrêtez. Repérez la double fatḥa devant un alif et la tāʾ marbūṭa (ة).",
        'The last vowel of the word you stop on. Watch for a double fatḥa before an alif, and for tāʾ marbūṭa (ة).',
      ),
    },
    rule: t(
      "À l'arrêt, supprimez la voyelle brève ou le tanwīn final et fermez la lettre par un sukūn : nastaʿīn, et non nastaʿīnu. Deux cas à part : la double fatḥa devient un « ā » de 2 temps, et la tāʾ marbūṭa devient un « h » léger.",
      'When you stop, drop the final short vowel or tanwīn and close the letter with a sukūn: nastaʿīn, not nastaʿīnu. Two exceptions: a double fatḥa becomes an "ā" of 2 counts, and tāʾ marbūṭa becomes a soft "h".',
    ),
    examples: [
      x('1:5', 'نَسۡتَعِينُ', 'nastaʿīn', t('La ḍamma finale tombe.', 'The final ḍamma drops.')),
      x('110:2', 'أَفۡوَاجٗا', 'afwājā', t('La double fatḥa devient « ā ».', 'The double fatḥa becomes "ā".')),
      x('104:1', 'لُّمَزَةٍ', 'lumazah', t('La tāʾ marbūṭa devient « h ».', 'Tāʾ marbūṭa becomes "h".')),
    ],
  },
  {
    n: 5,
    slug: 'izhar',
    tier: 1,
    ar: 'ٱلۡإِظۡهَارُ ٱلۡحَلۡقِيُّ',
    title: t('Iẓhār, le nūn clair', 'Iẓhār, the clear nūn'),
    terms: ['izhar', 'idhar', 'izhaar', 'halqi', 'clair', 'clear', 'throat', 'gorge', 'nun sakina', 'tanwin'],
    hold: NO_HOLD,
    colour: 'izhar',
    cue: {
      ar: 'نۡ',
      text: t(
        "Un nūn avec un sukūn visible, ou un tanwīn aux deux traits superposés, suivi d'une lettre de la gorge.",
        'A nūn with a visible sukūn, or a tanwīn with its two strokes stacked, followed by a throat letter.',
      ),
    },
    rule: t(
      'Devant les six lettres de la gorge, ء ه ع ح غ خ, prononcez le nūn net, du bout de la langue, et enchaînez aussitôt, sans résonance nasale prolongée.',
      'Before the six throat letters, ء ه ع ح غ خ, say the nūn crisply with the tip of the tongue and move straight on, with no lingering nasal sound.',
    ),
    examples: [
      x('2:62', 'مَنۡ ءَامَنَ', 'man āmana', t('Nūn devant hamza.', 'Nūn before a hamza.')),
      x('73:20', 'مِّنۡ خَيۡرٖ', 'min khayrin', t('Nūn devant خ.', 'Nūn before خ.')),
    ],
  },
  {
    n: 6,
    slug: 'idgham',
    tier: 1,
    ar: 'ٱلۡإِدۡغَامُ',
    title: t('Idghām, fondre le nūn', 'Idghām, merging the nūn'),
    terms: ['idgham', 'idghaam', 'yarmalun', 'fusion', 'merge', 'bi ghunna', 'bila ghunna', 'avec ghunna', 'sans ghunna'],
    hold: t('0 ou 2 temps', '0 or 2 counts'),
    colour: 'idgham',
    cue: {
      ar: 'يَرۡمَلُونَ',
      text: t(
        "Un nūn sans sukūn, ou un tanwīn aux traits décalés, devant l'une des six lettres de يَرۡمَلُونَ.",
        'A nūn with no sukūn, or a tanwīn with staggered strokes, before one of the six letters of يَرۡمَلُونَ.',
      ),
    },
    rule: t(
      'Fondez le nūn dans la lettre suivante. Devant ي ن م و, gardez une résonance nasale de 2 temps ; devant ل et ر, la fusion est complète, sans résonance.',
      'Merge the nūn into the next letter. Before ي ن م و keep a nasal hum for 2 counts; before ل and ر the merge is complete, with no hum.',
    ),
    more: t(
      "À l'intérieur d'un même mot, pas de fusion : قِنۡوَانٞ et صِنۡوَانٞ gardent un nūn clair.",
      'Inside a single word there is no merging: قِنۡوَانٞ and صِنۡوَانٞ keep a clear nūn.',
    ),
    examples: [
      x('2:8', 'مَن يَقُولُ', 'may-yaqūlu', t('Avec ghunna, devant ي.', 'With ghunna, before ي.')),
      x('2:5', 'مِّن رَّبِّهِمۡۖ', 'mir-rabbihim', t('Sans ghunna, devant ر.', 'Without ghunna, before ر.')),
    ],
  },
  {
    n: 7,
    slug: 'iqlab',
    tier: 1,
    ar: 'ٱلۡإِقۡلَابُ',
    title: t('Iqlāb, le nūn devient mīm', 'Iqlāb, nūn turns into mīm'),
    terms: ['iqlab', 'iqlaab', 'qalb', 'small meem', 'petit mim', 'ba'],
    hold: C2,
    colour: 'iqlab',
    cue: {
      ar: 'ـنۢ بـ',
      text: t('Un petit mīm (ۢ) sur le nūn ou le tanwīn, juste avant ب.', 'A small mīm (ۢ) on the nūn or tanwīn, just before ب.'),
    },
    rule: t(
      'Dites un mīm à la place du nūn, les lèvres à peine fermées, et tenez la résonance nasale 2 temps avant de libérer le ب.',
      'Say a mīm instead of the nūn, with the lips closed lightly, and hold the nasal hum for 2 counts before releasing the ب.',
    ),
    examples: [
      x('2:27', 'مِنۢ بَعۡدِ', 'mim-baʿdi', t('Nūn devant ب.', 'Nūn before ب.')),
      x('22:61', 'سَمِيعُۢ بَصِيرٞ', 'samīʿum-baṣīr', t('Tanwīn devant ب.', 'Tanwīn before ب.')),
    ],
  },
  {
    n: 8,
    slug: 'ikhfa',
    tier: 1,
    ar: 'ٱلۡإِخۡفَاءُ',
    title: t('Ikhfāʾ, le nūn caché', 'Ikhfāʾ, the hidden nūn'),
    terms: ['ikhfa', 'ikhfaa', 'ikhfa haqiqi', 'cache', 'hidden', 'nasal'],
    hold: C2,
    colour: 'ikhfa',
    cue: {
      ar: 'نسـ',
      text: t(
        "Un nūn sans sukūn, ou un tanwīn aux traits décalés, devant l'une des 15 lettres restantes.",
        'A nūn with no sukūn, or a tanwīn with staggered strokes, before one of the remaining 15 letters.',
      ),
    },
    rule: t(
      "N'appuyez pas la langue là où se forme le nūn. Laissez le son passer par le nez pendant 2 temps, la bouche déjà prête pour la lettre suivante.",
      "Don't press the tongue where nūn is made. Let the sound pass through the nose for 2 counts while your mouth gets ready for the next letter.",
    ),
    list: [{ ar: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك', text: t('Les 15 lettres', 'The 15 letters') }],
    examples: [
      x('55:3', 'ٱلۡإِنسَٰنَ', 'al-insāna', t('Nūn devant س.', 'Nūn before س.')),
      x('2:25', 'مِن تَحۡتِهَا', 'min taḥtihā', t('Nūn devant ت.', 'Nūn before ت.')),
    ],
  },
  {
    n: 9,
    slug: 'mim-sakinah',
    tier: 1,
    ar: 'أَحۡكَامُ ٱلۡمِيمِ ٱلسَّاكِنَةِ',
    title: t('Le mīm sans voyelle', 'Mīm sākinah, the still mīm'),
    terms: ['mim sakina', 'meem sakinah', 'shafawi', 'ikhfa shafawi', 'idgham shafawi', 'izhar shafawi', 'levres', 'lips'],
    hold: t('0 ou 2 temps', '0 or 2 counts'),
    colour: 'ikhfa',
    cue: {
      ar: 'مۡ',
      text: t(
        'Un mīm avec un sukūn, ou un mīm sans signe suivi de ب ou d\'un م doublé.',
        'A mīm with a sukūn, or a bare mīm followed by ب or by a doubled م.',
      ),
    },
    rule: t(
      "Devant ب, fermez doucement les lèvres et tenez la résonance 2 temps ; devant un autre م, les deux mīm n'en font qu'un, avec 2 temps de résonance. Devant toute autre lettre, prononcez le mīm net, sans tenue, surtout devant و et ف.",
      'Before ب, close the lips gently and hum for 2 counts; before another م, the two become one hummed mīm of 2 counts. Before every other letter say the mīm clearly with no hold, taking extra care before و and ف.',
    ),
    examples: [
      x('105:4', 'تَرۡمِيهِم بِحِجَارَةٖ', 'tarmīhim bi-ḥijāratin', t('Ikhfāʾ shafawī, devant ب.', 'Ikhfāʾ shafawī, before ب.')),
      x('39:34', 'لَهُم مَّا', 'lahum-mā', t('Idghām shafawī, devant م.', 'Idghām shafawī, before م.')),
      x('1:7', 'أَنۡعَمۡتَ', 'anʿamta', t('Iẓhār shafawī, devant ت.', 'Iẓhār shafawī, before ت.')),
    ],
  },
  {
    n: 10,
    slug: 'ghunna',
    tier: 1,
    ar: 'ٱلنُّونُ وَٱلۡمِيمُ ٱلۡمُشَدَّدَتَانِ',
    title: t('Nūn et mīm avec shadda', 'Nūn and mīm with shadda'),
    terms: ['ghunna', 'ghunnah', 'mushaddad', 'mushaddadah', 'shadda', 'nasal', 'nasale'],
    hold: C2,
    colour: 'ghunna',
    cue: { ar: 'نّ  مّ', text: t('Une shadda sur ن ou sur م.', 'A shadda on ن or on م.') },
    rule: t(
      'Chaque fois que ن ou م porte une shadda, tenez une résonance nasale de 2 temps avant de continuer. Cette tenue ne se saute jamais.',
      'Every time ن or م carries a shadda, hold a nasal hum for 2 counts before moving on. This hold is never skipped.',
    ),
    examples: [x('2:62', 'إِنَّ', 'inna'), x('2:28', 'ثُمَّ', 'thumma')],
  },

  // Tier 2: Core reader
  {
    n: 11,
    slug: 'qalqala',
    tier: 2,
    ar: 'ٱلۡقَلۡقَلَةُ',
    title: t('Qalqala, le rebond', 'Qalqala, the echoing bounce'),
    terms: ['qalqala', 'qalqalah', 'qutb jad', 'qutbu jadd', 'rebond', 'bounce', 'echo'],
    hold: NO_HOLD,
    colour: 'qalqala',
    cue: {
      ar: 'قُطۡبُ جَدٍّ',
      text: t(
        "L'une des cinq lettres de قُطۡبُ جَدٍّ (ق ط ب ج د) avec un sukūn, ou en fin de mot à l'arrêt.",
        'One of the five letters of قُطۡبُ جَدٍّ (ق ط ب ج د) with a sukūn, or at the end of a word you stop on.',
      ),
    },
    rule: t(
      "Ces lettres bloquent l'air complètement : relâchez-les avec un petit rebond net au lieu d'un arrêt sec. Le rebond est plus marqué quand vous vous arrêtez en fin de verset.",
      'These letters shut off the air completely, so release them with a small, crisp bounce instead of a dead stop. The bounce is stronger when you stop at the end of a verse.',
    ),
    examples: [
      x('110:2', 'يَدۡخُلُونَ', 'yadkhulūna', t('Sukūn sur د au milieu du mot.', 'Sukūn on د in the middle of the word.')),
      x('112:1', 'أَحَدٌ', 'aḥad', t('Arrêt sur le د final.', 'Stopping on the final د.')),
    ],
  },
  {
    n: 12,
    slug: 'madd',
    tier: 2,
    ar: 'ٱلۡمَدُّ ٱلطَّبِيعِيُّ وَٱلۡوَاجِبُ وَٱلۡجَائِزُ وَٱللَّازِمُ',
    title: t('Madd naturel, lié, séparé et obligatoire', 'Natural, joined, separated and necessary madd'),
    terms: ['madd', 'mad', 'tabii', 'muttasil', 'munfasil', 'lazim', 'wajib', 'jaiz', 'allongement', 'stretch', 'long vowel', 'voyelle longue'],
    hold: t('2, 4–5 ou 6 temps', '2, 4–5 or 6 counts'),
    colour: 'madd',
    cue: {
      ar: 'ـَآ  ـِيٓ',
      text: t(
        "Une voyelle longue (ا و ي), avec ou sans le signe ondulé du madd ( ٓ ) au-dessus.",
        'A long vowel (ا و ي), with or without the wavy madd sign ( ٓ ) above it.',
      ),
    },
    rule: t(
      "Une voyelle longue simple dure 2 temps. Avec le signe du madd devant une hamza, allongez 4 ou 5 temps, que la hamza soit dans le même mot ou dans le suivant ; devant une shadda ou un sukūn permanent, allongez 6 temps.",
      'A plain long vowel lasts 2 counts. With the madd sign before a hamza, stretch 4 or 5 counts, whether the hamza is in the same word or the next; before a shadda or a permanent sukūn, stretch 6 counts.',
    ),
    more: t(
      'Choisissez 4 ou 5 temps et gardez la même durée tout au long de votre lecture.',
      'Choose 4 or 5 counts and keep that length all through your recitation.',
    ),
    examples: [
      x('2:30', 'قَالَ', 'qāla', t('Naturel : 2 temps.', 'Natural: 2 counts.')),
      x('110:1', 'جَآءَ', 'jāʾa', t('Lié (muttaṣil), hamza dans le même mot : 4 ou 5 temps.', 'Joined (muttaṣil), hamza in the same word: 4 or 5 counts.')),
      x('51:21', 'وَفِيٓ أَنفُسِكُمۡۚ', 'wa fī anfusikum', t('Séparé (munfaṣil), hamza dans le mot suivant : 4 ou 5 temps.', 'Separated (munfaṣil), hamza in the next word: 4 or 5 counts.')),
      x('1:7', 'ٱلضَّآلِّينَ', 'aḍ-ḍāllīn', t('Obligatoire (lāzim), devant la shadda : 6 temps.', 'Necessary (lāzim), before the shadda: 6 counts.')),
    ],
  },
  {
    n: 13,
    slug: 'madd-arid',
    tier: 2,
    ar: 'ٱلۡمَدُّ ٱلۡعَارِضُ لِلسُّكُونِ',
    title: t("Madd ʿāriḍ, l'allongement à l'arrêt", 'Madd ʿāriḍ, the stretch before a stop'),
    terms: ['madd arid', 'aarid', 'arid lissukun', 'stop', 'arret', 'waqf'],
    hold: C246,
    colour: 'madd',
    cue: {
      ar: 'ـِينَ',
      text: t(
        "Une voyelle longue juste avant la dernière lettre du mot où vous vous arrêtez.",
        'A long vowel just before the last letter of the word you stop on.',
      ),
    },
    rule: t(
      "À l'arrêt, la dernière lettre prend un sukūn, et la voyelle longue qui la précède peut durer 2, 4 ou 6 temps. Choisissez une durée et gardez-la pour chaque arrêt de la même lecture.",
      'When you stop, the last letter takes a sukūn, so the long vowel before it may last 2, 4 or 6 counts. Choose one length and keep it for every stop in the same recitation.',
    ),
    examples: [x('1:2', 'ٱلۡعَٰلَمِينَ', 'al-ʿālamīn'), x('1:4', 'ٱلدِّينِ', 'ad-dīn')],
  },
  {
    n: 14,
    slug: 'madd-lin',
    tier: 2,
    ar: 'مَدُّ ٱللِّينِ',
    title: t('Madd līn, la diphtongue douce', 'Madd līn, the soft glide'),
    terms: ['madd lin', 'leen', 'diphtong', 'diphtongue', 'glide', 'aw', 'ay'],
    hold: C246,
    colour: 'madd',
    cue: {
      ar: 'ـَوۡ  ـَيۡ',
      text: t(
        "Un wāw ou un yāʾ avec sukūn après une fatḥa, en avant-dernière lettre du mot où vous vous arrêtez.",
        'A wāw or yāʾ with a sukūn after a fatḥa, as the second-to-last letter of the word you stop on.',
      ),
    },
    rule: t(
      'À l\'arrêt sur un tel mot, la diphtongue « aw » ou « ay » peut durer 2, 4 ou 6 temps. Gardez-la souple et légère.',
      'When you stop on such a word, the "aw" or "ay" glide may last 2, 4 or 6 counts. Keep it smooth and light.',
    ),
    examples: [
      x('106:1', 'قُرَيۡشٍ', 'quraysh', t('Arrêt en fin de verset.', 'Stopping at the end of the verse.')),
      x('106:4', 'خَوۡفِۭ', 'khawf', t('Arrêt en fin de sourate.', 'Stopping at the end of the surah.')),
    ],
  },
  {
    n: 15,
    slug: 'madd-sila',
    tier: 2,
    ar: 'مَدُّ ٱلصِّلَةِ',
    title: t('Madd ṣila, le hāʾ de liaison', 'Madd ṣila, the linking hāʾ'),
    terms: ['madd sila', 'silah', 'sughra', 'kubra', 'ha pronoun', 'pronom', 'hu', 'hi'],
    hold: t('2 ou 4–5 temps', '2 or 4–5 counts'),
    colour: 'madd',
    cue: {
      ar: 'ـهُۥ  ـهِۦ',
      text: t(
        'Le pronom هُ ou هِ suivi d\'un petit wāw (ۥ) ou d\'un petit yāʾ (ۦ).',
        'The pronoun هُ or هِ followed by a small wāw (ۥ) or small yāʾ (ۦ).',
      ),
    },
    rule: t(
      "Entre deux lettres voyellées, allongez le pronom en « hū » ou « hī » pendant 2 temps ; si une hamza suit, allongez 4 ou 5 temps. À l'arrêt sur le hāʾ, il prend un sukūn et ne s'allonge pas.",
      'Between two voweled letters, lengthen the pronoun into "hū" or "hī" for 2 counts; if a hamza follows, stretch 4 or 5 counts. When you stop on the hāʾ, it takes a sukūn and no stretch.',
    ),
    more: t(
      'Ḥafṣ fait deux exceptions, données en exemples : يَرۡضَهُ se lit court, et فِيهِۦ en 25:69 s\'allonge alors qu\'un sukūn le précède.',
      'Ḥafṣ has two exceptions, shown in the examples: يَرۡضَهُ is read short, and فِيهِۦ in 25:69 is lengthened even though a sukūn comes before it.',
    ),
    examples: [
      x('110:3', 'إِنَّهُۥ كَانَ', 'innahū kāna', t('Ṣila courte : 2 temps.', 'Short ṣila: 2 counts.')),
      x('104:3', 'مَالَهُۥٓ أَخۡلَدَهُۥ', 'mālahū akhladah', t('Ṣila longue devant la hamza : 4 ou 5 temps.', 'Long ṣila before the hamza: 4 or 5 counts.')),
      x('39:7', 'يَرۡضَهُ لَكُمۡۗ', 'yarḍahu lakum', t('Exception : pas d\'allongement.', 'Exception: no lengthening.')),
      x('25:69', 'فِيهِۦ مُهَانًا', 'fīhī muhānā', t('Exception : allongement de 2 temps.', 'Exception: lengthened for 2 counts.')),
    ],
  },
  {
    n: 16,
    slug: 'heavy-light-letters',
    tier: 2,
    ar: 'ٱلتَّفۡخِيمُ وَٱلتَّرۡقِيقُ',
    title: t('Lettres épaisses et fines', 'Heavy and light letters'),
    terms: ['tafkhim', 'tafkheem', 'tarqiq', 'tarqeeq', 'heavy', 'light', 'epais', 'fin', 'isti la', 'khussa daghtin qiz'],
    hold: NO_HOLD,
    colour: 'heavy',
    cue: {
      ar: 'خُصَّ ضَغۡطٍ قِظۡ',
      text: t('Les sept lettres de خُصَّ ضَغۡطٍ قِظۡ : خ ص ض غ ط ق ظ.', 'The seven letters of خُصَّ ضَغۡطٍ قِظۡ: خ ص ض غ ط ق ظ.'),
    },
    rule: t(
      "Pour ces sept lettres, relevez l'arrière de la langue vers le palais : le son devient plein et profond. Les autres lettres restent fines, langue basse, sauf le rāʾ et le lām d'Allah, qui changent selon leur voyelle (fiches 17 et 24).",
      'For these seven, raise the back of the tongue toward the roof of the mouth so they sound full and deep. Every other letter stays light, with the tongue low, apart from rāʾ and the lām of Allah, which change with their vowels (cards 17 and 24).',
    ),
    examples: [
      x('2:30', 'قَالَ', 'qāla', t('ق épais.', 'Heavy ق.')),
      x('110:3', 'كَانَ', 'kāna', t('ك fin.', 'Light ك.')),
      x('1:6', 'ٱلصِّرَٰطَ', 'aṣ-ṣirāṭa', t('ص et ط épais.', 'Heavy ص and ط.')),
    ],
  },
  {
    n: 17,
    slug: 'ra',
    tier: 2,
    ar: 'تَفۡخِيمُ ٱلرَّاءِ وَتَرۡقِيقُهَا',
    title: t('Le rāʾ épais ou fin', 'Heavy and light rāʾ'),
    terms: ['ra', 'raa', 'tafkhim ra', 'tarqiq ra', 'heavy', 'light', 'epais', 'fin'],
    hold: NO_HOLD,
    colour: 'heavy',
    cue: {
      ar: 'رَ  رُ  رِ',
      text: t(
        "La voyelle du rāʾ, ou celle de la lettre d'avant quand le rāʾ porte un sukūn.",
        "The rāʾ's own vowel, or the vowel before it when the rāʾ has a sukūn.",
      ),
    },
    rule: t(
      'Le rāʾ est épais avec une fatḥa ou une ḍamma, et fin avec une kasra. Avec un sukūn, il suit la lettre d\'avant : fin après une kasra, épais après une fatḥa ou une ḍamma.',
      'Rāʾ is heavy with a fatḥa or ḍamma and light with a kasra. With a sukūn it follows the letter before it: light after a kasra, heavy after a fatḥa or ḍamma.',
    ),
    more: t(
      "Un rāʾ avec sukūn après une kasra redevient épais si une lettre épaisse le suit dans le même mot, comme dans مِرۡصَادٗا.",
      'A rāʾ with a sukūn after a kasra turns heavy again if a heavy letter follows it in the same word, as in مِرۡصَادٗا.',
    ),
    examples: [
      x('1:2', 'رَبِّ', 'rabbi', t('Fatḥa : épais.', 'Fatḥa: heavy.')),
      x('2:25', 'رُزِقۡنَا', 'ruziqnā', t('Ḍamma : épais.', 'Ḍamma: heavy.')),
      x('2:22', 'رِزۡقٗا', 'rizqan', t('Kasra : fin.', 'Kasra: light.')),
      x('2:49', 'فِرۡعَوۡنَ', 'firʿawna', t('Sukūn après une kasra : fin.', 'Sukūn after a kasra: light.')),
      x('78:21', 'مِرۡصَادٗا', 'mirṣādā', t('Sukūn après une kasra, mais ص suit : épais.', 'Sukūn after a kasra, but ص follows: heavy.')),
    ],
  },
  {
    n: 18,
    slug: 'stop-signs',
    tier: 2,
    ar: 'عَلَامَاتُ ٱلۡوَقۡفِ',
    title: t('Les signes de pause', 'Stop signs'),
    terms: ['alamat al-waqf', 'waqf', 'stop signs', 'signes', 'pause', 'lazim', 'jaiz', 'sala', 'qala', 'muanaqa', 'three dots', 'trois points'],
    hold: t('Repère', 'Reference'),
    cue: {
      ar: 'يَسۡمَعُونَۘ',
      text: t('De petits signes imprimés au-dessus de la ligne, entre deux mots.', 'Small signs printed above the line, between two words.'),
    },
    rule: t(
      "Ces signes indiquent où une pause respecte le sens. Chacun donne son avis sur l'arrêt, de l'obligatoire au déconseillé.",
      'These signs show where a pause fits the meaning. Each one rates the stop, from required to best avoided.',
    ),
    list: [
      { ar: 'ۘ', text: t("Petit mīm : arrêt obligatoire, continuer changerait le sens.", 'Small mīm: required stop, as carrying on would change the meaning.') },
      { ar: 'ۚ', text: t("Petit jīm : s'arrêter ou continuer, les deux conviennent.", 'Small jīm: stopping and carrying on are equally fine.') },
      { ar: 'ۖ', text: t('Ṣalā : continuer est préférable.', 'Ṣalā: carrying on is better.') },
      { ar: 'ۗ', text: t("Qalā : s'arrêter est préférable.", 'Qalā: stopping is better.') },
      { ar: 'ۛ', text: t("Deux groupes de trois points : arrêtez-vous à l'un des deux, jamais aux deux.", 'Two sets of three dots: stop at one of them, never both.') },
      {
        ar: 'لا',
        text: t(
          "Ne pas s'arrêter ici. Le texte du muṣḥaf utilisé dans l'application ne l'imprime pas, mais vous le croiserez dans d'autres éditions.",
          "Don't stop here. The muṣḥaf text in this app does not print it, but you will meet it in other editions.",
        ),
      },
    ],
    examples: [
      x('6:36', 'يَسۡمَعُونَۘ', 'yasmaʿūn', t('Petit mīm : arrêt obligatoire.', 'Small mīm: required stop.')),
      x('51:21', 'أَنفُسِكُمۡۚ', 'anfusikum', t('Petit jīm : au choix.', 'Small jīm: either is fine.')),
      x('2:5', 'رَّبِّهِمۡۖ', 'rabbihim', t('Ṣalā : continuer est préférable.', 'Ṣalā: carrying on is better.')),
      x('4:17', 'عَلَيۡهِمۡۗ', 'ʿalayhim', t("Qalā : s'arrêter est préférable.", 'Qalā: stopping is better.')),
      x('2:2', 'لَا رَيۡبَۛ فِيهِۛ', 'lā rayba fīh', t('Trois points : arrêtez-vous après رَيۡبَ ou après فِيهِ, pas aux deux.', 'Three dots: stop after رَيۡبَ or after فِيهِ, not both.')),
    ],
  },

  // Tier 3: Deep dive
  {
    n: 19,
    slug: 'madd-iwad-badal',
    tier: 3,
    ar: 'مَدُّ ٱلۡعِوَضِ وَمَدُّ ٱلۡبَدَلِ',
    title: t('Madd ʿiwaḍ et madd badal', 'Madd ʿiwaḍ and madd badal'),
    terms: ['madd iwad', 'iwad', 'badal', 'madd badal', 'fathatan', 'tanwin', 'hamza'],
    hold: C2,
    colour: 'madd',
    cue: {
      ar: 'ـٗا  ءَا',
      text: t(
        'Une double fatḥa sur la dernière lettre, ou une voyelle longue juste après une hamza.',
        'A double fatḥa on the last letter, or a long vowel right after a hamza.',
      ),
    },
    rule: t(
      "À l'arrêt sur une double fatḥa, lisez un « ā » de 2 temps au lieu de « -an » (sauf sur la tāʾ marbūṭa, qui devient « h »). Une voyelle longue qui suit une hamza, comme dans āmanū, dure aussi 2 temps chez Ḥafṣ.",
      'When you stop on a double fatḥa, read an "ā" of 2 counts instead of "-an" (except on tāʾ marbūṭa, which becomes "h"). A long vowel that follows a hamza, as in āmanū, also lasts 2 counts in Ḥafṣ.',
    ),
    examples: [
      x('4:17', 'حَكِيمٗا', 'ḥakīmā', t('ʿIwaḍ, à l\'arrêt.', 'ʿIwaḍ, at a stop.')),
      x('2:9', 'ءَامَنُواْ', 'āmanū', t('Badal : hamza puis « ā ».', 'Badal: hamza, then "ā".')),
    ],
  },
  {
    n: 20,
    slug: 'disjointed-letters',
    tier: 3,
    ar: 'ٱلۡحُرُوفُ ٱلۡمُقَطَّعَةُ',
    title: t('Les lettres détachées', 'The disjointed letters'),
    terms: ['muqattaat', "muqatta'at", 'huruf muqattaa', 'alif lam mim', 'ya sin', 'ha mim', 'lettres isolees', 'opening letters'],
    hold: t('0, 2, 4 ou 6 temps', '0, 2, 4 or 6 counts'),
    colour: 'madd',
    cue: {
      ar: 'الٓمٓ',
      text: t(
        "Des lettres au début de 29 sourates, lues une à une par leur nom, souvent sous le signe du madd.",
        'Letters at the start of 29 surahs, read one by one by their names, often under the madd sign.',
      ),
    },
    rule: t(
      "Lisez chaque lettre par son nom. ا ne s'allonge pas ; ح ي ط ه ر prennent 2 temps ; ن ق ص س ل ك م en prennent 6, et ع 4 ou 6.",
      'Read each letter by its name. ا has no stretch; ح ي ط ه ر take 2 counts; ن ق ص س ل ك م take 6, and ع takes 4 or 6.',
    ),
    examples: [
      x('2:1', 'الٓمٓ', 'alif lām mīm'),
      x('36:1', 'يسٓ', 'yā sīn'),
      x('40:1', 'حمٓ', 'ḥā mīm'),
      x('42:2', 'عٓسٓقٓ', 'ʿayn sīn qāf', t('ع : 4 ou 6 temps.', 'ع: 4 or 6 counts.')),
    ],
  },
  {
    n: 21,
    slug: 'seven-alifs',
    tier: 3,
    ar: 'ٱلۡأَلِفَاتُ ٱلسَّبۡعُ',
    title: t('Les sept alifs particuliers', 'The seven special alifs'),
    terms: ['alifat', 'sab', 'seven alifs', 'sept alifs', 'ana', 'sifr mustatil', 'oval zero', 'zero ovale', 'qawarira', 'salasila'],
    hold: t('2 temps à l\'arrêt', '2 counts at a stop'),
    colour: 'silent',
    cue: {
      ar: 'ـَا۠',
      text: t('Un petit zéro ovale et vertical (۠) sur un alif.', 'A small upright oval zero (۠) over an alif.'),
    },
    rule: t(
      "Sautez cet alif quand vous enchaînez avec le mot suivant, et lisez-le comme un « ā » de 2 temps quand vous vous arrêtez sur le mot.",
      'Skip this alif when you carry on to the next word, and read it as an "ā" of 2 counts when you stop on the word.',
    ),
    more: t(
      "Le zéro ovale marque أَنَا۠ à chaque occurrence, puis cinq autres mots ci-dessous. Le septième, سَلَٰسِلَاْ, porte le zéro rond dans ce muṣḥaf : Ḥafṣ peut s'y arrêter avec ou sans l'alif. Le second قَوَارِيرَاْ (76:16) porte aussi le zéro rond, mais là l'alif ne se lit jamais.",
      'The oval zero marks أَنَا۠ every time it occurs, plus the five other words below. The seventh, سَلَٰسِلَاْ, has the round zero in this muṣḥaf: Ḥafṣ may stop on it with or without the alif. The second قَوَارِيرَاْ (76:16) also has the round zero, but there the alif is never read.',
    ),
    examples: [
      x('67:26', 'أَنَا۠ نَذِيرٞ', 'ana nadhīrun', t('En continuant : « a » bref.', 'Carrying on: short "a".')),
      x('18:38', 'لَّـٰكِنَّا۠ هُوَ', 'lākinna huwa', t("En continuant : « lākinna ». À l'arrêt : « lākinnā ».", 'Carrying on: "lākinna". At a stop: "lākinnā".')),
      x('33:10', 'ٱلظُّنُونَا۠', 'aẓ-ẓunūnā', t('Fin de verset : « ā » à l\'arrêt.', 'Verse end: "ā" at a stop.')),
      x('33:66', 'ٱلرَّسُولَا۠', 'ar-rasūlā', t('Fin de verset : « ā » à l\'arrêt.', 'Verse end: "ā" at a stop.')),
      x('33:67', 'ٱلسَّبِيلَا۠', 'as-sabīlā', t('Fin de verset : « ā » à l\'arrêt.', 'Verse end: "ā" at a stop.')),
      x('76:15', 'قَوَارِيرَا۠', 'qawārīrā', t('Le premier des deux : « ā » à l\'arrêt.', 'The first of the two: "ā" at a stop.')),
      x('76:4', 'سَلَٰسِلَاْ وَأَغۡلَٰلٗا', 'salāsila wa aghlālan', t("En continuant, pas d'alif. À l'arrêt : « salāsilā » ou « salāsil ».", 'Carrying on, no alif. At a stop: "salāsilā" or "salāsil".')),
    ],
  },
  {
    n: 22,
    slug: 'sakt',
    tier: 3,
    ar: 'ٱلسَّكۡتُ',
    title: t('Sakt, la pause sans souffle', 'Sakt, a pause without breath'),
    terms: ['sakt', 'saktah', 'sakta', 'small sin', 'petit sin', 'pause', 'breath', 'souffle'],
    hold: t('2 temps, sans respirer', '2 counts, no breath'),
    cue: { ar: 'ـاۜ', text: t('Un petit sīn (ۜ) au-dessus de la fin d\'un mot.', 'A small sīn (ۜ) above the end of a word.') },
    rule: t(
      "Coupez la voix environ 2 temps sans reprendre votre souffle, puis continuez. Chez Ḥafṣ, cela arrive à quatre endroits, donnés ci-dessous.",
      'Stop your voice for about 2 counts without taking a breath, then carry on. In Ḥafṣ this happens in four places, shown below.',
    ),
    more: t(
      'En 69:28, مَالِيَهۡۜ permet la même pause, ou bien la fusion du هۡ dans le هَ du verset suivant.',
      'At 69:28, مَالِيَهۡۜ allows the same pause, or the هۡ can merge into the هَ that opens the next verse.',
    ),
    examples: [
      x('18:1', 'عِوَجَاۜ', 'ʿiwajā', t('Quand vous enchaînez avec le verset suivant.', 'When you join it to the next verse.')),
      x('36:52', 'مَّرۡقَدِنَاۜۗ', 'marqadinā'),
      x('75:27', 'مَنۡۜ رَاقٖ', 'man rāq', t('La pause garde le nūn clair, sans fusion avec ر.', 'The pause keeps the nūn clear, with no merging into ر.')),
      x('83:14', 'بَلۡۜ رَانَ', 'bal rāna', t('La pause garde le lām clair.', 'The pause keeps the lām clear.')),
    ],
  },
  {
    n: 23,
    slug: 'two-sukuns',
    tier: 3,
    ar: 'ٱلۡتِقَاءُ ٱلسَّاكِنَيۡنِ',
    title: t('Quand deux sukūns se rencontrent', 'When two sukūns meet'),
    terms: ['iltiqa as-sakinayn', 'iltiqa', 'sakinayn', 'two sukuns', 'deux sukuns', 'nun al-wiqaya', 'kasra', 'tanwin'],
    hold: NO_HOLD,
    cue: {
      ar: 'أَحَدٌ ٱللَّهُ',
      text: t(
        'Un tanwīn ou une voyelle longue en fin de mot, juste avant une hamzat al-waṣl (ٱ).',
        'A tanwīn or a long vowel at the end of a word, right before hamzat al-waṣl (ٱ).',
      ),
    },
    rule: t(
      "Deux sons sans voyelle ne peuvent pas se suivre. Le tanwīn devant ٱ reçoit un « i » léger (aḥaduni-llāh), et la voyelle longue devant ٱ devient brève (fi-l-arḍ).",
      'Two vowelless sounds cannot sit side by side. A tanwīn before ٱ picks up a light "i" (aḥaduni-llāh), and a long vowel before ٱ turns short (fi-l-arḍ).',
    ),
    examples: [
      x('112:1', 'أَحَدٌ', 'aḥaduni-llāhu-ṣ-ṣamad', t('En reliant la fin du verset 1 au verset 2.', 'Joining the end of verse 1 to verse 2.'), true),
      x('112:2', 'ٱللَّهُ ٱلصَّمَدُ', ''),
      x('27:15', 'وَقَالَا ٱلۡحَمۡدُ', 'wa qāla-l-ḥamdu', t("L'alif de qālā ne s'entend plus.", 'The alif of qālā is no longer heard.')),
      x('2:11', 'فِي ٱلۡأَرۡضِ', 'fi-l-arḍi', t('Le « ī » de fī devient bref.', 'The "ī" of fī turns short.')),
    ],
  },
  {
    n: 24,
    slug: 'name-of-allah',
    tier: 3,
    ar: 'لَفۡظُ ٱلۡجَلَالَةِ',
    title: t("Le nom d'Allah", 'The name of Allah'),
    terms: ['lafz al-jalala', 'jalalah', 'allah', 'lam', 'tafkhim', 'tarqiq'],
    hold: NO_HOLD,
    colour: 'heavy',
    cue: { ar: 'ٱللَّهِ', text: t('Le lām doublé de ٱللَّه, et la voyelle juste avant.', 'The doubled lām of ٱللَّه, and the vowel just before it.') },
    rule: t(
      "Après une fatḥa ou une ḍamma, le lām est épais et profond : huwa-llāh. Après une kasra, il reste fin : bismi-llāh. En commençant par le nom, le lām est épais.",
      'After a fatḥa or ḍamma, say the lām heavy and deep: huwa-llāh. After a kasra, keep it light: bismi-llāh. Starting on the name, the lām is heavy.',
    ),
    examples: [
      x('112:1', 'هُوَ ٱللَّهُ', 'huwa-llāhu', t('Après une fatḥa : épais.', 'After a fatḥa: heavy.')),
      x('110:1', 'نَصۡرُ ٱللَّهِ', 'naṣru-llāhi', t('Après une ḍamma : épais.', 'After a ḍamma: heavy.')),
      x('1:1', 'بِسۡمِ ٱللَّهِ', 'bismi-llāhi', t('Après une kasra : fin.', 'After a kasra: light.')),
    ],
  },
  {
    n: 25,
    slug: 'imala-tashil-ishmam',
    tier: 3,
    ar: 'ٱلۡإِمَالَةُ وَٱلتَّسۡهِيلُ وَٱلۡإِشۡمَامُ',
    title: t('Imāla, tashīl et ishmām', 'Imāla, tashīl and ishmām'),
    terms: ['imala', 'imalah', 'tashil', 'tasheel', 'ishmam', 'rawm', 'majreha', 'ajami', 'tamanna', 'hafs'],
    hold: t('Propre à Ḥafṣ', 'Unique to Ḥafṣ'),
    cue: {
      ar: 'مَجۡرٜىٰهَا',
      text: t(
        "Trois marques qui n'apparaissent qu'une fois chacune : sous le rāʾ de مَجۡرٜىٰهَا, sur le second alif de ءَا۬عۡجَمِيّٞ et sur le mīm de تَأۡمَ۬نَّا.",
        'Three marks that each appear only once: under the rāʾ of مَجۡرٜىٰهَا, over the second alif of ءَا۬عۡجَمِيّٞ and over the mīm of تَأۡمَ۬نَّا.',
      ),
    },
    rule: t(
      "Imāla (11:41) : penchez le « ā » du rāʾ vers « è », majrèhā. Tashīl (41:44) : dites la seconde hamza adoucie, entre une hamza et un alif. Ishmām (12:11) : arrondissez brièvement les lèvres, comme pour une ḍamma, pendant le nūn doublé de taʾmannā, sans faire entendre de voyelle.",
      'Imāla (11:41): tilt the "ā" of the rāʾ toward "ē", majrēhā. Tashīl (41:44): say the second hamza softened, between a hamza and an alif. Ishmām (12:11): round your lips briefly, as if for a ḍamma, during the doubled nūn of taʾmannā, without voicing a vowel.',
    ),
    more: t(
      "Le muṣḥaf de Médine imprimé met un petit losange sous le rāʾ pour l'imāla, un point rond plein pour le tashīl et un petit losange sur le mīm pour l'ishmām. Le texte numérique de l'application dessine l'imāla par un point sous le rāʾ et utilise le point plein pour le tashīl comme pour l'ishmām : à l'écran, les marques peuvent donc différer un peu de votre exemplaire papier. Ḥafṣ peut aussi lire تَأۡمَ۬نَّا avec le rawm, une ḍamma très brève et partielle. Travaillez ces trois mots avec un enseignant.",
      'Printed Madinah muṣḥafs put a small diamond under the rāʾ for imāla, a solid round dot for tashīl and a small diamond over the mīm for ishmām. The digital text in this app draws the imāla mark as a dot under the rāʾ and uses the solid dot for both tashīl and ishmām, so the marks on screen may look a little different from your printed copy. Ḥafṣ may also read تَأۡمَ۬نَّا with rawm, a very brief, partial ḍamma. Practise these three words with a teacher.',
    ),
    examples: [
      x('11:41', 'مَجۡرٜىٰهَا', 'majrēhā', t('Imāla.', 'Imāla.')),
      x('41:44', 'ءَا۬عۡجَمِيّٞ', 'aʾaʿjamiyyun', t('Tashīl : la seconde hamza est adoucie.', 'Tashīl: the second hamza is softened.')),
      x('12:11', 'تَأۡمَ۬نَّا', 'taʾmannā', t('Ishmām sur le nūn doublé.', 'Ishmām on the doubled nūn.')),
    ],
  },
  {
    n: 26,
    slug: 'stopping-and-starting',
    tier: 3,
    ar: 'ٱلۡوَقۡفُ وَٱلِٱبۡتِدَاءُ',
    title: t("S'arrêter et reprendre", 'Stopping and starting again'),
    terms: ['waqf', 'ibtida', 'ibtidaa', 'stop', 'start', 'resume', 'reprendre', 'souffle', 'breath', 'checklist'],
    hold: t('Mémo', 'Checklist'),
    cue: {
      ar: 'أَنفُسِكُمۡۚ',
      text: t(
        "Une fin de verset, un signe de pause, ou tout simplement la fin de votre souffle.",
        'The end of a verse, a stop sign, or simply the end of your breath.',
      ),
    },
    rule: t(
      "Arrêtez-vous de préférence là où le sens est complet. Si le souffle vous lâche au milieu d'une phrase, arrêtez-vous proprement sur le mot, puis revenez un ou deux mots en arrière pour reprendre à un endroit qui a du sens.",
      'Stop where the meaning is complete whenever you can. If your breath runs out mid-phrase, stop cleanly on the word, then go back one or two words and start again from a point that makes sense.',
    ),
    list: [
      { text: t("Ne vous arrêtez jamais sur une voyelle brève : appliquez la fiche 4.", 'Never stop on a short vowel: use card 4.') },
      { text: t("Ne vous arrêtez pas là où les mots, laissés seuls, disent autre chose que le verset.", "Don't stop where the words, left alone, say something the verse does not.") },
      { text: t("Ne reprenez pas sur un mot qui n'a de sens qu'avec ce qui le précède.", "Don't restart on a word that only makes sense with what came before.") },
      { text: t('En reprenant sur ٱ, donnez-lui la voyelle de la fiche 1.', 'When you restart on ٱ, give it the vowel from card 1.') },
    ],
    examples: [
      x(
        '4:43', 'لَا تَقۡرَبُواْ ٱلصَّلَوٰةَ وَأَنتُمۡ سُكَٰرَىٰ',
        'lā taqrabu-ṣ-ṣalāta wa antum sukārā',
        t(
          "S'arrêter après ٱلصَّلَوٰةَ laisserait « n'approchez pas la prière » seul. Allez jusqu'à سُكَٰرَىٰ, ou revenez en arrière pour relire la phrase entière.",
          'Stopping after ٱلصَّلَوٰةَ would leave "do not go near the prayer" on its own. Carry on to سُكَٰرَىٰ, or go back and read the phrase whole.',
        ),
      ),
    ],
  },
];

/** Reader legend rule to the card that explains it. */
export const CARD_FOR_RULE: Record<string, string> = {
  ghunna: 'ghunna',
  ikhfa: 'ikhfa',
  'ikhfa-shafawi': 'mim-sakinah',
  'idgham-g': 'idgham',
  'idgham-ng': 'idgham',
  'idgham-shafawi': 'mim-sakinah',
  iqlab: 'iqlab',
  qalqala: 'qalqala',
  'madd-4': 'madd',
  'madd-6': 'madd',
  silent: 'silent-letters',
  izhar: 'izhar',
  'izhar-shafawi': 'mim-sakinah',
};
