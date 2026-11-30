import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useTitle } from '../lib/useTitle';
import { RECITERS } from '../content/reciters';

/**
 * Terms and Conditions. A plain-language draft: it must be reviewed by a lawyer before any
 * commercial launch (see the pull request). Licence facts follow docs/LICENSES.md; keep both in
 * step when a source or a permission changes.
 */
const UPDATED = { en: '30 November 2026', fr: '30 novembre 2026' };

const SECTIONS = {
  en: ['about', 'use', 'text', 'audio', 'translations', 'data', 'ip', 'conduct', 'warranty', 'changes', 'contact'],
  fr: ['about', 'use', 'text', 'audio', 'translations', 'data', 'ip', 'conduct', 'warranty', 'changes', 'contact'],
} as const;

const TITLES: Record<'en' | 'fr', Record<(typeof SECTIONS)['en'][number], string>> = {
  en: {
    about: 'About these terms',
    use: 'Free educational use',
    text: 'The Qur’an text',
    audio: 'Recitations',
    translations: 'Verse translations',
    data: 'Your data and local storage',
    ip: 'Intellectual property',
    conduct: 'Fair use of the service',
    warranty: 'No guarantee',
    changes: 'Changes to these terms',
    contact: 'Contact',
  },
  fr: {
    about: 'À propos de ces conditions',
    use: 'Un usage éducatif et gratuit',
    text: 'Le texte du Coran',
    audio: 'Les récitations',
    translations: 'Les traductions des versets',
    data: 'Vos données et le stockage local',
    ip: 'Propriété intellectuelle',
    conduct: 'Bon usage du service',
    warranty: 'Absence de garantie',
    changes: 'Modification des conditions',
    contact: 'Contact',
  },
};

