import { useI18n } from '../i18n';
import { useTitle } from '../lib/useTitle';
import { RECITERS } from '../content/reciters';
import { TRANSLATIONS } from '../content/translations';
import type { Lang } from '../types';

/** Arabic word inside French or English prose, isolated so it stays right-to-left. */
function Ar({ children }: { children: string }) {
  return (
    <bdi lang="ar" dir="rtl" className="ar-inline" translate="no">
      {children}
    </bdi>
  );
}

/** Every verse translation the reader offers, with its source and licence status. */
function TranslationList() {
  const { lang, l } = useI18n();
  const label: Record<Lang, Record<Lang, string>> = { fr: { fr: 'Français', en: 'Anglais' }, en: { fr: 'French', en: 'English' } };
  const order: Lang[] = lang === 'fr' ? ['fr', 'en'] : ['en', 'fr'];
  const colon = lang === 'fr' ? ' :' : ':';
  return (
    <ul>
      {order.flatMap((tl) =>
        TRANSLATIONS[tl].map((tr) => (
          <li key={tr.edition}>
            <strong>
              {label[lang][tl]}
              {colon}
            </strong>{' '}
            {tr.name} ({tr.year}), {lang === 'fr' ? 'texte repris de' : 'text taken from'} {tr.source}, {lang === 'fr' ? 'sans modification' : 'unchanged'}.{' '}
            {l(tr.licence)[0].toUpperCase() + l(tr.licence).slice(1)}.
          </li>
        )),
      )}
    </ul>
  );
}

const FR = (
  <>
    <p>
      Iqra Harf est un site et une application gratuits pour apprendre à lire le Coran en arabe, avec les règles du tajwīd, en
      français et en anglais. Il n'y a ni publicité ni compte obligatoire.
    </p>
    <h2>Le nom</h2>
    <p>
      <em>Iqra</em> (<Ar>اقرأ</Ar>) signifie « Lis ! ». C'est le premier mot révélé du Coran, dans la sourate al-ʿAlaq (96:1).{' '}
      <em>Harf</em> (<Ar>حرف</Ar>) signifie « lettre ». Ensemble, Iqra Harf veut dire « Lis, lettre par lettre » : c'est ainsi
      que tout lecteur du Coran commence, une lettre après l'autre, jusqu'à ce que les mots s'ouvrent à lui.
    </p>
    <h2>Le texte du Coran</h2>
    <p>
      Le texte arabe est celui du muṣḥaf de Médine publié par le Complexe du Roi Fahd pour l'impression du Noble Coran, selon la
      rivāya de Ḥafṣ ʿan ʿĀṣim, tel que diffusé par l'Encyclopédie du Noble Coran (QuranEnc). Il est reproduit sans aucune
      modification. Chaque exemple cité dans les leçons est vérifié automatiquement, mot pour mot, par rapport à ce texte.
    </p>
    <h2>Les récitations</h2>
    <ul>
      <li>
        <strong>Versets et mots du Coran :</strong> {RECITERS.kfgqpc.fr}, imam de la Mosquée du Prophète à Médine, d'après
        l'enregistrement du Complexe du Roi Fahd, diffusé pour l'instant depuis EveryAyah.com. Les mots des leçons sont des
        extraits de ses versets.
      </li>
      <li>
        <strong>Lettres et syllabes :</strong> {RECITERS.contracted?.fr ?? "un récitant titulaire d'une ijāza (nom à venir)"}.
      </li>
    </ul>
    <p>
      Le nom du récitant s'affiche aussi à côté des lecteurs audio. Tant qu'un enregistrement n'est pas disponible, son bouton
      reste grisé.
    </p>
    <h2>Les traductions</h2>
    <p>
      Dans le lecteur, le bouton Traduction affiche le sens de chaque verset sous le texte arabe, dans la langue du site. Une
      traduction rend le sens du Coran, elle n'est pas le Coran lui-même.
    </p>
    <TranslationList />
    <p>
      Seules les traductions marquées « domaine public » peuvent servir à un usage commercial sans autorisation. Le détail est
      dans le fichier docs/LICENSES.md du projet.
    </p>
    <h2>Les leçons</h2>
    <p>
      Toutes les leçons, explications et exercices ont été rédigés spécialement pour Iqra Harf. Ils ne reprennent aucune méthode
      ni aucun manuel existant.
    </p>
    <h2>Avec un enseignant</h2>
    <p>
      Le Coran se transmet de bouche à oreille. Ce site aide à apprendre et à réviser, mais il ne remplace pas un enseignant
      qualifié qui écoute votre lecture et la corrige.
    </p>
    <h2>Vos données</h2>
    <p>
      Votre progression est enregistrée uniquement dans votre navigateur. Rien n'est envoyé à un serveur tant que vous ne créez
      pas de compte.
    </p>
  </>
);

const EN = (
  <>
    <p>
      Iqra Harf is a free website and app for learning to read the Qur'an in Arabic, with the rules of tajwīd, in French and
      English. There are no ads and no account is required.
    </p>
    <h2>The name</h2>
    <p>
      <em>Iqra</em> (<Ar>اقرأ</Ar>) means "Read!". It is the first word revealed of the Qur'an, in Sūrat al-ʿAlaq (96:1).{' '}
      <em>Harf</em> (<Ar>حرف</Ar>) means "letter". Together, Iqra Harf means "Read, letter by letter": the way every reader of
      the Qur'an begins, one letter at a time, until the words open up.
    </p>
    <h2>The Qur'an text</h2>
    <p>
      The Arabic text is that of the Madinah muṣḥaf published by the King Fahd Glorious Qur'an Printing Complex, in the riwāya
      of Ḥafṣ ʿan ʿĀṣim, as distributed by the Noble Qur'an Encyclopedia (QuranEnc). It is reproduced without any change. Every
      example quoted in the lessons is checked automatically, word for word, against this text.
    </p>
    <h2>Recitations</h2>
    <ul>
      <li>
        <strong>Qur'an verses and words:</strong> {RECITERS.kfgqpc.en}, imam of the Prophet's Mosque in Madinah, from the
        King Fahd Complex recording, currently streamed from EveryAyah.com. The words in the lessons are excerpts from his
        verses.
      </li>
      <li>
        <strong>Letters and syllables:</strong> {RECITERS.contracted?.en ?? 'a reciter who holds an ijāza (name to come)'}.
      </li>
    </ul>
    <p>The reciter's name is also shown next to the audio players. Until a recording is available, its button stays greyed out.</p>
    <h2>Translations</h2>
    <p>
      In the reader, the Translation switch shows the meaning of each verse under the Arabic, in the site's language. A
      translation conveys the meaning of the Qur'an; it is not the Qur'an itself.
    </p>
    <TranslationList />
    <p>
      Only the translations marked public domain can be used commercially without permission. The details are in the
      project's docs/LICENSES.md file.
    </p>
    <h2>The lessons</h2>
    <p>
      All lessons, explanations and exercises were written specifically for Iqra Harf. They do not reuse any existing method
      or textbook.
    </p>
    <h2>With a teacher</h2>
    <p>
      The Qur'an is passed on from mouth to ear. This site helps you learn and review, but it does not replace a qualified
      teacher who listens to your reading and corrects it.
    </p>
    <h2>Your data</h2>
    <p>Your progress is stored only in your browser. Nothing is sent to a server unless you create an account.</p>
  </>
);

export function About() {
  const { t, lang } = useI18n();
  useTitle(t('about.title'));
  return (
    <div className="container narrow prose">
      <h1>{t('about.title')}</h1>
      {lang === 'fr' ? FR : EN}
    </div>
  );
}
