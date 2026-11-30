import type { Unit } from '../../types';
import { t } from '../helpers';

export const unit1: Unit = {
  id: 'letters',
  title: t('Les lettres', 'The letters'),
  summary: t(
    'Reconnaître et prononcer les 28 lettres et la hamza.',
    'Recognise and pronounce the 28 letters and the hamza.',
  ),
  lessons: [
    {
      id: 'letters-1',
      emblem: 'ا ب ت ث',
      minutes: 8,
      title: t('Alif, bāʾ, tāʾ, thāʾ', 'Alif, bāʾ, tāʾ, thāʾ'),
      summary: t('Vos quatre premières lettres, et le sens de lecture.', 'Your first four letters, and which way to read.'),
      blocks: [
        {
          kind: 'text',
          title: t('De droite à gauche', 'Right to left'),
          body: t(
            "L'arabe se lit de droite à gauche. Une page du muṣḥaf commence donc en haut à droite, et chaque ligne se termine à gauche. Gardez cette direction en tête dans tous les exercices : la première lettre d'un mot est toujours celle de droite.",
            'Arabic is read from right to left. A page of the muṣḥaf starts at the top right, and each line ends on the left. Keep this direction in mind in every exercise: the first letter of a word is always the one on the right.',
          ),
        },
        {
          kind: 'text',
          title: t('Une forme, des points', 'One shape, different dots'),
          body: t(
            "Les lettres ب, ت et ث partagent la même forme, une petite barque. Seuls les points changent : un point en dessous pour ب, deux points au-dessus pour ت, trois points au-dessus pour ث. Regarder les points est le premier réflexe du lecteur.",
            'The letters ب, ت and ث share one shape, like a small boat. Only the dots change: one dot below for ب, two dots above for ت, three dots above for ث. Checking the dots is a reader\'s first habit.',
          ),
        },
        { kind: 'letters', letters: ['alif', 'ba', 'ta', 'tha'] },
        {
          kind: 'tip',
          body: t(
            "Touchez une lettre pour l'écouter. Répétez-la à voix haute trois fois avant de passer à la suivante.",
            'Tap a letter to hear it. Say it aloud three times before moving on.',
          ),
        },
      ],
      quiz: { kind: 'letters', letters: ['alif', 'ba', 'ta', 'tha'], count: 6 },
    },
    {
      id: 'letters-2',
      emblem: 'ج ح خ',
      minutes: 8,
      title: t('Jīm, ḥāʾ, khāʾ', 'Jīm, ḥāʾ, khāʾ'),
      summary: t('Une forme, trois sons, dont deux viennent de la gorge.', 'One shape, three sounds, two of them from the throat.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            'Ces trois lettres ont la même forme en crochet. ج a un point à l\'intérieur, ح n\'en a aucun, خ a un point au-dessus. Le ح et le خ se prononcent dans la gorge : le ح au milieu, le خ tout en haut, près de la bouche.',
            'These three letters share a hook shape. ج has a dot inside, ح has none, خ has a dot on top. ح and خ are throat letters: ح from the middle of the throat, خ from the top, nearest the mouth.',
          ),
        },
        { kind: 'letters', letters: ['jim', 'hha', 'kha'] },
        {
          kind: 'tip',
          body: t(
            'Ne confondez pas ح avec le « h » français ou avec ه. Le ح est un souffle serré, comme un chuchotement fort. Mettez la main sur la gorge : vous devez sentir l\'effort au milieu.',
            'Don\'t confuse ح with an English "h" or with ه. ح is a narrowed breath, like a strong whisper. Put a hand on your throat: you should feel the effort in the middle.',
          ),
        },
      ],
      quiz: { kind: 'letters', letters: ['jim', 'hha', 'kha', 'ba', 'ta'], count: 6 },
    },
    {
      id: 'letters-3',
      emblem: 'د ذ ر ز',
      minutes: 8,
      title: t('Dāl, dhāl, rāʾ, zāy', 'Dāl, dhāl, rāʾ, zāy'),
      summary: t('Deux paires de lettres qui ne se lient jamais à gauche.', 'Two pairs of letters that never join to the left.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            'د et ذ sont deux petits angles ; ر et ز descendent sous la ligne comme une virgule. Dans chaque paire, la seule différence est un point au-dessus. Ces quatre lettres ne s\'attachent jamais à la lettre qui les suit : nous y reviendrons dans l\'unité sur l\'écriture liée.',
            'د and ذ are small angles; ر and ز dip below the line like a comma. In each pair, the only difference is one dot on top. These four letters never attach to the letter after them: more on this in the unit on joined writing.',
          ),
        },
        { kind: 'letters', letters: ['dal', 'dhal', 'ra', 'zay'] },
        {
          kind: 'tip',
          body: t(
            'Pour ذ, la langue touche le bord des dents du haut, comme pour ث. Si vous dites « z » ou « d » à la place, le sens du mot change.',
            'For ذ, the tongue touches the edge of the upper teeth, as for ث. Saying "z" or "d" instead changes the meaning of the word.',
          ),
        },
      ],
      quiz: { kind: 'letters', letters: ['dal', 'dhal', 'ra', 'zay', 'jim', 'kha'], count: 6 },
    },
    {
      id: 'letters-4',
      emblem: 'س ش ص ض',
      minutes: 9,
      title: t('Sīn, shīn, ṣād, ḍād', 'Sīn, shīn, ṣād, ḍād'),
      summary: t('Vos premières lettres lourdes.', 'Your first heavy letters.'),
      blocks: [
        {
          kind: 'text',
          title: t('Légères et lourdes', 'Light and heavy'),
          body: t(
            "س et ش ont trois petites dents ; ش porte trois points. ص et ض ont une boucle allongée ; ض porte un point. ص et ض sont des lettres lourdes : on les prononce l'arrière de la langue relevé, la bouche pleine, ce qui assombrit aussi la voyelle qui suit. Comparez س (léger) et ص (lourd).",
            'س and ش have three small teeth; ش carries three dots. ص and ض have a long loop; ض carries one dot. ص and ض are heavy letters: they are said with the back of the tongue raised and a full mouth, which also darkens the vowel after them. Compare س (light) and ص (heavy).',
          ),
        },
        { kind: 'letters', letters: ['sin', 'shin', 'sad', 'dad'] },
      ],
      quiz: { kind: 'letters', letters: ['sin', 'shin', 'sad', 'dad', 'ra', 'zay'], count: 6 },
    },
    {
      id: 'letters-5',
      emblem: 'ط ظ ع غ',
      minutes: 9,
      title: t('Ṭāʾ, ẓāʾ, ʿayn, ghayn', 'Ṭāʾ, ẓāʾ, ʿayn, ghayn'),
      summary: t('Deux lettres lourdes et deux sons de gorge.', 'Two heavy letters and two throat sounds.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            'ط et ظ ont une boucle et une tige droite ; ظ porte un point. Les deux sont lourdes. ع et غ ont la forme d\'un petit « c » ouvert ; غ porte un point. Le ع naît au milieu de la gorge, le غ en haut de la gorge et il est lourd.',
            'ط and ظ have a loop with an upright stroke; ظ has one dot. Both are heavy. ع and غ look like a small open "c"; غ has one dot. ع comes from the middle of the throat; غ from the top of the throat, and it is heavy.',
          ),
        },
        { kind: 'letters', letters: ['tta', 'zza', 'ayn', 'ghayn'] },
        {
          kind: 'tip',
          body: t(
            'Le ع demande de la patience. Commencez par dire « a » en serrant doucement la gorge, sans fermer complètement. Écoutez le récitant et imitez-le souvent.',
            'ع takes patience. Start by saying "a" while gently squeezing the throat, without closing it. Listen to the reciter and imitate often.',
          ),
        },
      ],
      quiz: { kind: 'letters', letters: ['tta', 'zza', 'ayn', 'ghayn', 'sad', 'hha'], count: 6 },
    },
    {
      id: 'letters-6',
      emblem: 'ف ق ك ل',
      minutes: 8,
      title: t('Fāʾ, qāf, kāf, lām', 'Fāʾ, qāf, kāf, lām'),
      summary: t('Distinguer le ق profond du ك.', 'Telling the deep ق from ك.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            'ف a une tête ronde et un point ; ق a une tête ronde, deux points et descend plus bas. ك ressemble à un angle avec un petit signe à l\'intérieur. ل est une grande crosse. Le ق se dit tout au fond de la bouche et il est lourd ; le ك se dit un peu plus en avant et il est léger.',
            'ف has a round head and one dot; ق has a round head, two dots and dips lower. ك looks like an angle with a small mark inside. ل is a tall hook. ق is said at the very back of the mouth and is heavy; ك is a little further forward and light.',
          ),
        },
        { kind: 'letters', letters: ['fa', 'qaf', 'kaf', 'lam'] },
      ],
      quiz: { kind: 'letters', letters: ['fa', 'qaf', 'kaf', 'lam', 'ayn', 'ghayn'], count: 6 },
    },
    {
      id: 'letters-7',
      emblem: 'م ن ه و ي ء',
      minutes: 9,
      title: t('Mīm, nūn, hāʾ, wāw, yāʾ et la hamza', 'Mīm, nūn, hāʾ, wāw, yāʾ and the hamza'),
      summary: t('Les dernières lettres, et la hamza.', 'The last letters, and the hamza.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "م est une petite boucle avec une queue, ن une coupe avec un point. ه est soufflé du fond de la gorge. و et ي servent de consonnes (w, y) mais aussi à allonger les voyelles. Enfin la hamza ء est un arrêt net de la voix. Elle s'écrit seule, ou posée sur un alif (أ, إ), un wāw (ؤ) ou un yāʾ sans points (ئ).",
            'م is a small loop with a tail, ن a cup with one dot. ه is breathed from the deepest part of the throat. و and ي act as consonants (w, y) and also lengthen vowels. Finally, the hamza ء is a sharp catch in the voice. It is written alone, or on an alif (أ, إ), a wāw (ؤ) or a dotless yāʾ (ئ).',
          ),
        },
        { kind: 'letters', letters: ['mim', 'nun', 'ha', 'waw', 'ya', 'hamza'] },
        {
          kind: 'tip',
          body: t(
            "Bravo, vous avez vu toutes les lettres ! Revenez à la page Alphabet pour les réviser dans l'ordre.",
            'Well done, you have now met every letter! Use the Alphabet page to review them in order.',
          ),
        },
      ],
      quiz: { kind: 'letters', letters: ['mim', 'nun', 'ha', 'waw', 'ya', 'hamza', 'hha', 'qaf'], count: 8 },
    },
  ],
};