const EN = (
  <>
    <section id="about">
      <h2>{TITLES.en.about}</h2>
      <p>
        These terms apply to Iqra Harf, the website and web app at iqraharf.wise2know.com (“Iqra Harf”, “we”). By using Iqra Harf you
        accept them. If you do not agree, please do not use the service. They are written in plain language. The English and French versions say the same thing; if
        you notice a difference, tell us and we will fix it.
      </p>
    </section>
    <section id="use">
      <h2>{TITLES.en.use}</h2>
      <p>
        Iqra Harf is free, has no advertising and needs no account. It is made for personal learning: reading Arabic letters,
        vowels and the rules of tajwīd, and reading and listening to the Qur’an.
      </p>
      <p>
        It helps you learn and revise, but it does not replace a qualified teacher who listens to your recitation and corrects it.
        We check every Qur’anic example against the muṣḥaf text, and the lessons will be reviewed by a teacher who holds an ijāza.
        Mistakes can still happen: if you find one, please tell us through the <Link to="/support">Support</Link> page.
      </p>
    </section>
    <section id="text">
      <h2>{TITLES.en.text}</h2>
      <p>
        The Arabic text is the Madinah muṣḥaf published by the King Fahd Complex for the Printing of the Holy Qur’an (KFGQPC), in the
        riwāya of Ḥafṣ ʿan ʿĀṣim, as distributed by the Noble Qur’an Encyclopedia (QuranEnc) and packaged by the open-source{' '}
        <code>quran-json</code> project under the Creative Commons Attribution-ShareAlike 4.0 licence. It is reproduced without any
        change. The text’s own rights remain with their holders.
      </p>
    </section>
    <section id="audio">
      <h2>{TITLES.en.audio}</h2>
      <ul>
        <li>
          <strong>Verses and words of the Qur’an:</strong> recited by {RECITERS.kfgqpc.en}, from the King Fahd Complex recording. For
          now the audio plays from the EveryAyah.com mirror, and we have asked the King Fahd Complex for written permission. The
          words heard in the lessons are short excerpts of these verses.
        </li>
        <li>
          <strong>Letters and syllables:</strong> to be recorded by a reciter who holds an ijāza, under contract with Iqra Harf.
          Until then, those buttons say that the audio is coming soon.
        </li>
      </ul>
      <p>
        The reciter is named next to every player. The recordings are offered for listening within Iqra Harf only: please do not
        download them in bulk or republish them.
      </p>
    </section>
    <section id="translations">
      <h2>{TITLES.en.translations}</h2>
      <p>A translation conveys the meaning of the Qur’an; it is not the Qur’an itself. The reader can show these translations:</p>
      <ul>
        <li>
          <strong>Saheeh International</strong> (English, 1997): copyright Saheeh International (Abul-Qasim Publishing House /
          Al-Muntada Al-Islami). Shown under the terms of Tanzil.net, which allow non-commercial use only.
        </li>
        <li>
          <strong>Muhammad Hamidullah</strong> (French, 1959): protected by copyright. Shown under the same Tanzil.net terms,
          non-commercial use only.
        </li>
        <li>
          <strong>Marmaduke Pickthall</strong> (English, 1930): in the public domain.
        </li>
      </ul>
      <p>
        Iqra Harf shows these texts unchanged, free of charge and without advertising. You may read them here, but you may not copy
        the Saheeh International or Hamidullah translations from Iqra Harf for any commercial purpose: ask their rights holders
        directly. The <Link to="/a-propos">About</Link> page lists every source.
      </p>
    </section>
    <section id="data">
      <h2>{TITLES.en.data}</h2>
      <p>
        Iqra Harf works without an account. What you do is saved in your browser’s local storage, on your device: lesson progress
        and scores, reviews, reading settings, where you last listened, your daily target and reminder, favourites, bookmarks,
        notes, and drafts of the support form. This is needed for the service to work, not to track you. There are no
        advertising or tracking cookies and no analytics. Clearing your browser’s data deletes it all.
      </p>
      <p>
        If you create an optional account (when accounts are open), a copy of that data is stored with our database provider,
        Supabase, so it can follow you to your other devices. Nobody else can read it, and you can delete the online copy at any time
        from your profile. The daily reminder stays on each device. Notifications are only shown if you allow them in your browser.
      </p>
      <p>
        If you write to us through the support form, we use your name, email address and message only to reply to you.
      </p>
    </section>
    <section id="ip">
      <h2>{TITLES.en.ip}</h2>
      <p>
        The lessons, explanations, exercises, tajwīd cards, design, logo and code of Iqra Harf are original work and belong to Iqra
        Harf. You are welcome to use them for your own learning and to share the link with anyone. Please do not copy them into
        another course, app or publication, or sell them, without our written permission. The fonts are used under the SIL Open
        Font License, and the software libraries under their own open-source licences.
      </p>
      <p>Your notes are yours. We do not read them, and they are only stored where described above.</p>
    </section>
    <section id="conduct">
      <h2>{TITLES.en.conduct}</h2>
      <p>
        Please do not try to disrupt the service, bypass its protections, collect its content automatically, or send messages that
        are abusive or unlawful through the support form. We may block access that harms the service or other learners.
      </p>
    </section>
    <section id="warranty">
      <h2>{TITLES.en.warranty}</h2>
      <p>
        Iqra Harf is provided free of charge, as it is, and we do our best to keep it accurate and available. We cannot promise that
        it will always work, work offline on every device, or be free of mistakes, and, as far as the law allows, we are not liable
        for any loss that comes from using it. Nothing in these terms limits rights you have under the law of your country.
      </p>
    </section>
    <section id="changes">
      <h2>{TITLES.en.changes}</h2>
      <p>
        We may update these terms, for example when a new source or feature is added. The date at the top shows the last change.
        If a change matters to how your data is used, we will say so in the app.
      </p>
    </section>
    <section id="contact">
      <h2>{TITLES.en.contact}</h2>
      <p>
        For any question about these terms, write to us through the <Link to="/support">Support</Link> page.
      </p>
    </section>
  </>
);

