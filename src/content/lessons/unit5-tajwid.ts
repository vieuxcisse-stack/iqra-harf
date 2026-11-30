import type { Question, Unit } from '../../types';
import { t } from '../helpers';

type R = { key: string; label: ReturnType<typeof t> };

const IZHAR: R = { key: 'izhar', label: t('Iẓhār (clair)', 'Iẓhār (clear)') };
const IDGHAM_G: R = { key: 'idgham-g', label: t('Idghām avec ghunna', 'Idghām with ghunna') };
const IDGHAM_NG: R = { key: 'idgham-ng', label: t('Idghām sans ghunna', 'Idghām without ghunna') };
const IQLAB: R = { key: 'iqlab', label: t('Iqlāb', 'Iqlāb') };
const IKHFA: R = { key: 'ikhfa', label: t('Ikhfāʾ (caché)', 'Ikhfāʾ (hidden)') };
const NUN_RULES = [IZHAR, IDGHAM_G, IDGHAM_NG, IQLAB, IKHFA];

/** "Which rule is this?" question, with the right rule first (choices are shuffled at runtime). */
function which(id: string, ar: string, right: R, others: R[], explain?: ReturnType<typeof t>): Question {
  const wrong = others.filter((o) => o.key !== right.key).slice(0, 3);
  return {
    id,
    prompt: t('Quelle règle s\'applique ici ?', 'Which rule applies here?'),
    ar,
    choices: [right.label, ...wrong.map((w) => w.label)],
    answer: 0,
    explain,
  };
}

const MIM_IKHFA: R = { key: 'ikhfa-shafawi', label: t('Ikhfāʾ shafawī', 'Ikhfāʾ shafawī') };
const MIM_IDGHAM: R = { key: 'idgham-shafawi', label: t('Idghām shafawī', 'Idghām shafawī') };
const MIM_IZHAR: R = { key: 'izhar-shafawi', label: t('Iẓhār shafawī', 'Iẓhār shafawī') };
const MIM_RULES = [MIM_IKHFA, MIM_IDGHAM, MIM_IZHAR];

const M2: R = { key: 'madd-2', label: t('2 temps', '2 counts') };
const M45: R = { key: 'madd-4', label: t('4 ou 5 temps', '4 or 5 counts') };
const M6: R = { key: 'madd-6', label: t('6 temps', '6 counts') };
const M246: R = { key: 'madd-246', label: t('2, 4 ou 6 temps', '2, 4 or 6 counts') };

