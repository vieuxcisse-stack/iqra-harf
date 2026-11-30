import type { Unit } from '../../types';
import { t } from '../helpers';
import { LETTERS } from '../letters';
import { syllableGrid } from './unit3-vowels';

const ar = (text: string) => ({ text, ar: true });
const NO_ALIF = LETTERS.map((l) => l.id).filter((id) => id !== 'alif');

export const unit4: Unit = {
  id: 'mushaf',
  title: t('Lire le muṣḥaf', 'Reading the muṣḥaf'),
  summary: t(
    'Sukūn, tanwīn, voyelles longues, shadda, hamza et signes du muṣḥaf.',
    'Sukūn, tanwīn, long vowels, shadda, hamza and the signs of the muṣḥaf.',
  ),
  lessons: [
    {
      id: 'mushaf-1',
      emblem: 'قُلۡ',
      minutes: 9,
      title: t('Le sukūn : la lettre sans voyelle', 'Sukūn: a letter with no vowel'),
      summary: t('Fermer la syllabe.', 'Closing a syllable.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Le sukūn indique qu'une lettre n'a pas de voyelle : on la prononce et on s'arrête net, puis on passe à la suite. Dans le muṣḥaf de Médine, il a la forme d'une petite tête de ح sans point : ۡ. Dans d'autres livres, il ressemble à un petit cercle : ْ. Les deux ont le même sens.",
            'Sukūn shows that a letter has no vowel: you say it, stop cleanly, and move on. In the Madinah muṣḥaf it looks like the small head of a ح without a dot: ۡ. In other books it is a small circle: ْ. Both mean the same thing.',
          ),
        },
        {
          kind: 'tip',
          body: t(
            'Une lettre avec sukūn s\'appuie toujours sur la voyelle d\'avant : dans قُلۡ, on lit « qu » puis on ferme sur « l » : « qul ».',
            'A letter with sukūn always leans on the vowel before it: in قُلۡ, read "qu" then close on "l": "qul".',
          ),
        },
        syllableGrid(NO_ALIF.filter((id) => id !== 'hamza'), ['sukun'], t('« a » + lettre avec sukūn', '"a" + letter with sukūn')),
        {
          kind: 'examples',
          title: t('Dans le Coran', 'In the Qur\'an'),
          size: 'lg',
          items: [
            { ar: 'قُلۡ', tr: 'qul', ref: '112:1' },
            { ar: 'لَمۡ', tr: 'lam', ref: '112:3' },
            { ar: 'بِسۡمِ', tr: 'bismi', ref: '1:1' },
            { ar: 'نَعۡبُدُ', tr: 'naʿbudu', ref: '1:5' },
            { ar: 'يَجۡعَلۡ', tr: 'yajʿal', ref: '105:2' },
            { ar: 'أَعۡبُدُ', tr: 'aʿbudu', ref: '109:2' },
          ],
        },
      ],
      quiz: { kind: 'syllables', letters: NO_ALIF.filter((id) => id !== 'hamza'), vowels: ['a', 'i', 'u', 'sukun'], count: 8 },
    },
    {
      id: 'mushaf-2',
      emblem: 'أَحَدٌ',
      minutes: 9,
      title: t('Le tanwīn : « an, in, oun »', 'Tanwīn: "an, in, un"'),
      summary: t('Une voyelle doublée qui ajoute un « n ».', 'A doubled vowel that adds an "n".'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Quand une voyelle est écrite deux fois à la fin d'un mot, elle ajoute un son « n » que l'on n'écrit pas : c'est le tanwīn. ً se lit « an », ٍ se lit « in », ٌ se lit « oun ». Le tanwīn « an » est presque toujours suivi d'un alif que l'on ne prononce pas quand on enchaîne.",
            'When a vowel is written twice at the end of a word, it adds an unwritten "n" sound: this is tanwīn. ً reads "an", ٍ reads "in", ٌ reads "un". Tanwīn "an" is almost always followed by an alif that is silent when you carry on reading.',
          ),
        },
        syllableGrid(['ba', 'jim', 'dal', 'sin', 'ayn', 'qaf', 'mim'], ['an', 'in', 'un']),
        {
          kind: 'tip',
          body: t(
            "Dans le muṣḥaf de Médine, les deux traits du tanwīn sont parfois décalés (ٗ ٖ ٞ). C'est un signal de tajwīd : le « n » ne sera pas prononcé clairement mais caché ou fondu dans la lettre suivante. Vous l'apprendrez dans l'unité tajwīd.",
            'In the Madinah muṣḥaf the two strokes of tanwīn are sometimes staggered (ٗ ٖ ٞ). This is a tajwīd signal: the "n" will not be said clearly but hidden or merged into the next letter. You will learn this in the tajwīd unit.',
          ),
        },
        {
          kind: 'examples',
          title: t('Dans le Coran', 'In the Qur\'an'),
          size: 'lg',
          items: [
            { ar: 'أَحَدٌ', tr: 'aḥadun', ref: '112:1' },
            { ar: 'غَاسِقٍ', tr: 'ghāsiqin', ref: '113:3' },
            { ar: 'كُفُوًا', tr: 'kufuwan', ref: '112:4' },
            { ar: 'لَهَبٖ', tr: 'lahabin', ref: '111:1' },
            { ar: 'حَبۡلٞ', tr: 'ḥablun', ref: '111:5' },
          ],
        },
      ],
      quiz: { kind: 'syllables', letters: NO_ALIF, vowels: ['a', 'i', 'u', 'an', 'in', 'un'], count: 8 },
    },
    {
      id: 'mushaf-3',
      emblem: 'نَارُ',
      minutes: 11,
      title: t('Les voyelles longues', 'Long vowels'),
      summary: t('ا, و et ي qui allongent le son, et leurs petites formes.', 'ا, و and ي stretching the sound, and their small forms.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Trois lettres allongent la voyelle qui les précède pendant deux temps : un alif après une fatḥa (« ā »), un wāw sans voyelle après une ḍamma (« ū »), un yāʾ sans voyelle après une kasra (« ī »). Dans le muṣḥaf de Médine, ces lettres d'allongement ne portent aucun signe. Un « temps » correspond à peu près au temps de plier un doigt.",
            'Three letters stretch the vowel before them for two counts: an alif after fatḥa ("ā"), a vowelless wāw after ḍamma ("ū"), a vowelless yāʾ after kasra ("ī"). In the Madinah muṣḥaf these lengthening letters carry no sign. One "count" is roughly the time it takes to bend a finger.',
          ),
        },
        {
          kind: 'table',
          head: [t('Brève', 'Short'), t('Longue', 'Long'), t('Son', 'Sound')],
          rows: [
            [{ ar: 'بَ' }, { ar: 'بَا' }, t('ba → bā', 'ba → bā')],
            [{ ar: 'بِ' }, { ar: 'بِي' }, t('bi → bī', 'bi → bī')],
            [{ ar: 'بُ' }, { ar: 'بُو' }, t('bou → boū', 'bu → bū')],
          ],
        },
        {
          kind: 'text',
          title: t('Les petites lettres du muṣḥaf', 'The small letters of the muṣḥaf'),
          body: t(
            "Le muṣḥaf écrit parfois l'allongement avec une petite lettre : un petit alif vertical ٰ au-dessus de la lettre (مَٰلِكِ : « māliki »), un petit wāw ۥ ou un petit yāʾ ۦ après le pronom « hu / hi ». Lisez-les comme des voyelles longues. À la fin d'un mot, ى (avec ou sans petit alif) se lit aussi « ā ».",
            'The muṣḥaf sometimes writes the lengthening with a small letter: a small upright alif ٰ above the letter (مَٰلِكِ: "māliki"), or a small wāw ۥ or small yāʾ ۦ after the pronoun "hu / hi". Read them as long vowels. At the end of a word, ى (with or without a small alif) also reads "ā".',
          ),
        },
        {
          kind: 'examples',
          title: t('Dans le Coran', 'In the Qur\'an'),
          size: 'lg',
          items: [
            { ar: 'نَارُ', tr: 'nāru', ref: '104:6' },
            { ar: 'صُدُورِ', tr: 'ṣudūri', ref: '114:5' },
            { ar: 'دِينِ', tr: 'dīni', ref: '109:6' },
            { ar: 'مَٰلِكِ', tr: 'māliki', ref: '1:4', note: t('Petit alif : « mā ».', 'Small alif: "mā".') },
            { ar: 'إِلَٰهِ', tr: 'ilāhi', ref: '114:3' },
            { ar: 'لَّهُۥ', tr: 'lahū', ref: '112:4', note: t('Petit wāw : « hū ».', 'Small wāw: "hū".') },
            { ar: 'عَلَىٰ', tr: 'ʿalā', ref: '107:3', note: t('ى en fin de mot : « ā ».', 'Final ى: "ā".') },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'm3-1', prompt: t('Comment lit-on ce mot ?', 'How is this word read?'), ar: 'نَارُ', choices: [t('nāru', 'nāru'), t('naru', 'naru'), t('nūra', 'nūra'), t('nīri', 'nīri')], answer: 0 },
          { id: 'm3-2', prompt: t('Comment lit-on ce mot ?', 'How is this word read?'), ar: 'دِينِ', choices: [t('dīni', 'dīni'), t('dini', 'dini'), t('dāni', 'dāni'), t('dūnu', 'dūnu')], answer: 0 },
          { id: 'm3-3', prompt: t('Quelle lettre allonge un son « ou » ?', 'Which letter stretches a "u" sound?'), choices: [ar('و'), ar('ا'), ar('ي'), ar('ه')], answer: 0 },
          { id: 'm3-4', prompt: t('Que signifie le petit alif ٰ au-dessus d\'une lettre ?', 'What does a small alif ٰ above a letter mean?'), choices: [t('Allonger en « ā »', 'Stretch to "ā"'), t('Ne pas lire la lettre', 'Skip the letter'), t('Ajouter un « n »', 'Add an "n"'), t('Doubler la lettre', 'Double the letter')], answer: 0 },
          { id: 'm3-5', prompt: t('Combien de temps dure une voyelle longue simple ?', 'How long does a plain long vowel last?'), choices: [t('2 temps', '2 counts'), t('1 temps', '1 count'), t('4 temps', '4 counts'), t('6 temps', '6 counts')], answer: 0 },
          { id: 'm3-6', prompt: t('Comment lit-on ce mot ?', 'How is this word read?'), ar: 'لَهُۥ', choices: [t('lahū', 'lahū'), t('lahu', 'lahu'), t('lahā', 'lahā'), t('lahī', 'lahī')], answer: 0 },
        ],
      },
    },
    {
      id: 'mushaf-4',
      emblem: 'رَبِّ',
      minutes: 9,
      title: t('La shadda : la lettre doublée', 'Shadda: the doubled letter'),
      summary: t('Appuyer sur une lettre.', 'Leaning on a letter.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            'La shadda ّ ressemble à un petit « w » posé sur la lettre. Elle indique que la lettre est doublée : la première fois sans voyelle (elle ferme la syllabe d\'avant), la deuxième fois avec la voyelle écrite. رَبِّ se lit « rab-bi », en appuyant sur le « b ».',
            'Shadda ّ looks like a small "w" sitting on the letter. It means the letter is doubled: first without a vowel (closing the syllable before), then again with the written vowel. رَبِّ reads "rab-bi", pressing on the "b".',
          ),
        },
        {
          kind: 'tip',
          body: t(
            "La voyelle d'une lettre avec shadda s'écrit au-dessus de la shadda (fatḥa, ḍamma) ou juste en dessous d'elle (kasra).",
            'The vowel of a letter with shadda is written above the shadda (fatḥa, ḍamma) or just under it (kasra).',
          ),
        },
        {
          kind: 'examples',
          title: t('Dans le Coran', 'In the Qur\'an'),
          size: 'lg',
          items: [
            { ar: 'رَبِّ', tr: 'rabbi', ref: '1:2' },
            { ar: 'شَرِّ', tr: 'sharri', ref: '113:2' },
            { ar: 'تَبَّ', tr: 'tabba', ref: '111:1' },
            { ar: 'إِيَّاكَ', tr: 'iyyāka', ref: '1:5' },
            { ar: 'حَمَّالَةَ', tr: 'ḥammālata', ref: '111:4' },
            { ar: 'كَلَّا', tr: 'kallā', ref: '104:4' },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'm4-1', prompt: t('Comment lit-on ce mot ?', 'How is this word read?'), ar: 'رَبِّ', choices: [t('rabbi', 'rabbi'), t('rabi', 'rabi'), t('rubbi', 'rubbi'), t('rabba', 'rabba')], answer: 0 },
          { id: 'm4-2', prompt: t('Que fait la shadda ?', 'What does shadda do?'), choices: [t('Elle double la lettre', 'It doubles the letter'), t('Elle allonge la voyelle', 'It lengthens the vowel'), t('Elle ajoute un « n »', 'It adds an "n"'), t('Elle rend la lettre muette', 'It silences the letter')], answer: 0 },
          { id: 'm4-3', prompt: t('Comment lit-on ce mot ?', 'How is this word read?'), ar: 'شَرِّ', choices: [t('sharri', 'sharri'), t('shari', 'shari'), t('sharra', 'sharra'), t('shurru', 'shurru')], answer: 0 },
          { id: 'm4-4', prompt: t('Comment lit-on ce mot ?', 'How is this word read?'), ar: 'تَبَّ', choices: [t('tabba', 'tabba'), t('taba', 'taba'), t('tubba', 'tubba'), t('tabbā', 'tabbā')], answer: 0 },
          { id: 'm4-5', prompt: t('Quel signe est une shadda ?', 'Which sign is a shadda?'), choices: [ar('ّ'), ar('ۡ'), ar('ٌ'), ar('ٰ')], answer: 0 },
        ],
      },
    },
    {
      id: 'mushaf-5',
      emblem: 'ٱلۡ',
      minutes: 12,
      title: t('Hamza, alif de liaison et « al- »', 'Hamza, connecting alif and "al-"'),
      summary: t('Quand prononcer l\'alif, et les lettres solaires et lunaires.', 'When to pronounce the alif, and sun and moon letters.'),
      blocks: [
        {
          kind: 'text',
          title: t('Deux sortes d\'alif au début des mots', 'Two kinds of alif at the start of words'),
          body: t(
            "Un alif qui porte une hamza (أ ou إ) se prononce toujours. Un alif surmonté d'une petite tête de ص (ٱ) est un alif de liaison, la hamzat al-waṣl : on le saute quand on enchaîne avec le mot d'avant, et on ne le prononce que si l'on commence la lecture par ce mot. Dans « al- », on le commence alors par « a ».",
            'An alif carrying a hamza (أ or إ) is always pronounced. An alif topped with the small head of a ص (ٱ) is a connecting alif, hamzat al-waṣl: skip it when you run on from the previous word, and only pronounce it when you start reading at that word. For "al-", you then start with "a".',
          ),
        },
        {
          kind: 'text',
          title: t('Lettres lunaires : on entend le « l »', 'Moon letters: the "l" is heard'),
          body: t(
            "Devant 14 lettres, le lām de « al- » porte un sukūn et se prononce clairement : ٱلۡحَمۡدُ « al-ḥamdu ». On les appelle lunaires. Un moyen de les retenir : ce sont toutes les lettres qui ne sont pas solaires.",
            'Before 14 letters, the lām of "al-" carries a sukūn and is pronounced clearly: ٱلۡحَمۡدُ "al-ḥamdu". These are the moon letters. An easy way to remember them: they are all the letters that are not sun letters.',
          ),
        },
        {
          kind: 'text',
          title: t('Lettres solaires : le « l » disparaît', 'Sun letters: the "l" disappears'),
          body: t(
            "Devant 14 autres lettres, le lām ne porte aucun signe et ne se prononce pas : il fond dans la lettre suivante, qui prend une shadda. ٱلنَّاسِ se lit « an-nāsi », pas « al-nāsi ». Les lettres solaires sont : ت ث د ذ ر ز س ش ص ض ط ظ ل ن.",
            'Before 14 other letters, the lām carries no sign and is not pronounced: it melts into the next letter, which takes a shadda. ٱلنَّاسِ reads "an-nāsi", not "al-nāsi". The sun letters are: ت ث د ذ ر ز س ش ص ض ط ظ ل ن.',
          ),
        },
        {
          kind: 'examples',
          title: t('Lunaires et solaires', 'Moon and sun'),
          size: 'lg',
          items: [
            { ar: 'ٱلۡحَمۡدُ', tr: 'al-ḥamdu', ref: '1:2', tag: 'moon' },
            { ar: 'ٱلۡفَلَقِ', tr: 'al-falaqi', ref: '113:1', tag: 'moon' },
            { ar: 'ٱلۡكَوۡثَرَ', tr: 'al-kawthara', ref: '108:1', tag: 'moon' },
            { ar: 'ٱلنَّاسِ', tr: 'an-nāsi', ref: '114:1', tag: 'sun' },
            { ar: 'ٱلدِّينِ', tr: 'ad-dīni', ref: '1:4', tag: 'sun' },
            { ar: 'ٱلصَّمَدُ', tr: 'aṣ-ṣamadu', ref: '112:2', tag: 'sun' },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'm5-1', prompt: t('Le lām se prononce-t-il ici ?', 'Is the lām pronounced here?'), ar: 'ٱلنَّاسِ', choices: [t('Non, lettre solaire', 'No, sun letter'), t('Oui, lettre lunaire', 'Yes, moon letter')], answer: 0 },
          { id: 'm5-2', prompt: t('Le lām se prononce-t-il ici ?', 'Is the lām pronounced here?'), ar: 'ٱلۡفَلَقِ', choices: [t('Oui, lettre lunaire', 'Yes, moon letter'), t('Non, lettre solaire', 'No, sun letter')], answer: 0 },
          { id: 'm5-3', prompt: t('Comment lit-on ce mot en début de lecture ?', 'How is this word read at the start of a reading?'), ar: 'ٱلدِّينِ', choices: [t('ad-dīni', 'ad-dīni'), t('al-dīni', 'al-dīni'), t('ladīni', 'ladīni'), t('dīni', 'dīni')], answer: 0 },
          { id: 'm5-4', prompt: t('Laquelle est une lettre solaire ?', 'Which one is a sun letter?'), choices: [ar('ص'), ar('ق'), ar('ب'), ar('ع')], answer: 0 },
          { id: 'm5-5', prompt: t('Laquelle est une lettre lunaire ?', 'Which one is a moon letter?'), choices: [ar('م'), ar('ن'), ar('ر'), ar('ت')], answer: 0 },
          { id: 'm5-6', prompt: t('Que fait-on de ٱ quand on enchaîne avec le mot d\'avant ?', 'What happens to ٱ when you run on from the previous word?'), choices: [t('On ne le prononce pas', 'It is not pronounced'), t('On le prononce « a »', 'It is pronounced "a"'), t('On le prononce « i »', 'It is pronounced "i"'), t('On s\'arrête dessus', 'You stop on it')], answer: 0 },
        ],
      },
    },
    {
      id: 'mushaf-6',
      emblem: 'ۚ ۖ',
      minutes: 10,
      title: t('Les signes particuliers du muṣḥaf', 'Special signs of the muṣḥaf'),
      summary: t('Lettres muettes, petites lettres et signes d\'arrêt.', 'Silent letters, small letters and stop signs.'),
      blocks: [
        {
          kind: 'text',
          title: t('Lettres écrites mais non lues', 'Letters written but not read'),
          body: t(
            "Le muṣḥaf conserve l'orthographe d'origine. Quelques lettres sont écrites mais ne se lisent pas. Un petit cercle ۟ au-dessus d'une lettre signifie qu'elle ne se lit jamais, comme l'alif après le wāw de ءَامَنُواْ. Un petit rectangle ۠ signifie qu'elle se lit seulement si l'on s'arrête dessus, comme dans أَنَا۠ : « ana » en enchaînant, « anā » à l'arrêt.",
            'The muṣḥaf keeps its original spelling. A few letters are written but not read. A small circle ۟ above a letter means it is never read, like the alif after the wāw in ءَامَنُواْ. A small rectangle ۠ means it is read only when you stop on it, as in أَنَا۠: "ana" when running on, "anā" when stopping.',
          ),
        },
        {
          kind: 'examples',
          size: 'lg',
          items: [
            { ar: 'ءَامَنُواْ', tr: 'āmanū', ref: '103:3', note: t('Le dernier alif ne se lit pas.', 'The last alif is silent.') },
            { ar: 'أَنَا۠', tr: 'ana / anā', ref: '109:4' },
            { ar: 'لَيُنۢبَذَنَّ', tr: 'layumbadhanna', ref: '104:4', note: t('Petit mīm ۢ : le nūn se lit « m ». Voir la leçon iqlāb.', 'Small mīm ۢ: the nūn is read "m". See the iqlāb lesson.') },
          ],
        },
        {
          kind: 'text',
          title: t('Les signes d\'arrêt', 'Stop signs'),
          body: t(
            'De petits signes au-dessus de la ligne indiquent où l\'on peut s\'arrêter pour reprendre son souffle. Ils ne se lisent pas.',
            'Small signs above the line show where you may stop to take a breath. They are not read aloud.',
          ),
        },
        {
          kind: 'table',
          head: [t('Signe', 'Sign'), t('Sens', 'Meaning')],
          rows: [
            [{ ar: 'ۘ' }, t('Arrêt obligatoire', 'Stop is required')],
            [{ ar: 'ۙ' }, t('Ne pas s\'arrêter ici', 'Do not stop here')],
            [{ ar: 'ۚ' }, t('Arrêt permis, au choix', 'Stopping is allowed, your choice')],
            [{ ar: 'ۖ' }, t('Arrêt permis, mieux vaut continuer', 'Stopping is allowed, carrying on is better')],
            [{ ar: 'ۗ' }, t('Arrêt permis, mieux vaut s\'arrêter', 'Stopping is allowed, stopping is better')],
            [{ ar: 'ۛ ... ۛ' }, t('S\'arrêter à l\'un des deux signes, pas aux deux', 'Stop at one of the two signs, not both')],
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'm6-1', prompt: t('Que signifie ce signe au-dessus d\'une lettre ?', 'What does this sign above a letter mean?'), ar: 'ا۟', choices: [t('La lettre ne se lit jamais', 'The letter is never read'), t('La lettre est doublée', 'The letter is doubled'), t('La lettre est longue', 'The letter is long'), t('Arrêt obligatoire', 'Stop required')], answer: 0 },
          { id: 'm6-2', prompt: t('Que signifie ce signe ?', 'What does this sign mean?'), ar: 'ۘ', choices: [t('Arrêt obligatoire', 'Stop is required'), t('Ne pas s\'arrêter', 'Do not stop'), t('Arrêt au choix', 'Stop is optional'), t('Lettre muette', 'Silent letter')], answer: 0 },
          { id: 'm6-3', prompt: t('Que signifie ce signe ?', 'What does this sign mean?'), ar: 'ۙ', choices: [t('Ne pas s\'arrêter ici', 'Do not stop here'), t('Arrêt obligatoire', 'Stop is required'), t('Arrêt au choix', 'Stop is optional'), t('Fin de sourate', 'End of surah')], answer: 0 },
          { id: 'm6-4', prompt: t('Comment lit-on ce mot en enchaînant ?', 'How is this word read when running on?'), ar: 'ءَامَنُواْ', choices: [t('āmanū', 'āmanū'), t('āmanūā', 'āmanūā'), t('amanu', 'amanu'), t('āmanūn', 'āmanūn')], answer: 0 },
          { id: 'm6-5', prompt: t('Que signifie ce signe ?', 'What does this sign mean?'), ar: 'ۚ', choices: [t('Arrêt permis, au choix', 'Stopping allowed, your choice'), t('Arrêt obligatoire', 'Stop is required'), t('Ne pas s\'arrêter', 'Do not stop'), t('Lire plus long', 'Read longer')], answer: 0 },
        ],
      },
    },
  ],
};