const FR = (
  <>
    <section id="about">
      <h2>{TITLES.fr.about}</h2>
      <p>
        Ces conditions s’appliquent à Iqra Harf, le site et l’application web disponibles à l’adresse iqraharf.wise2know.com
        (« Iqra Harf », « nous »). En utilisant Iqra Harf, vous les acceptez. Si vous n’êtes pas d’accord, merci de ne pas utiliser
        le service. Elles sont rédigées simplement ; les versions française et anglaise disent la même chose, et nous corrigerons
        toute différence dès que nous en aurons connaissance.
      </p>
    </section>
    <section id="use">
      <h2>{TITLES.fr.use}</h2>
      <p>
        Iqra Harf est gratuit, sans publicité, et ne demande aucun compte. Il est conçu pour un apprentissage personnel : lire les
        lettres arabes, les voyelles et les règles du tajwīd, lire et écouter le Coran.
      </p>
      <p>
        Il aide à apprendre et à réviser, mais ne remplace pas un enseignant qualifié qui écoute votre lecture et la corrige. Nous
        vérifions chaque exemple coranique par rapport au texte du muṣḥaf, et les leçons seront relues par un enseignant titulaire
        d’une ijāza. Des erreurs restent possibles : si vous en trouvez une, signalez-la depuis la page{' '}
        <Link to="/support">Aide</Link>.
      </p>
    </section>
    <section id="text">
      <h2>{TITLES.fr.text}</h2>
      <p>
        Le texte arabe est celui du muṣḥaf de Médine publié par le Complexe du Roi Fahd pour l’impression du Noble Coran (KFGQPC),
        selon la rivāya de Ḥafṣ ʿan ʿĀṣim, tel que diffusé par l’Encyclopédie du Noble Coran (QuranEnc) et mis en forme par le projet
        libre <code>quran-json</code> sous licence Creative Commons Attribution - Partage dans les mêmes conditions 4.0. Il est
        reproduit sans aucune modification. Les droits propres à ce texte restent à leurs titulaires.
      </p>
    </section>
    <section id="audio">
      <h2>{TITLES.fr.audio}</h2>
      <ul>
        <li>
          <strong>Versets et mots du Coran&nbsp;:</strong> récités par {RECITERS.kfgqpc.fr}, d’après l’enregistrement du Complexe du
          Roi Fahd. Le son est pour l’instant diffusé depuis le miroir EveryAyah.com, et nous avons demandé une autorisation écrite
          au Complexe du Roi Fahd. Les mots entendus dans les leçons sont de courts extraits de ces versets.
        </li>
        <li>
          <strong>Lettres et syllabes&nbsp;:</strong> elles seront enregistrées par un récitant titulaire d’une ijāza, sous contrat
          avec Iqra Harf. En attendant, ces boutons indiquent que l’audio arrive bientôt.
        </li>
      </ul>
      <p>
        Le nom du récitant figure à côté de chaque lecteur audio. Les enregistrements sont proposés à l’écoute dans Iqra Harf
        uniquement : merci de ne pas les télécharger en masse ni les republier.
      </p>
    </section>
    <section id="translations">
      <h2>{TITLES.fr.translations}</h2>
      <p>Une traduction rend le sens du Coran, elle n’est pas le Coran lui-même. Le lecteur peut afficher ces traductions :</p>
      <ul>
        <li>
          <strong>Muhammad Hamidullah</strong> (français, 1959)&nbsp;: protégée par le droit d’auteur. Affichée selon les conditions
          de Tanzil.net, qui n’autorisent qu’un usage non commercial.
        </li>
        <li>
          <strong>Saheeh International</strong> (anglais, 1997)&nbsp;: droits réservés à Saheeh International (Abul-Qasim
          Publishing House / Al-Muntada Al-Islami). Affichée selon les mêmes conditions de Tanzil.net, usage non commercial
          uniquement.
        </li>
        <li>
          <strong>Marmaduke Pickthall</strong> (anglais, 1930)&nbsp;: dans le domaine public.
        </li>
      </ul>
      <p>
        Iqra Harf affiche ces textes sans modification, gratuitement et sans publicité. Vous pouvez les lire ici, mais vous ne
        pouvez pas copier depuis Iqra Harf les traductions de Hamidullah ou de Saheeh International pour un usage commercial :
        adressez-vous directement à leurs ayants droit. La page <Link to="/a-propos">À propos</Link> détaille chaque source.
      </p>
    </section>
    <section id="data">
      <h2>{TITLES.fr.data}</h2>
      <p>
        Iqra Harf fonctionne sans compte. Ce que vous faites est enregistré dans le stockage local de votre navigateur, sur votre
        appareil : progression et scores des leçons, révisions, réglages de lecture, dernière écoute, objectif et rappel quotidiens,
        favoris, marque-pages, notes, et brouillon du formulaire d’aide. Ces données servent au fonctionnement du service, pas à
        vous suivre. Il n’y a ni cookie publicitaire, ni traceur, ni outil de mesure d’audience. Effacer les données de votre
        navigateur supprime tout.
      </p>
      <p>
        Si vous créez un compte facultatif (quand les comptes seront ouverts), une copie de ces données est conservée chez notre
        hébergeur de base de données, Supabase, pour vous suivre sur vos autres appareils. Personne d’autre que vous ne peut la lire, et vous pouvez
        supprimer cette copie en ligne à tout moment depuis votre profil. Le rappel quotidien reste sur chaque appareil. Les
        notifications ne s’affichent que si vous les autorisez dans votre navigateur.
      </p>
      <p>
        Si vous nous écrivez avec le formulaire d’aide, nous n’utilisons votre nom, votre adresse e-mail et votre message que pour
        vous répondre.
      </p>
    </section>
    <section id="ip">
      <h2>{TITLES.fr.ip}</h2>
      <p>
        Les leçons, explications, exercices, fiches de tajwīd, le design, le logo et le code d’Iqra Harf sont des créations
        originales qui appartiennent à Iqra Harf. Vous pouvez les utiliser pour votre propre apprentissage et partager le lien avec
        qui vous voulez. Merci de ne pas les reprendre dans un autre cours, une autre application ou une publication, ni de les
        vendre, sans notre accord écrit. Les polices sont utilisées sous licence SIL Open Font License, et les bibliothèques
        logicielles sous leurs propres licences libres.
      </p>
      <p>Vos notes vous appartiennent. Nous ne les lisons pas, et elles ne sont conservées qu’aux endroits décrits plus haut.</p>
    </section>
    <section id="conduct">
      <h2>{TITLES.fr.conduct}</h2>
      <p>
        Merci de ne pas chercher à perturber le service, à contourner ses protections, à en aspirer le contenu de façon automatique,
        ni à envoyer des messages injurieux ou illicites par le formulaire d’aide. Nous pouvons bloquer un accès qui nuit au service
        ou aux autres utilisateurs.
      </p>
    </section>
    <section id="warranty">
      <h2>{TITLES.fr.warranty}</h2>
      <p>
        Iqra Harf est fourni gratuitement, en l’état, et nous faisons de notre mieux pour qu’il reste exact et disponible. Nous ne
        pouvons pas garantir qu’il fonctionnera toujours, hors ligne sur tous les appareils, ou sans aucune erreur, et, dans les
        limites prévues par la loi, nous ne sommes pas responsables des pertes liées à son utilisation. Rien dans ces conditions ne
        limite les droits que vous accorde la loi de votre pays.
      </p>
    </section>
    <section id="changes">
      <h2>{TITLES.fr.changes}</h2>
      <p>
        Ces conditions peuvent évoluer, par exemple quand une source ou une fonction est ajoutée. La date en haut de page indique la
        dernière modification. Si un changement touche à l’usage de vos données, nous le signalerons dans l’application.
      </p>
    </section>
    <section id="contact">
      <h2>{TITLES.fr.contact}</h2>
      <p>
        Pour toute question sur ces conditions, écrivez-nous depuis la page <Link to="/support">Aide</Link>.
      </p>
    </section>
  </>
);

export function TermsPage() {
  const { t, lang } = useI18n();
  useTitle(t('terms.title'));
  return (
    <div className="container narrow prose terms">
      <h1>{t('terms.title')}</h1>
      <p className="muted">{t('terms.updated', { date: UPDATED[lang] })}</p>
      <nav className="terms-toc" aria-label={t('terms.toc')}>
        <ol>
          {SECTIONS[lang].map((s) => (
            <li key={s}>
              <a href={`#${s}`}>{TITLES[lang][s]}</a>
            </li>
          ))}
        </ol>
      </nav>
      {lang === 'fr' ? FR : EN}
    </div>
  );
}
