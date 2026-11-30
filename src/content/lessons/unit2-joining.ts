import type { Unit } from '../../types';
import { t } from '../helpers';

const ar = (text: string) => ({ text, ar: true });

export const unit2: Unit = {
  id: 'joining',
  title: t("L'écriture liée", 'Joined writing'),
  summary: t(
    'Reconnaître les lettres au début, au milieu et à la fin des mots.',
    'Recognise letters at the start, middle and end of words.',
  ),
  lessons: [
    {
      id: 'joining-1',
      emblem: 'بسم',
      minutes: 10,
      title: t('Les quatre formes', 'The four shapes'),
      summary: t('Une lettre change de forme selon sa place.', "A letter's shape changes with its position."),
      blocks: [
        {
          kind: 'text',
          body: t(
            "En arabe, les lettres d'un mot se tiennent la main. Pour se lier, la plupart prennent une forme un peu différente selon qu'elles sont seules, au début, au milieu ou à la fin du mot. Souvent la lettre perd sa « queue » quand elle se lie à la suivante : le squelette et les points, eux, restent les mêmes.",
            "In Arabic, the letters of a word hold hands. To join up, most letters take a slightly different shape depending on whether they stand alone or come at the start, middle or end of a word. Often a letter drops its 'tail' when it joins the next one; the core shape and the dots stay the same.",
          ),
        },
        {
          kind: 'letters',
          title: t('Isolée, début, milieu, fin', 'Alone, start, middle, end'),
          letters: ['ba', 'jim', 'sin', 'ayn', 'ha', 'kaf', 'ya'],
          showForms: true,
        },
        {
          kind: 'table',
          title: t('Des lettres au mot', 'From letters to a word'),
          head: [t('Lettres séparées', 'Separate letters'), t('Mot lié', 'Joined word')],
          rows: [
            [{ ar: 'ب س م' }, { ar: 'بسم' }],
            [{ ar: 'ر ح ي م' }, { ar: 'رحيم' }],
            [{ ar: 'ق ل ب' }, { ar: 'قلب' }],
            [{ ar: 'ع ل م' }, { ar: 'علم' }],
          ],
        },
        {
          kind: 'tip',
          body: t(
            'Le ه est la lettre qui change le plus : ه seule, هـ au début, ـهـ au milieu, ـه à la fin. Apprenez à la repérer sous ses quatre formes.',
            'ه changes the most: ه alone, هـ at the start, ـهـ in the middle, ـه at the end. Learn to spot all four.',
          ),
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'j1-1', prompt: t('Quelle lettre est au début de ce mot ?', 'Which letter starts this word?'), ar: 'بسم', choices: [ar('ب'), ar('م'), ar('س'), ar('ن')], answer: 0, explain: t('On lit de droite à gauche : la première lettre est ب.', 'We read right to left: the first letter is ب.') },
          { id: 'j1-2', prompt: t('Quelle lettre est à la fin de ce mot ?', 'Which letter ends this word?'), ar: 'رحيم', choices: [ar('م'), ar('ر'), ar('ي'), ar('ح')], answer: 0 },
          { id: 'j1-3', prompt: t('Quelle lettre est au milieu de ce mot ?', 'Which letter is in the middle of this word?'), ar: 'قلب', choices: [ar('ل'), ar('ق'), ar('ب'), ar('ك')], answer: 0 },
          { id: 'j1-4', prompt: t('Combien de lettres dans ce mot ?', 'How many letters are in this word?'), ar: 'رحيم', choices: [t('4', '4'), t('3', '3'), t('5', '5'), t('2', '2')], answer: 0, explain: t('ر ، ح ، ي ، م', 'ر, ح, ي, م') },
          { id: 'j1-5', prompt: t('Quelle est la forme de ه au milieu d\'un mot ?', 'What does ه look like in the middle of a word?'), choices: [ar('ـهـ'), ar('ـه'), ar('هـ'), ar('ة')], answer: 0 },
          { id: 'j1-6', prompt: t('Quelle lettre est au début de ce mot ?', 'Which letter starts this word?'), ar: 'علم', choices: [ar('ع'), ar('غ'), ar('م'), ar('ل')], answer: 0 },
        ],
      },
    },
    {
      id: 'joining-2',
      emblem: 'ا د ذ ر ز و',
      minutes: 7,
      title: t('Les six lettres qui ne se lient pas à gauche', 'The six letters that never join forward'),
      summary: t('Elles créent des espaces à l\'intérieur des mots.', 'They create gaps inside words.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Six lettres s'attachent à la lettre d'avant mais jamais à celle d'après : ا د ذ ر ز و. Après elles, la lettre suivante recommence comme au début d'un mot. C'est pourquoi on voit parfois un petit espace au milieu d'un mot : ce n'est pas la fin du mot, seulement l'une de ces six lettres.",
            'Six letters attach to the letter before them but never to the one after: ا د ذ ر ز و. After them, the next letter starts again as if at the beginning of a word. That is why you sometimes see a small gap inside a word: it is not the end of the word, just one of these six letters.',
          ),
        },
        { kind: 'letters', letters: ['alif', 'dal', 'dhal', 'ra', 'zay', 'waw'], showForms: true },
        {
          kind: 'table',
          title: t('Exemples', 'Examples'),
          head: [t('Lettres séparées', 'Separate letters'), t('Mot', 'Word')],
          rows: [
            [{ ar: 'د ا و د' }, { ar: 'داود' }],
            [{ ar: 'و ر د' }, { ar: 'ورد' }],
            [{ ar: 'ز ا د' }, { ar: 'زاد' }],
            [{ ar: 'ن و ر' }, { ar: 'نور' }],
          ],
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'j2-1', prompt: t('Laquelle de ces lettres ne se lie jamais à la suivante ?', 'Which of these letters never joins the next one?'), choices: [ar('ر'), ar('ب'), ar('م'), ar('ل')], answer: 0 },
          { id: 'j2-2', prompt: t('Laquelle de ces lettres ne se lie jamais à la suivante ?', 'Which of these letters never joins the next one?'), choices: [ar('و'), ar('ي'), ar('ع'), ar('ك')], answer: 0 },
          { id: 'j2-3', prompt: t('Laquelle se lie des deux côtés ?', 'Which one joins on both sides?'), choices: [ar('س'), ar('د'), ar('ز'), ar('ا')], answer: 0 },
          { id: 'j2-4', prompt: t('Combien de lettres dans ce mot ?', 'How many letters are in this word?'), ar: 'داود', choices: [t('4', '4'), t('2', '2'), t('3', '3'), t('1', '1')], answer: 0, explain: t('د ، ا ، و ، د : aucune ne se lie à la suivante.', 'د, ا, و, د: none of them joins the next.') },
          { id: 'j2-5', prompt: t('Par quelle lettre commence ce mot ?', 'Which letter starts this word?'), ar: 'نور', choices: [ar('ن'), ar('ب'), ar('ر'), ar('و')], answer: 0 },
        ],
      },
    },
    {
      id: 'joining-3',
      emblem: 'ة ى',
      minutes: 9,
      title: t('Lettres jumelles et terminaisons spéciales', 'Look-alikes and special endings'),
      summary: t('Les points font la différence ; ة et ى aussi.', 'Dots make the difference; so do ة and ى.'),
      blocks: [
        {
          kind: 'text',
          title: t('Au début et au milieu, cinq lettres se ressemblent', 'At the start and middle, five letters look alike'),
          body: t(
            'Au début ou au milieu d\'un mot, ب ت ث ن ي deviennent toutes une petite dent. Seuls les points les séparent : ب un point dessous, ت deux dessus, ث trois dessus, ن un dessus, ي deux dessous.',
            'At the start or in the middle of a word, ب ت ث ن ي all become one small tooth. Only the dots tell them apart: ب one below, ت two above, ث three above, ن one above, ي two below.',
          ),
        },
        {
          kind: 'table',
          head: [t('Lettre', 'Letter'), t('Au début', 'At the start'), t('Points', 'Dots')],
          rows: [
            [{ ar: 'ب' }, { ar: 'بـ' }, t('1 dessous', '1 below')],
            [{ ar: 'ت' }, { ar: 'تـ' }, t('2 dessus', '2 above')],
            [{ ar: 'ث' }, { ar: 'ثـ' }, t('3 dessus', '3 above')],
            [{ ar: 'ن' }, { ar: 'نـ' }, t('1 dessus', '1 above')],
            [{ ar: 'ي' }, { ar: 'يـ' }, t('2 dessous', '2 below')],
          ],
        },
        {
          kind: 'text',
          title: t('Deux terminaisons à connaître', 'Two endings to know'),
          body: t(
            "Le tāʾ marbūṭa ة ressemble à un ه avec deux points. On le trouve seulement en fin de mot. Il se lit « t » quand on enchaîne, et « h » quand on s'arrête dessus. L'alif maqṣūra ى ressemble à un ي sans points. Il se trouve en fin de mot et allonge le son « a », comme un alif.",
            'Tāʾ marbūṭa ة looks like ه with two dots. It only appears at the end of a word. It is read "t" when you carry on, and "h" when you stop on it. Alif maqṣūra ى looks like ي without dots. It appears at the end of a word and lengthens an "a" sound, like an alif.',
          ),
        },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'j3-1', prompt: t('Quelle lettre a trois points au-dessus ?', 'Which letter has three dots above?'), choices: [ar('ث'), ar('ت'), ar('ن'), ar('ش')], answer: 0, explain: t('ش aussi a trois points, mais ce n\'est pas une « dent » simple : il a trois dents.', 'ش also has three dots, but it has three teeth, not one.') },
          { id: 'j3-2', prompt: t('Quelle lettre est-ce ?', 'Which letter is this?'), ar: 'نـ', choices: [ar('ن'), ar('ب'), ar('ي'), ar('ت')], answer: 0 },
          { id: 'j3-3', prompt: t('Quelle lettre est-ce ?', 'Which letter is this?'), ar: 'يـ', choices: [ar('ي'), ar('ب'), ar('ت'), ar('ث')], answer: 0 },
          { id: 'j3-4', prompt: t('Comment lit-on ة quand on s\'arrête dessus ?', 'How is ة read when you stop on it?'), choices: [t('h', 'h'), t('t', 't'), t('n', 'n'), t('a', 'a')], answer: 0 },
          { id: 'j3-5', prompt: t('Que fait ى en fin de mot ?', 'What does ى do at the end of a word?'), choices: [t('Il allonge le son « a »', 'It lengthens an "a" sound'), t('Il se lit « y »', 'It is read "y"'), t('Il se lit « t »', 'It is read "t"'), t('Il ne se lit jamais', 'It is never read')], answer: 0 },
          { id: 'j3-6', prompt: t('Quelle lettre a un point dessous ?', 'Which letter has one dot below?'), choices: [ar('ب'), ar('ن'), ar('خ'), ar('ف')], answer: 0 },
        ],
      },
    },
  ],
};
