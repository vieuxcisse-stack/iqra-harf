import type { Unit } from '../../types';
import { t } from '../helpers';

export const unit6: Unit = {
  id: 'reading',
  title: t('Lire des sourates', 'Reading surahs'),
  summary: t('Mettre tout ensemble sur des sourates courtes.', 'Putting it all together on short surahs.'),
  lessons: [
    {
      id: 'reading-1',
      emblem: 'ٱلۡفَاتِحَة',
      minutes: 15,
      title: t('Al-Fātiḥa', 'Al-Fātiḥa'),
      summary: t('La sourate de chaque prière.', 'The surah of every prayer.'),
      blocks: [
        {
          kind: 'text',
          body: t(
            "Lisez chaque verset lentement, puis écoutez-le et relisez-le. Avant de commencer, repérez les règles ci-dessous : elles reviennent dans presque toutes les sourates.",
            'Read each verse slowly, then listen to it and read it again. Before you start, spot the rules below: they come back in almost every surah.',
          ),
        },
        {
          kind: 'examples',
          title: t('À surveiller', 'Watch for'),
          items: [
            { ar: 'بِسۡمِ ٱللَّهِ', ref: '1:1', tag: 'light', note: t('Lām d\'Allah léger après une kasra.', 'Light lām of Allah after a kasra.') },
            { ar: 'ٱلرَّحۡمَٰنِ', ref: '1:1', tag: 'sun', note: t('Lettre solaire : « ar-raḥmān ».', 'Sun letter: "ar-raḥmān".') },
            { ar: 'ٱلۡعَٰلَمِينَ', ref: '1:2', tag: 'madd-246', note: t('Madd à l\'arrêt : 2, 4 ou 6 temps.', 'Madd at a stop: 2, 4 or 6 counts.') },
            { ar: 'أَنۡعَمۡتَ', ref: '1:7', tag: 'izhar', note: t('Iẓhār : le nūn est clair devant ع.', 'Iẓhār: clear nūn before ع.') },
            { ar: 'ٱلضَّآلِّينَ', ref: '1:7', tag: 'madd-6', note: t('Madd lāzim : 6 temps.', 'Madd lāzim: 6 counts.') },
          ],
        },
        { kind: 'surah', surah: 1 },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'r1-1', prompt: t('Combien de temps pour ce madd ?', 'How long is this madd?'), ar: 'ٱلضَّآلِّينَ', choices: [t('6 temps', '6 counts'), t('2 temps', '2 counts'), t('4 temps', '4 counts'), t('1 temps', '1 count')], answer: 0 },
          { id: 'r1-2', prompt: t('Comment lit-on le début de ce mot ?', 'How does this word begin?'), ar: 'ٱلرَّحۡمَٰنِ', choices: [t('ar-raḥ…', 'ar-raḥ…'), t('al-raḥ…', 'al-raḥ…'), t('ra…', 'ra…'), t('il-raḥ…', 'il-raḥ…')], answer: 0 },
          { id: 'r1-3', prompt: t('Le nūn est-il clair ici ?', 'Is the nūn clear here?'), ar: 'أَنۡعَمۡتَ', choices: [t('Oui, iẓhār', 'Yes, iẓhār'), t('Non, ikhfāʾ', 'No, ikhfāʾ'), t('Non, idghām', 'No, idghām'), t('Non, iqlāb', 'No, iqlāb')], answer: 0 },
        ],
      },
    },
    {
      id: 'reading-2',
      emblem: 'ٱلۡإِخۡلَاص',
      minutes: 12,
      title: t('Al-Ikhlāṣ', 'Al-Ikhlāṣ'),
      summary: t('Quatre versets, beaucoup de règles.', 'Four verses, many rules.'),
      blocks: [
        {
          kind: 'examples',
          title: t('À surveiller', 'Watch for'),
          items: [
            { ar: 'هُوَ ٱللَّهُ', ref: '112:1', tag: 'heavy', note: t('Lām d\'Allah lourd après une fatḥa.', 'Heavy lām of Allah after a fatḥa.') },
            { ar: 'لَمۡ يَلِدۡ', ref: '112:3', tag: 'qalqala', note: t('Iẓhār shafawī, puis qalqala sur le د.', 'Iẓhār shafawī, then qalqala on the د.') },
            { ar: 'يَكُن لَّهُۥ', ref: '112:4', tag: 'idgham-ng', note: t('Idghām sans ghunna.', 'Idghām without ghunna.') },
            { ar: 'كُفُوًا أَحَدُۢ', ref: '112:4', tag: 'izhar', note: t('Iẓhār : tanwīn devant une hamza.', 'Iẓhār: tanwīn before a hamza.') },
          ],
        },
        { kind: 'surah', surah: 112 },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'r2-1', prompt: t('Quelle règle ici ?', 'Which rule here?'), ar: 'يَكُن لَّهُۥ', choices: [t('Idghām sans ghunna', 'Idghām without ghunna'), t('Iẓhār', 'Iẓhār'), t('Ikhfāʾ', 'Ikhfāʾ'), t('Iqlāb', 'Iqlāb')], answer: 0 },
          { id: 'r2-2', prompt: t('Où est la qalqala ?', 'Where is the qalqala?'), ar: 'لَمۡ يَلِدۡ', choices: [t('Sur le د', 'On the د'), t('Sur le م', 'On the م'), t('Sur le ل', 'On the ل'), t('Nulle part', 'Nowhere')], answer: 0 },
          { id: 'r2-3', prompt: t('Le lām d\'Allah est-il lourd ici ?', 'Is the lām of Allah heavy here?'), ar: 'هُوَ ٱللَّهُ', choices: [t('Oui', 'Yes'), t('Non', 'No')], answer: 0 },
        ],
      },
    },
    {
      id: 'reading-3',
      emblem: 'ٱلۡفَلَق',
      minutes: 12,
      title: t('Al-Falaq', 'Al-Falaq'),
      summary: t('Ikhfāʾ, qalqala et madd.', 'Ikhfāʾ, qalqala and madd.'),
      blocks: [
        {
          kind: 'examples',
          title: t('À surveiller', 'Watch for'),
          items: [
            { ar: 'ٱلۡفَلَقِ', ref: '113:1', tag: 'qalqala', note: t('Qalqala forte à l\'arrêt.', 'Strong qalqala when stopping.') },
            { ar: 'مِن شَرِّ', ref: '113:2', tag: 'ikhfa', note: t('Ikhfāʾ devant ش.', 'Ikhfāʾ before ش.') },
            { ar: 'غَاسِقٍ إِذَا', ref: '113:3', tag: 'izhar', note: t('Iẓhār : tanwīn devant une hamza.', 'Iẓhār: tanwīn before a hamza.') },
            { ar: 'ٱلنَّفَّـٰثَٰتِ', ref: '113:4', tag: 'ghunna', note: t('Ghunna sur le nūn avec shadda.', 'Ghunna on the nūn with shadda.') },
          ],
        },
        { kind: 'surah', surah: 113 },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'r3-1', prompt: t('Quelle règle ici ?', 'Which rule here?'), ar: 'مِن شَرِّ', choices: [t('Ikhfāʾ', 'Ikhfāʾ'), t('Iẓhār', 'Iẓhār'), t('Idghām', 'Idghām'), t('Iqlāb', 'Iqlāb')], answer: 0 },
          { id: 'r3-2', prompt: t('Quelle règle ici ?', 'Which rule here?'), ar: 'غَاسِقٍ إِذَا', choices: [t('Iẓhār', 'Iẓhār'), t('Ikhfāʾ', 'Ikhfāʾ'), t('Idghām', 'Idghām'), t('Iqlāb', 'Iqlāb')], answer: 0 },
        ],
      },
    },
    {
      id: 'reading-4',
      emblem: 'ٱلنَّاس',
      minutes: 12,
      title: t('An-Nās', 'An-Nās'),
      summary: t('La ghunna partout.', 'Ghunna everywhere.'),
      blocks: [
        {
          kind: 'examples',
          title: t('À surveiller', 'Watch for'),
          items: [
            { ar: 'ٱلنَّاسِ', ref: '114:1', tag: 'ghunna', note: t('Lettre solaire et ghunna de 2 temps.', 'Sun letter and a 2-count ghunna.') },
            { ar: 'ٱلۡخَنَّاسِ', ref: '114:4', tag: 'ghunna', note: t('Lām lunaire, puis ghunna.', 'Moon lām, then ghunna.') },
            { ar: 'صُدُورِ', ref: '114:5', tag: 'heavy', note: t('ص lourd, puis madd naturel.', 'Heavy ص, then natural madd.') },
            { ar: 'ٱلۡجِنَّةِ', ref: '114:6', tag: 'ghunna', note: t('Ghunna sur le nūn avec shadda.', 'Ghunna on the nūn with shadda.') },
          ],
        },
        { kind: 'surah', surah: 114 },
      ],
      quiz: {
        kind: 'manual',
        questions: [
          { id: 'r4-1', prompt: t('Combien de temps dure la ghunna ici ?', 'How long is the ghunna here?'), ar: 'ٱلنَّاسِ', choices: [t('2 temps', '2 counts'), t('6 temps', '6 counts'), t('Aucune', 'None'), t('4 temps', '4 counts')], answer: 0 },
          { id: 'r4-2', prompt: t('Le lām se prononce-t-il ici ?', 'Is the lām pronounced here?'), ar: 'ٱلۡخَنَّاسِ', choices: [t('Oui, lettre lunaire', 'Yes, moon letter'), t('Non, lettre solaire', 'No, sun letter')], answer: 0 },
        ],
      },
    },
  ],
};