export const unit5: Unit = {
  id: 'tajwid',
  title: t('Le tajwīd', 'Tajwīd'),
  summary: t(
    'Les règles qui embellissent et protègent la récitation.',
    'The rules that beautify and protect recitation.',
  ),
  lessons: [
    {
      id: 'tajwid-1',
      emblem: 'مَخَارِج',
      minutes: 10,
      title: t('Le tajwīd et les points de sortie', 'Tajwīd and points of articulation'),
      summary: t('Où naissent les sons.', 'Where sounds are made.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Le mot tajwīd veut dire « bien faire ». C'est l'art de donner à chaque lettre son droit : son point de sortie, ses qualités et les règles qui la touchent selon ses voisines. Le Coran a été transmis oralement, de maître à élève, avec cette prononciation ; les règles écrites servent à la décrire et à la préserver.",
            'The word tajwīd means "doing well". It is the art of giving each letter its due: its point of articulation, its qualities, and the rules that affect it depending on its neighbours. The Qur\'an was passed down orally, from teacher to student, with this pronunciation; the written rules describe and preserve it.',
          ),
        },
        {
          kind: 'table',
          title: t('Les cinq zones de sortie', 'The five areas of articulation'),
          head: [t('Zone', 'Area'), t('Lettres', 'Letters')],
          rows: [
            [t('Le vide intérieur (al-jawf)', 'The inner cavity (al-jawf)'), t('Les lettres d\'allongement ا و ي', 'The lengthening letters ا و ي')],
            [t('La gorge (al-ḥalq)', 'The throat (al-ḥalq)'), { ar: 'ء ه ع ح غ خ' }],
            [t('La langue (al-lisān)', 'The tongue (al-lisān)'), { ar: 'ق ك ج ش ي ض ل ن ر ط د ت ص س ز ظ ذ ث' }],
            [t('Les lèvres (ash-shafatān)', 'The lips (ash-shafatān)'), { ar: 'ف ب م و' }],
            [t('Le nez (al-khayshūm)', 'The nose (al-khayshūm)'), t('La ghunna, le son nasal de ن et م', 'Ghunna, the nasal sound of ن and م')],
          ],
        },
        {
          kind: 'tip',
          body: t(
            "Pour trouver le point de sortie d'une lettre, mettez-la avec un sukūn après une hamza avec fatḥa : أَبۡ, أَتۡ, أَقۡ. Là où le son s'arrête, c'est son point de sortie.",
            'To find where a letter is made, put it with a sukūn after a hamza with fatḥa: أَبۡ, أَتۡ, أَقۡ. Where the sound stops is its point of articulation.',
          ),
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 't1-1', prompt: t('D\'où sort la lettre ع ?', 'Where is ع made?'), choices: [t('La gorge', 'The throat'), t('Les lèvres', 'The lips'), t('La langue', 'The tongue'), t('Le nez', 'The nose')], answer: 0 },
          { id: 't1-2', prompt: t('D\'où sort la lettre ف ?', 'Where is ف made?'), choices: [t('Les lèvres', 'The lips'), t('La gorge', 'The throat'), t('La langue', 'The tongue'), t('Le vide intérieur', 'The inner cavity')], answer: 0 },
          { id: 't1-3', prompt: t('Que veut dire « tajwīd » ?', 'What does "tajwīd" mean?'), choices: [t('Bien faire', 'Doing well'), t('Lire vite', 'Reading fast'), t('Chanter', 'Singing'), t('Écrire', 'Writing')], answer: 0 },
          { id: 't1-4', prompt: t('D\'où vient la ghunna ?', 'Where does ghunna come from?'), choices: [t('Le nez', 'The nose'), t('La gorge', 'The throat'), t('Les lèvres', 'The lips'), t('La langue', 'The tongue')], answer: 0 },
          { id: 't1-5', prompt: t('Laquelle est une lettre de la gorge ?', 'Which one is a throat letter?'), choices: [{ text: 'ه', ar: true }, { text: 'ك', ar: true }, { text: 'ب', ar: true }, { text: 'ش', ar: true }], answer: 0 },
        ],
      },
    },
    {
      id: 'tajwid-2',
      emblem: 'ق ط',
      minutes: 12,
      title: t('Lettres lourdes et légères', 'Heavy and light letters'),
      summary: t('Tafkhīm et tarqīq, le rāʾ et le nom d\'Allah.', 'Tafkhīm and tarqīq, rāʾ and the name of Allah.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Sept lettres sont toujours lourdes (tafkhīm) : خ ص ض غ ط ق ظ. On les prononce l'arrière de la langue relevé, ce qui remplit la bouche et assombrit la voyelle. Toutes les autres sont légères (tarqīq), sauf trois cas particuliers : le rāʾ, le lām du nom d'Allah, et l'alif, qui suit la lettre d'avant.",
            'Seven letters are always heavy (tafkhīm): خ ص ض غ ط ق ظ. They are said with the back of the tongue raised, filling the mouth and darkening the vowel. All other letters are light (tarqīq), except three special cases: rāʾ, the lām in the name of Allah, and alif, which follows the letter before it.',
          ),
        },
        {
          kind: 'examples',
          title: t('Lettres toujours lourdes', 'Always-heavy letters'),
          items: [
            { ar: 'ٱلصَّمَدُ', tr: 'aṣ-ṣamadu', ref: '112:2', tag: 'heavy' },
            { ar: 'خَلَقَ', tr: 'khalaqa', ref: '113:2', tag: 'heavy' },
            { ar: 'طَيۡرًا', tr: 'ṭayran', ref: '105:3', tag: 'heavy' },
            { ar: 'ٱلۡمُسۡتَقِيمَ', tr: 'al-mustaqīma', ref: '1:6', tag: 'heavy' },
          ],
        },
        {
          kind: 'text',
          title: t('Le rāʾ', 'Rāʾ'),
          body: t(
            "Le rāʾ est lourd avec une fatḥa ou une ḍamma, ou quand il a un sukūn après une fatḥa ou une ḍamma. Il est léger avec une kasra, ou quand il a un sukūn après une kasra. (Il existe quelques exceptions, par exemple quand une lettre lourde le suit : vous les verrez avec votre enseignant.)",
            'Rāʾ is heavy with fatḥa or ḍamma, or when it has a sukūn after a fatḥa or ḍamma. It is light with kasra, or when it has a sukūn after a kasra. (There are a few exceptions, for example when a heavy letter follows it: your teacher will show you these.)',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'رَبِّ', tr: 'rabbi', ref: '1:2', tag: 'heavy', note: t('Lourd : fatḥa.', 'Heavy: fatḥa.') },
            { ar: 'نَصۡرُ', tr: 'naṣru', ref: '110:1', tag: 'heavy', note: t('Lourd : ḍamma.', 'Heavy: ḍamma.') },
            { ar: 'خُسۡرٍ', tr: 'khusrin', ref: '103:2', tag: 'heavy', note: t('Lourd : sukūn après ḍamma.', 'Heavy: sukūn after ḍamma.') },
            { ar: 'شَرِّ', tr: 'sharri', ref: '113:2', tag: 'light', note: t('Léger : kasra.', 'Light: kasra.') },
            { ar: 'رِحۡلَةَ', tr: 'riḥlata', ref: '106:2', tag: 'light', note: t('Léger : kasra.', 'Light: kasra.') },
            { ar: 'وَٱسۡتَغۡفِرۡهُ', tr: 'wastaghfirhu', ref: '110:3', tag: 'light', note: t('Léger : sukūn après kasra.', 'Light: sukūn after kasra.') },
          ],
        },
        {
          kind: 'text',
          title: t('Le nom d\'Allah', 'The name of Allah'),
          body: t(
            "Le lām du nom ٱللَّه est lourd après une fatḥa ou une ḍamma, et léger après une kasra.",
            'The lām in the name ٱللَّه is heavy after a fatḥa or ḍamma, and light after a kasra.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'هُوَ ٱللَّهُ', tr: 'huwa-llāhu', ref: '112:1', tag: 'heavy', note: t('Lourd : après fatḥa.', 'Heavy: after fatḥa.') },
            { ar: 'نَصۡرُ ٱللَّهِ', tr: 'naṣru-llāhi', ref: '110:1', tag: 'heavy', note: t('Lourd : après ḍamma.', 'Heavy: after ḍamma.') },
            { ar: 'بِسۡمِ ٱللَّهِ', tr: 'bismi-llāhi', ref: '1:1', tag: 'light', note: t('Léger : après kasra.', 'Light: after kasra.') },
            { ar: 'دِينِ ٱللَّهِ', tr: 'dīni-llāhi', ref: '110:2', tag: 'light', note: t('Léger : après kasra.', 'Light: after kasra.') },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 't2-1', prompt: t('Laquelle est une lettre toujours lourde ?', 'Which letter is always heavy?'), choices: [{ text: 'ق', ar: true }, { text: 'ك', ar: true }, { text: 'س', ar: true }, { text: 'ت', ar: true }], answer: 0 },
          { id: 't2-2', prompt: t('Le rāʾ est-il lourd ou léger ici ?', 'Is the rāʾ heavy or light here?'), ar: 'رَبِّ', choices: [t('Lourd', 'Heavy'), t('Léger', 'Light')], answer: 0 },
          { id: 't2-3', prompt: t('Le rāʾ est-il lourd ou léger ici ?', 'Is the rāʾ heavy or light here?'), ar: 'شَرِّ', choices: [t('Léger', 'Light'), t('Lourd', 'Heavy')], answer: 0 },
          { id: 't2-4', prompt: t('Le lām d\'Allah est-il lourd ou léger ici ?', 'Is the lām of Allah heavy or light here?'), ar: 'بِسۡمِ ٱللَّهِ', choices: [t('Léger', 'Light'), t('Lourd', 'Heavy')], answer: 0, explain: t('Il suit une kasra.', 'It follows a kasra.') },
          { id: 't2-5', prompt: t('Le lām d\'Allah est-il lourd ou léger ici ?', 'Is the lām of Allah heavy or light here?'), ar: 'هُوَ ٱللَّهُ', choices: [t('Lourd', 'Heavy'), t('Léger', 'Light')], answer: 0, explain: t('Il suit une fatḥa.', 'It follows a fatḥa.') },
          { id: 't2-6', prompt: t('Le rāʾ est-il lourd ou léger ici ?', 'Is the rāʾ heavy or light here?'), ar: 'خُسۡرٍ', choices: [t('Lourd', 'Heavy'), t('Léger', 'Light')], answer: 0, explain: t('Sukūn après une ḍamma.', 'Sukūn after a ḍamma.') },
        ],
      },
    },
    {
      id: 'tajwid-3',
      emblem: 'نۡ',
      minutes: 12,
      title: t('Nūn sākin et tanwīn (1) : iẓhār et iqlāb', 'Nūn sākin and tanwīn (1): iẓhār and iqlāb'),
      summary: t('Le « n » clair, et le « n » qui devient « m ».', 'The clear "n", and the "n" that turns into "m".'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Un nūn avec sukūn (nūn sākin) et le « n » caché du tanwīn suivent quatre règles, selon la lettre qui vient juste après : iẓhār, idghām, iqlāb et ikhfāʾ. Cette leçon couvre les deux plus simples.",
            'A nūn with sukūn (nūn sākin) and the hidden "n" of tanwīn follow four rules, depending on the letter right after them: iẓhār, idghām, iqlāb and ikhfāʾ. This lesson covers the two simplest.',
          ),
        },
        {
          kind: 'text',
          title: t('Iẓhār : le « n » clair', 'Iẓhār: the clear "n"'),
          body: t(
            "Devant les six lettres de la gorge (ء ه ع ح غ خ), le « n » se prononce clairement, sans nasaliser. Le muṣḥaf l'indique en mettant un sukūn sur le nūn, ou en écrivant les deux traits du tanwīn l'un au-dessus de l'autre.",
            'Before the six throat letters (ء ه ع ح غ خ), the "n" is said clearly, without nasal sound. The muṣḥaf shows this with a sukūn on the nūn, or by writing the two strokes of tanwīn one above the other.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'أَنۡعَمۡتَ', tr: 'anʿamta', ref: '1:7', tag: 'izhar' },
            { ar: 'مِّنۡ خَوۡفِۭ', tr: 'min khawf', ref: '106:4', tag: 'izhar' },
            { ar: 'عَنۡهُ', tr: 'ʿanhu', ref: '111:2', tag: 'izhar' },
            { ar: 'طَيۡرًا أَبَابِيلَ', tr: 'ṭayran abābīla', ref: '105:3', tag: 'izhar' },
          ],
        },
        {
          kind: 'text',
          title: t('Iqlāb : le « n » devient « m »', 'Iqlāb: the "n" becomes "m"'),
          body: t(
            "Devant ب seulement, le « n » se change en « m », caché entre les lèvres à peine fermées, avec une ghunna de deux temps. Le muṣḥaf place un petit mīm ۢ au-dessus du nūn ou à la place du second trait du tanwīn.",
            'Before ب only, the "n" changes into an "m", hidden between barely closed lips, with a two-count ghunna. The muṣḥaf places a small mīm ۢ over the nūn, or in place of the second stroke of tanwīn.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'لَيُنۢبَذَنَّ', tr: 'layumbadhanna', ref: '104:4', tag: 'iqlab' },
            { ar: 'مِنۢ بَعۡدِ', tr: 'mim baʿdi', ref: '98:4', tag: 'iqlab' },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          which('t3-1', 'أَنۡعَمۡتَ', IZHAR, NUN_RULES),
          which('t3-2', 'لَيُنۢبَذَنَّ', IQLAB, NUN_RULES),
          which('t3-3', 'مِّنۡ خَوۡفِۭ', IZHAR, NUN_RULES, t('خ est une lettre de la gorge.', 'خ is a throat letter.')),
          which('t3-4', 'مِنۢ بَعۡدِ', IQLAB, NUN_RULES, t('Le nūn est suivi de ب.', 'The nūn is followed by ب.')),
          { id: 't3-5', prompt: t('Combien de lettres pour l\'iẓhār ?', 'How many iẓhār letters are there?'), choices: [t('6', '6'), t('1', '1'), t('4', '4'), t('15', '15')], answer: 0 },
          which('t3-6', 'طَيۡرًا أَبَابِيلَ', IZHAR, NUN_RULES, t('Tanwīn suivi d\'une hamza.', 'Tanwīn followed by a hamza.')),
        ],
      },
    },
    {
      id: 'tajwid-4',
      emblem: 'يَرۡمُلُون',
      minutes: 12,
      title: t('Nūn sākin et tanwīn (2) : idghām', 'Nūn sākin and tanwīn (2): idghām'),
      summary: t('Fondre le « n » dans la lettre suivante.', 'Merging the "n" into the next letter.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Idghām veut dire « faire entrer ». Le « n » disparaît dans la lettre suivante, qui prend une shadda. Six lettres sont concernées, regroupées dans le mot يَرۡمُلُون. Le muṣḥaf l'indique en laissant le nūn sans aucun signe, ou en décalant les deux traits du tanwīn, et en mettant une shadda sur la lettre suivante.",
            'Idghām means "making something enter". The "n" disappears into the next letter, which takes a shadda. Six letters are involved, gathered in the word يَرۡمُلُون. The muṣḥaf shows this by leaving the nūn with no sign, or by staggering the two strokes of tanwīn, and by putting a shadda on the next letter.',
          ),
        },
        {
          kind: 'text',
          title: t('Avec ghunna : ي ن م و', 'With ghunna: ي ن م و'),
          body: t(
            "Devant ي ن م و, le « n » fond dans la lettre en gardant une ghunna (son nasal) de deux temps.",
            'Before ي ن م و, the "n" merges into the letter while keeping a two-count ghunna (nasal sound).',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'مِّن مَّسَدِۭ', tr: 'mim-masad', ref: '111:5', tag: 'idgham-g' },
            { ar: 'لَهَبٖ وَتَبَّ', tr: 'lahabiw-watabb', ref: '111:1', tag: 'idgham-g' },
            { ar: 'عَابِدٞ مَّا', tr: 'ʿābidum-mā', ref: '109:4', tag: 'idgham-g' },
            { ar: 'مَن يَقُولُ', tr: 'may-yaqūlu', ref: '2:8', tag: 'idgham-g' },
          ],
        },
        {
          kind: 'text',
          title: t('Sans ghunna : ل ر', 'Without ghunna: ل ر'),
          body: t(
            "Devant ل et ر, le « n » fond complètement, sans aucun son nasal.",
            'Before ل and ر, the "n" merges completely, with no nasal sound at all.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'يَكُن لَّهُۥ', tr: 'yakul-lahū', ref: '112:4', tag: 'idgham-ng' },
            { ar: 'وَيۡلٞ لِّكُلِّ', tr: 'waylul-likulli', ref: '104:1', tag: 'idgham-ng' },
            { ar: 'هُمَزَةٖ لُّمَزَةٍ', tr: 'humazatil-lumazah', ref: '104:1', tag: 'idgham-ng' },
          ],
        },
        {
          kind: 'tip',
          body: t(
            "L'idghām ne se fait qu'entre deux mots. À l'intérieur d'un même mot (quatre mots dans le Coran, comme دُنۡيَا), le nūn reste clair.",
            'Idghām only happens between two words. Inside a single word (four words in the Qur\'an, such as دُنۡيَا), the nūn stays clear.',
          ),
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          which('t4-1', 'مِّن مَّسَدِۭ', IDGHAM_G, NUN_RULES),
          which('t4-2', 'يَكُن لَّهُۥ', IDGHAM_NG, NUN_RULES),
          which('t4-3', 'لَهَبٖ وَتَبَّ', IDGHAM_G, NUN_RULES),
          which('t4-4', 'وَيۡلٞ لِّكُلِّ', IDGHAM_NG, NUN_RULES),
          which('t4-5', 'أَنۡعَمۡتَ', IZHAR, NUN_RULES),
          { id: 't4-6', prompt: t('Quelles lettres donnent un idghām sans ghunna ?', 'Which letters give idghām without ghunna?'), choices: [t('ل et ر', 'ل and ر'), t('ي et و', 'ي and و'), t('م et ن', 'م and ن'), t('ب seulement', 'ب only')], answer: 0 },
        ],
      },
    },
    {
      id: 'tajwid-5',
      emblem: 'مِن شَرِّ',
      minutes: 12,
      title: t('Nūn sākin et tanwīn (3) : ikhfāʾ', 'Nūn sākin and tanwīn (3): ikhfāʾ'),
      summary: t('Le « n » caché, à mi-chemin.', 'The hidden "n", halfway between.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Devant les quinze lettres restantes, le « n » n'est ni clair ni fondu : il est caché. La langue ne touche pas tout à fait le palais ; le son passe par le nez pendant deux temps et la bouche se prépare déjà pour la lettre suivante. Le muṣḥaf l'indique, comme pour l'idghām, par un nūn sans signe ou un tanwīn décalé, mais sans shadda sur la lettre suivante.",
            'Before the remaining fifteen letters, the "n" is neither clear nor merged: it is hidden. The tongue does not quite touch the palate; the sound goes through the nose for two counts while the mouth already gets ready for the next letter. As with idghām, the muṣḥaf shows a nūn with no sign or a staggered tanwīn, but with no shadda on the next letter.',
          ),
        },
        {
          kind: 'table',
          title: t('Les 15 lettres de l\'ikhfāʾ', 'The 15 ikhfāʾ letters'),
          head: [t('Lettres', 'Letters')],
          rows: [[{ ar: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك' }]],
        },
        {
          kind: 'examples',
          items: [
            { ar: 'مِن شَرِّ', tr: 'min sharri', ref: '113:2', tag: 'ikhfa' },
            { ar: 'أَنتُمۡ', tr: 'antum', ref: '109:3', tag: 'ikhfa' },
            { ar: 'ٱلۡإِنسَٰنَ', tr: 'al-insāna', ref: '103:2', tag: 'ikhfa' },
            { ar: 'مِّن جُوعٖ', tr: 'min jūʿ', ref: '106:4', tag: 'ikhfa' },
            { ar: 'عَن صَلَاتِهِمۡ', tr: 'ʿan ṣalātihim', ref: '107:5', tag: 'ikhfa' },
            { ar: 'نَارٗا ذَاتَ', tr: 'nāran dhāta', ref: '111:3', tag: 'ikhfa' },
          ],
        },
        {
          kind: 'tip',
          body: t(
            'Devant une lettre lourde (ص ض ط ظ ق), la ghunna de l\'ikhfāʾ devient lourde elle aussi ; devant une lettre légère, elle reste légère.',
            'Before a heavy letter (ص ض ط ظ ق), the ikhfāʾ ghunna becomes heavy too; before a light letter it stays light.',
          ),
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          which('t5-1', 'مِن شَرِّ', IKHFA, NUN_RULES),
          which('t5-2', 'أَنتُمۡ', IKHFA, NUN_RULES),
          which('t5-3', 'عَنۡهُ', IZHAR, NUN_RULES),
          which('t5-4', 'هُمَزَةٖ لُّمَزَةٍ', IDGHAM_NG, NUN_RULES),
          which('t5-5', 'مِّن جُوعٖ', IKHFA, NUN_RULES),
          which('t5-6', 'مِنۢ بَعۡدِ', IQLAB, NUN_RULES),
          which('t5-7', 'عَابِدٞ مَّا', IDGHAM_G, NUN_RULES),
        ],
      },
    },
    {
      id: 'tajwid-6',
      emblem: 'مۡ',
      minutes: 10,
      title: t('Le mīm sākin', 'Mīm sākin'),
      summary: t('Trois règles pour le mīm avec sukūn.', 'Three rules for mīm with sukūn.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Le mīm avec sukūn suit trois règles, dites « labiales » (shafawī) parce que le mīm sort des lèvres.",
            'Mīm with sukūn follows three rules, called "labial" (shafawī) because mīm is made with the lips.',
          ),
        },
        {
          kind: 'text',
          title: t('1. Ikhfāʾ shafawī, devant ب', '1. Ikhfāʾ shafawī, before ب'),
          body: t(
            "Les lèvres se touchent à peine et le mīm se cache avec une ghunna de deux temps.",
            'The lips barely touch and the mīm is hidden with a two-count ghunna.',
          ),
        },
        { kind: 'examples', items: [{ ar: 'تَرۡمِيهِم بِحِجَارَةٖ', tr: 'tarmīhim biḥijāratin', ref: '105:4', tag: 'ikhfa-shafawi' }] },
        {
          kind: 'text',
          title: t('2. Idghām shafawī, devant م', '2. Idghām shafawī, before م'),
          body: t(
            "Les deux mīm fusionnent en un mīm avec shadda, prononcé avec une ghunna de deux temps.",
            'The two mīms merge into one mīm with shadda, said with a two-count ghunna.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'عَلَيۡهِم مُّؤۡصَدَةٞ', tr: 'ʿalayhim-muʾṣadah', ref: '104:8', tag: 'idgham-shafawi' },
            { ar: 'أَطۡعَمَهُم مِّن', tr: 'aṭʿamahum-min', ref: '106:4', tag: 'idgham-shafawi' },
          ],
        },
        {
          kind: 'text',
          title: t('3. Iẓhār shafawī, devant toutes les autres lettres', '3. Iẓhār shafawī, before every other letter'),
          body: t(
            "Le mīm se prononce clairement, lèvres bien fermées, sans ghunna prolongée. Faites particulièrement attention devant و et ف, deux lettres des lèvres où l'on a tendance à cacher le mīm.",
            'The mīm is said clearly with the lips fully closed and no lengthened ghunna. Take special care before و and ف, two lip letters where people tend to hide the mīm.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'لَمۡ يَلِدۡ', tr: 'lam yalid', ref: '112:3', tag: 'izhar-shafawi' },
            { ar: 'أَلَمۡ تَرَ', tr: 'alam tara', ref: '105:1', tag: 'izhar-shafawi' },
            { ar: 'كَيۡدَهُمۡ فِي', tr: 'kaydahum fī', ref: '105:2', tag: 'izhar-shafawi' },
            { ar: 'وَلَمۡ يُولَدۡ', tr: 'wa lam yūlad', ref: '112:3', tag: 'izhar-shafawi' },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          which('t6-1', 'تَرۡمِيهِم بِحِجَارَةٖ', MIM_IKHFA, MIM_RULES),
          which('t6-2', 'عَلَيۡهِم مُّؤۡصَدَةٞ', MIM_IDGHAM, MIM_RULES),
          which('t6-3', 'لَمۡ يَلِدۡ', MIM_IZHAR, MIM_RULES),
          which('t6-4', 'كَيۡدَهُمۡ فِي', MIM_IZHAR, MIM_RULES, t('Devant ف, le mīm reste bien clair.', 'Before ف the mīm stays fully clear.')),
          which('t6-5', 'أَطۡعَمَهُم مِّن', MIM_IDGHAM, MIM_RULES),
        ],
      },
    },
    {
      id: 'tajwid-7',
      emblem: 'نّ مّ',
      minutes: 7,
      title: t('La ghunna de ن et م avec shadda', 'Ghunna of ن and م with shadda'),
      summary: t('Deux temps de son nasal.', 'Two counts of nasal sound.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Chaque fois que ن ou م porte une shadda, on le prononce avec une ghunna complète de deux temps : le son vibre dans le nez avant de passer à la voyelle. Pincez doucement le nez en le disant : si le son se coupe, la ghunna est bien là.",
            'Whenever ن or م carries a shadda, say it with a full two-count ghunna: the sound hums in the nose before moving to the vowel. Gently pinch your nose while saying it: if the sound cuts off, the ghunna is there.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'ٱلنَّاسِ', tr: 'an-nāsi', ref: '114:1', tag: 'ghunna' },
            { ar: 'إِنَّ', tr: 'inna', ref: '103:2', tag: 'ghunna' },
            { ar: 'ٱلۡجِنَّةِ', tr: 'al-jinnati', ref: '114:6', tag: 'ghunna' },
            { ar: 'حَمَّالَةَ', tr: 'ḥammālata', ref: '111:4', tag: 'ghunna' },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 't7-1', prompt: t('Combien de temps dure la ghunna ici ?', 'How long is the ghunna here?'), ar: 'إِنَّ', choices: [t('2 temps', '2 counts'), t('Aucune ghunna', 'No ghunna'), t('6 temps', '6 counts'), t('4 temps', '4 counts')], answer: 0 },
          { id: 't7-2', prompt: t('Où y a-t-il une ghunna complète ?', 'Where is there a full ghunna?'), choices: [{ text: 'ٱلنَّاسِ', ar: true }, { text: 'نَارُ', ar: true }, { text: 'عَنۡهُ', ar: true }, { text: 'مَلِكِ', ar: true }], answer: 0 },
          { id: 't7-3', prompt: t('D\'où vient la ghunna ?', 'Where does ghunna come from?'), choices: [t('Le nez', 'The nose'), t('La gorge', 'The throat'), t('Les lèvres', 'The lips'), t('La poitrine', 'The chest')], answer: 0 },
        ],
      },
    },
    {
      id: 'tajwid-8',
      emblem: 'قُطۡبُ جَدٍّ',
      minutes: 9,
      title: t('La qalqala : le rebond', 'Qalqala: the echo'),
      summary: t('Cinq lettres qui rebondissent.', 'Five letters that bounce.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Cinq lettres, ق ط ب ج د (réunies dans قُطۡبُ جَدٍّ), font un petit rebond quand elles ont un sukūn : le son se libère légèrement au lieu de s'étouffer. Le rebond est léger au milieu d'un mot, et plus fort quand on s'arrête sur la lettre en fin de verset.",
            'Five letters, ق ط ب ج د (gathered in قُطۡبُ جَدٍّ), make a small bounce when they have a sukūn: the sound is released slightly instead of being choked off. The bounce is light inside a word, and stronger when you stop on the letter at the end of a verse.',
          ),
        },
        {
          kind: 'examples',
          title: t('Au milieu des mots', 'Inside words'),
          items: [
            { ar: 'يَلِدۡ', tr: 'yalid', ref: '112:3', tag: 'qalqala' },
            { ar: 'يَجۡعَلۡ', tr: 'yajʿal', ref: '105:2', tag: 'qalqala' },
            { ar: 'ٱلۡأَبۡتَرُ', tr: 'al-abtaru', ref: '108:3', tag: 'qalqala' },
            { ar: 'أَدۡرَىٰكَ', tr: 'adrāka', ref: '104:5', tag: 'qalqala' },
          ],
        },
        {
          kind: 'examples',
          title: t('À l\'arrêt, en fin de verset', 'When stopping, at the end of a verse'),
          items: [
            { ar: 'ٱلۡفَلَقِ', tr: 'al-falaq', ref: '113:1', tag: 'qalqala' },
            { ar: 'وَقَبَ', tr: 'waqab', ref: '113:3', tag: 'qalqala' },
            { ar: 'أَحَدٌ', tr: 'aḥad', ref: '112:1', tag: 'qalqala' },
            { ar: 'ٱلۡحَطَبِ', tr: 'al-ḥaṭab', ref: '111:4', tag: 'qalqala' },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 't8-1', prompt: t('Laquelle est une lettre de qalqala ?', 'Which one is a qalqala letter?'), choices: [{ text: 'د', ar: true }, { text: 'ك', ar: true }, { text: 'ت', ar: true }, { text: 'ع', ar: true }], answer: 0 },
          { id: 't8-2', prompt: t('Laquelle est une lettre de qalqala ?', 'Which one is a qalqala letter?'), choices: [{ text: 'ق', ar: true }, { text: 'ف', ar: true }, { text: 'غ', ar: true }, { text: 'خ', ar: true }], answer: 0 },
          { id: 't8-3', prompt: t('Quand la qalqala est-elle la plus forte ?', 'When is qalqala strongest?'), choices: [t('À l\'arrêt, en fin de verset', 'When stopping at the end of a verse'), t('Avec une fatḥa', 'With a fatḥa'), t('Au début d\'un mot', 'At the start of a word'), t('Jamais', 'Never')], answer: 0 },
          { id: 't8-4', prompt: t('Y a-t-il une qalqala ici ?', 'Is there qalqala here?'), ar: 'يَلِدۡ', choices: [t('Oui, sur le د', 'Yes, on the د'), t('Non', 'No'), t('Oui, sur le ل', 'Yes, on the ل'), t('Oui, sur le ي', 'Yes, on the ي')], answer: 0 },
        ],
      },
    },
    {
      id: 'tajwid-9',
      emblem: 'مَدّ',
      minutes: 12,
      title: t('Les allongements (1)', 'Lengthening (1)'),
      summary: t('Madd naturel, madd de liaison, madd à l\'arrêt.', 'Natural madd, connecting madd, madd at a stop.'),
      blocks: [
        {
          kind: 'text',
          title: t('Le madd naturel : 2 temps', 'Natural madd: 2 counts'),
          body: t(
            "C'est la voyelle longue que vous connaissez : ا après fatḥa, و après ḍamma, ي après kasra, sans hamza ni sukūn juste après. Elle dure toujours deux temps, ni plus ni moins.",
            'This is the long vowel you already know: ا after fatḥa, و after ḍamma, ي after kasra, with no hamza or sukūn right after. It always lasts two counts, no more, no less.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'نَارُ', tr: 'nāru', ref: '104:6', tag: 'madd-2' },
            { ar: 'صُدُورِ', tr: 'ṣudūri', ref: '114:5', tag: 'madd-2' },
            { ar: 'ٱلرَّحِيمِ', tr: 'ar-raḥīmi', ref: '1:1', tag: 'madd-2' },
          ],
        },
        {
          kind: 'text',
          title: t('Le madd du pronom « hu » (ṣila)', 'Madd of the pronoun "hu" (ṣila)'),
          body: t(
            "Quand le pronom ه est entre deux voyelles, le muṣḥaf ajoute un petit wāw ou un petit yāʾ : on l'allonge de 2 temps. Si le mot suivant commence par une hamza, le petit wāw porte un signe de madd ٓ et l'on allonge de 4 ou 5 temps.",
            'When the pronoun ه sits between two vowels, the muṣḥaf adds a small wāw or yāʾ: stretch it for 2 counts. If the next word starts with a hamza, the small wāw carries a madd sign ٓ and you stretch it for 4 or 5 counts.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'لَّهُۥ كُفُوًا', tr: 'lahū kufuwan', ref: '112:4', tag: 'madd-2' },
            { ar: 'مَالَهُۥٓ أَخۡلَدَهُۥ', tr: 'mālahū akhladah', ref: '104:3', tag: 'madd-4' },
          ],
        },
        {
          kind: 'text',
          title: t('Le madd à l\'arrêt (ʿāriḍ li-s-sukūn) : 2, 4 ou 6 temps', 'Madd at a stop (ʿāriḍ li-s-sukūn): 2, 4 or 6 counts'),
          body: t(
            "Quand vous vous arrêtez sur un mot dont l'avant-dernière lettre est une lettre d'allongement, la dernière lettre prend un sukūn et l'allongement peut durer 2, 4 ou 6 temps. Choisissez une durée et gardez-la pendant toute la lecture.",
            'When you stop on a word whose second-to-last letter is a lengthening letter, the last letter takes a sukūn and the lengthening may last 2, 4 or 6 counts. Pick one length and keep it for the whole reading.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'نَسۡتَعِينُ', tr: 'nastaʿīn', ref: '1:5', tag: 'madd-246' },
            { ar: 'ٱلۡعَٰلَمِينَ', tr: 'al-ʿālamīn', ref: '1:2', tag: 'madd-246' },
            { ar: 'تَعۡبُدُونَ', tr: 'taʿbudūn', ref: '109:2', tag: 'madd-246' },
          ],
        },
        {
          kind: 'text',
          title: t('Le madd līn', 'Madd līn'),
          body: t(
            "Un و ou un ي avec sukūn après une fatḥa forme une diphtongue douce (« aw », « ay »). Elle ne s'allonge que si l'on s'arrête juste après : 2, 4 ou 6 temps.",
            'A و or ي with sukūn after a fatḥa makes a soft diphthong ("aw", "ay"). It is only stretched if you stop right after it: 2, 4 or 6 counts.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'قُرَيۡشٍ', tr: 'quraysh', ref: '106:1', tag: 'madd-246' },
            { ar: 'ٱلۡبَيۡتِ', tr: 'al-bayt', ref: '106:3', tag: 'madd-246' },
            { ar: 'خَوۡفِۭ', tr: 'khawf', ref: '106:4', tag: 'madd-246' },
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          which('t9-1', 'نَارُ', M2, [M2, M45, M6, M246]),
          which('t9-2', 'نَسۡتَعِينُ', M246, [M2, M45, M6, M246], t('À l\'arrêt, en fin de verset.', 'When stopping at the end of the verse.')),
          which('t9-3', 'لَّهُۥ كُفُوًا', M2, [M2, M45, M6, M246]),
          which('t9-4', 'قُرَيۡشٍ', M246, [M2, M45, M6, M246], t('Madd līn, à l\'arrêt.', 'Madd līn, when stopping.')),
          which('t9-5', 'مَالَهُۥٓ أَخۡلَدَهُۥ', M45, [M2, M45, M6, M246], t('Le petit wāw est suivi d\'une hamza.', 'The small wāw is followed by a hamza.')),
        ],
      },
    },
    {
      id: 'tajwid-10',
      emblem: 'آ',
      minutes: 12,
      title: t('Les allongements (2)', 'Lengthening (2)'),
      summary: t('Le signe ٓ : madd avec hamza ou sukūn.', 'The ٓ sign: madd with hamza or sukūn.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Le signe de madd ٓ, une petite vague au-dessus d'une lettre d'allongement, demande un allongement plus long que d'habitude. Sa durée dépend de ce qui suit.",
            'The madd sign ٓ, a small wave over a lengthening letter, calls for a longer stretch than usual. How long depends on what comes next.',
          ),
        },
        {
          kind: 'text',
          title: t('Madd muttaṣil : hamza dans le même mot, 4 ou 5 temps', 'Madd muttaṣil: hamza in the same word, 4 or 5 counts'),
          body: t(
            "La lettre d'allongement et la hamza sont dans le même mot. Cet allongement est obligatoire.",
            'The lengthening letter and the hamza are in the same word. This lengthening is required.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'جَآءَ', tr: 'jāʾa', ref: '110:1', tag: 'madd-4' },
            { ar: 'ٱلشِّتَآءِ', tr: 'ash-shitāʾi', ref: '106:2', tag: 'madd-4' },
            { ar: 'يُرَآءُونَ', tr: 'yurāʾūn', ref: '107:6', tag: 'madd-4' },
          ],
        },
        {
          kind: 'text',
          title: t('Madd munfaṣil : hamza au début du mot suivant, 4 ou 5 temps', 'Madd munfaṣil: hamza starting the next word, 4 or 5 counts'),
          body: t(
            "La lettre d'allongement termine un mot et la hamza commence le mot suivant. Dans la lecture de Ḥafṣ par la voie la plus répandue, on l'allonge de 4 ou 5 temps, comme le muttaṣil.",
            'The lengthening letter ends one word and the hamza starts the next. In Ḥafṣ by its most widespread route, it is stretched 4 or 5 counts, like muttaṣil.',
          ),
        },
        {
          kind: 'examples',
          items: [
            { ar: 'إِنَّآ أَعۡطَيۡنَٰكَ', tr: 'innā aʿṭaynāka', ref: '108:1', tag: 'madd-4' },
            { ar: 'وَمَآ أَدۡرَىٰكَ', tr: 'wa mā adrāka', ref: '104:5', tag: 'madd-4' },
            { ar: 'لَآ أَعۡبُدُ', tr: 'lā aʿbudu', ref: '109:2', tag: 'madd-4' },
          ],
        },
        {
          kind: 'text',
          title: t('Madd lāzim : sukūn ou shadda après, 6 temps', 'Madd lāzim: sukūn or shadda after, 6 counts'),
          body: t(
            "La lettre d'allongement est suivie d'une lettre avec shadda ou sukūn permanent. On l'allonge toujours de 6 temps.",
            'The lengthening letter is followed by a letter with a shadda or a permanent sukūn. It is always stretched 6 counts.',
          ),
        },
        { kind: 'examples', items: [{ ar: 'ٱلضَّآلِّينَ', tr: 'aḍ-ḍāllīn', ref: '1:7', tag: 'madd-6' }] },
        {
          kind: 'table',
          title: t('Résumé', 'Summary'),
          head: [t('Madd', 'Madd'), t('Cause', 'Cause'), t('Durée', 'Length')],
          rows: [
            [t('Naturel', 'Natural'), t('Rien après', 'Nothing after'), t('2', '2')],
            [t('Muttaṣil', 'Muttaṣil'), t('Hamza, même mot', 'Hamza, same word'), t('4 ou 5', '4 or 5')],
            [t('Munfaṣil', 'Munfaṣil'), t('Hamza, mot suivant', 'Hamza, next word'), t('4 ou 5', '4 or 5')],
            [t('Lāzim', 'Lāzim'), t('Shadda ou sukūn permanent', 'Shadda or permanent sukūn'), t('6', '6')],
            [t('ʿĀriḍ, līn', 'ʿĀriḍ, līn'), t('Arrêt', 'Stopping'), t('2, 4 ou 6', '2, 4 or 6')],
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          which('t10-1', 'جَآءَ', M45, [M2, M45, M6, M246], t('Madd muttaṣil.', 'Madd muttaṣil.')),
          which('t10-2', 'ٱلضَّآلِّينَ', M6, [M2, M45, M6, M246], t('Madd lāzim.', 'Madd lāzim.')),
          which('t10-3', 'إِنَّآ أَعۡطَيۡنَٰكَ', M45, [M2, M45, M6, M246], t('Madd munfaṣil.', 'Madd munfaṣil.')),
          which('t10-4', 'ٱلرَّحِيمِ', M2, [M2, M45, M6, M246], t('Madd naturel, en enchaînant.', 'Natural madd, when running on.')),
          { id: 't10-5', prompt: t('Quel madd est obligatoire ?', 'Which madd is required?'), choices: [t('Muttaṣil (même mot)', 'Muttaṣil (same word)'), t('ʿĀriḍ (à l\'arrêt)', 'ʿĀriḍ (at a stop)'), t('Līn', 'Līn'), t('Aucun', 'None')], answer: 0 },
        ],
      },
    },
    {
      id: 'tajwid-11',
      emblem: 'وَقۡف',
      minutes: 9,
      title: t('Bien s\'arrêter', 'How to stop'),
      summary: t('Ce qui change à la fin d\'un mot quand on s\'arrête.', 'What changes at the end of a word when you stop.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Quand on s'arrête sur un mot, sa dernière voyelle disparaît et la lettre prend un sukūn. Trois cas demandent de l'attention :",
            "When you stop on a word, its last vowel drops and the letter takes a sukūn. Three cases need attention:",
          ),
        },
        {
          kind: 'table',
          head: [t('Fin du mot', 'Word ending'), t('À l\'arrêt', 'When stopping'), t('Exemple', 'Example')],
          rows: [
            [t('Voyelle brève ou tanwīn « in », « oun »', 'Short vowel or tanwīn "in", "un"'), t('Sukūn', 'Sukūn'), { ar: 'أَحَدٌ ← أَحَدۡ' }],
            [t('Tanwīn « an » ً', 'Tanwīn "an" ً'), t('Un « ā » long', 'A long "ā"'), { ar: 'أَفۡوَاجٗا ← أَفۡوَاجَا' }],
            [t('Tāʾ marbūṭa ة', 'Tāʾ marbūṭa ة'), t('Un « h »', 'An "h"'), { ar: 'ٱلۡحُطَمَةِ ← ٱلۡحُطَمَهۡ' }],
          ],
        },
        {
          kind: 'examples',
          items: [
            { ar: 'أَفۡوَاجٗا', tr: 'afwājā', ref: '110:2', note: t('À l\'arrêt : « afwājā ».', 'When stopping: "afwājā".') },
            { ar: 'ٱلۡحُطَمَةِ', tr: 'al-ḥuṭamah', ref: '104:4', note: t('À l\'arrêt : « al-ḥuṭamah ».', 'When stopping: "al-ḥuṭamah".') },
            { ar: 'تَوَّابَۢا', tr: 'tawwābā', ref: '110:3' },
          ],
        },
        {
          kind: 'tip',
          body: t(
            "Ne vous arrêtez pas au milieu d'une idée si vous pouvez l'éviter. Si vous manquez de souffle, revenez un ou deux mots en arrière avant de reprendre, pour que le sens reste entier.",
            'Avoid stopping in the middle of an idea if you can. If you run out of breath, go back a word or two before carrying on, so the meaning stays whole.',
          ),
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 't11-1', prompt: t('Comment lit-on ce mot à l\'arrêt ?', 'How is this word read when stopping?'), ar: 'أَفۡوَاجٗا', choices: [t('afwājā', 'afwājā'), t('afwājan', 'afwājan'), t('afwāj', 'afwāj'), t('afwājah', 'afwājah')], answer: 0 },
          { id: 't11-2', prompt: t('Comment lit-on ce mot à l\'arrêt ?', 'How is this word read when stopping?'), ar: 'ٱلۡحُطَمَةِ', choices: [t('al-ḥuṭamah', 'al-ḥuṭamah'), t('al-ḥuṭamati', 'al-ḥuṭamati'), t('al-ḥuṭamat', 'al-ḥuṭamat'), t('al-ḥuṭamā', 'al-ḥuṭamā')], answer: 0 },
          { id: 't11-3', prompt: t('Comment lit-on ce mot à l\'arrêt ?', 'How is this word read when stopping?'), ar: 'أَحَدٌ', choices: [t('aḥad', 'aḥad'), t('aḥadun', 'aḥadun'), t('aḥadā', 'aḥadā'), t('aḥadu', 'aḥadu')], answer: 0 },
        ],
      },
    },
  ],
};
