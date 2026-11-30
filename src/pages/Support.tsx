import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useTitle } from '../lib/useTitle';
import { storage } from '../lib/storage';
import { HONEYPOT, LIMITS, looksLikeBot, problems, sendSupport, supportConfigured, type SendResult, type SupportMessage, type SupportProblem } from '../lib/support';
import { IconCheck, IconChevron, IconSend } from '../components/Icons';
import type { Lang } from '../types';

type Faq = { id: string; q: Record<Lang, string>; a: Record<Lang, ReactNode> };

/** Frequently asked questions. Plain, short answers; links stay inside the app. */
const FAQ: Faq[] = [
  {
    id: 'install',
    q: { en: 'How do I install Iqra Harf and use it offline?', fr: 'Comment installer Iqra Harf et l’utiliser hors ligne ?' },
    a: {
      en: (
        <>
          <p>Iqra Harf is a web app: you install it from the browser, with no app store.</p>
          <ul>
            <li><strong>iPhone and iPad (Safari):</strong> tap the Share button, then “Add to Home Screen”.</li>
            <li><strong>Android (Chrome):</strong> open the ⋮ menu, then “Install app” or “Add to Home screen”.</li>
            <li><strong>Computer (Chrome or Edge):</strong> click the install icon at the right of the address bar.</li>
          </ul>
          <p>
            The lessons, the alphabet and the tajwīd cards then work without a connection. A surah’s text, its translation and its
            recitation are kept for offline use once you have opened or played them once while online.
          </p>
        </>
      ),
      fr: (
        <>
          <p>Iqra Harf est une application web : elle s’installe depuis le navigateur, sans passer par un magasin d’applications.</p>
          <ul>
            <li><strong>iPhone et iPad (Safari) :</strong> touchez le bouton Partager, puis « Sur l’écran d’accueil ».</li>
            <li><strong>Android (Chrome) :</strong> ouvrez le menu ⋮, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li>
            <li><strong>Ordinateur (Chrome ou Edge) :</strong> cliquez sur l’icône d’installation à droite de la barre d’adresse.</li>
          </ul>
          <p>
            Les leçons, l’alphabet et les fiches de tajwīd fonctionnent ensuite sans connexion. Le texte d’une sourate, sa traduction
            et sa récitation restent disponibles hors ligne dès que vous les avez ouverts ou écoutés une fois en ligne.
          </p>
        </>
      ),
    },
  },
  {
    id: 'backup',
    q: { en: 'How do I back up or sync my progress?', fr: 'Comment sauvegarder ou synchroniser ma progression ?' },
    a: {
      en: (
        <>
          <p>
            Your progress, favourites, bookmarks and notes are saved in this browser, on this device. Nothing leaves it unless you
            choose to. Clearing the browser’s data, or using a private window, erases them.
          </p>
          <ul>
            <li>
              <strong>Back up to a file:</strong> on the <Link to="/progres">Progress</Link> page, “Export my progress” saves your lessons and scores
              in a small file, and “Import a file” brings them back on any device.
            </li>
            <li>
              <strong>Sync with an account:</strong> when accounts are open, signing in keeps everything (lessons, reviews, reading
              settings, daily target, favourites, bookmarks and notes) the same on all your devices. An account is never required.
            </li>
          </ul>
        </>
      ),
      fr: (
        <>
          <p>
            Votre progression, vos favoris, vos marque-pages et vos notes sont enregistrés dans ce navigateur, sur cet appareil. Rien
            n’en sort sans votre accord. Effacer les données du navigateur, ou utiliser une fenêtre de navigation privée, les supprime.
          </p>
          <ul>
            <li>
              <strong>Sauvegarder dans un fichier :</strong> sur la page <Link to="/progres">Progrès</Link>, « Exporter ma progression » enregistre vos
              leçons et vos scores dans un petit fichier, et « Importer un fichier » les remet sur n’importe quel appareil.
            </li>
            <li>
              <strong>Synchroniser avec un compte :</strong> quand les comptes seront ouverts, une connexion gardera tout (leçons,
              révisions, réglages de lecture, objectif, favoris, marque-pages et notes) identique sur tous vos appareils. Un compte
              n’est jamais obligatoire.
            </li>
          </ul>
        </>
      ),
    },
  },
  {
    id: 'colours',
    q: { en: 'What do the tajwīd colours mean?', fr: 'Que signifient les couleurs du tajwīd ?' },
    a: {
      en: (
        <>
          <p>
            In the reader, each colour marks a letter where a tajwīd rule applies: red for madd (lengthening), orange for ikhfāʾ, green
            for ghunna, teal for qalqala, blue for letters that are written but not pronounced, violet for idghām and magenta for
            iqlāb. The colours are tuned for each appearance mode and reading surface so they stay clear.
          </p>
          <p>
            The key is in the reader’s Settings, under “Tajwīd colours”, and each colour links to its card in the{' '}
            <Link to="/tajwid">tajwīd rules</Link>. You can switch the colours off in the same Settings.
          </p>
        </>
      ),
      fr: (
        <>
          <p>
            Dans le lecteur, chaque couleur signale une lettre où s’applique une règle du tajwīd : rouge pour le madd (allongement),
            orange pour l’ikhfāʾ, vert pour la ghunna, bleu canard pour la qalqala, bleu pour les lettres écrites mais non prononcées,
            violet pour l’idghām et magenta pour l’iqlāb. Les couleurs sont ajustées pour chaque mode d’affichage et chaque fond de
            lecture, pour rester bien lisibles.
          </p>
          <p>
            La légende se trouve dans les Réglages du lecteur, sous « Couleurs du tajwīd », et chaque couleur mène à sa fiche dans les{' '}
            <Link to="/tajwid">règles du tajwīd</Link>. Vous pouvez aussi désactiver les couleurs dans ces mêmes Réglages.
          </p>
        </>
      ),
    },
  },
  {
    id: 'audio',
    q: { en: 'The audio does not play. What can I do?', fr: 'Le son ne fonctionne pas. Que faire ?' },
    a: {
      en: (
        <>
          <ul>
            <li>Check that you are online the first time you play a verse. Once heard, it is kept for offline use.</li>
            <li>On iPhone, turn off silent mode (the switch or Action button on the side) and raise the volume.</li>
            <li>A grey button with a crossed-out speaker means that recording is not available yet.</li>
            <li>
              The recitation keeps playing when you change page, and you can control it from the lock screen. If it seems stuck, close
              the mini-player and press Play again.
            </li>
          </ul>
        </>
      ),
      fr: (
        <>
          <ul>
            <li>Vérifiez que vous êtes connecté la première fois que vous écoutez un verset. Une fois écouté, il reste disponible hors ligne.</li>
            <li>Sur iPhone, désactivez le mode silencieux (le bouton sur le côté) et montez le volume.</li>
            <li>Un bouton gris avec un haut-parleur barré signifie que cet enregistrement n’est pas encore disponible.</li>
            <li>
              La récitation continue quand vous changez de page, et vous pouvez la piloter depuis l’écran verrouillé. Si elle semble
              bloquée, fermez le mini-lecteur et appuyez de nouveau sur Lecture.
            </li>
          </ul>
        </>
      ),
    },
  },
  {
    id: 'reminder',
    q: { en: 'Why didn’t my daily reminder arrive?', fr: 'Pourquoi mon rappel quotidien n’est-il pas arrivé ?' },
    a: {
      en: (
        <p>
          A web app cannot wake itself up. Notifications only arrive while Iqra Harf is open or still running in the background, and
          on iPhone only once it is added to the Home Screen (iOS 16.4 or later); iOS also stops it soon after you leave it. When a
          notification cannot arrive, the reminder shows inside the app the next time you open it. You can change the time, or turn
          the reminder off, on the <Link to="/progres#target">Progress</Link> page.
        </p>
      ),
      fr: (
        <p>
          Une application web ne peut pas se réveiller toute seule. Les notifications n’arrivent que si Iqra Harf est ouvert ou
          tourne encore en arrière-plan, et sur iPhone seulement après l’ajout à l’écran d’accueil (iOS 16.4 ou plus récent) ; iOS
          l’arrête d’ailleurs peu après que vous l’avez quitté. Quand une notification ne peut pas arriver, le rappel s’affiche dans
          l’application à la prochaine ouverture. L’heure se règle, et le rappel se désactive, sur la page{' '}
          <Link to="/progres#target">Progrès</Link>.
        </p>
      ),
    },
  },
  {
    id: 'free',
    q: { en: 'Is Iqra Harf really free?', fr: 'Iqra Harf est-il vraiment gratuit ?' },
    a: {
      en: <p>Yes. There are no ads, no paid lessons and no account required. See the <Link to="/terms">Terms</Link> for the details.</p>,
      fr: <p>Oui. Il n’y a ni publicité, ni leçon payante, ni compte obligatoire. Le détail est dans les <Link to="/terms">conditions d’utilisation</Link>.</p>,
    },
  },
];

const DRAFT_KEY = 'support.draft';
type Draft = { name: string; email: string; subject: string; message: string };
const emptyDraft: Draft = { name: '', email: '', subject: '', message: '' };
function readDraft(): Draft {
  try {
    const d = JSON.parse(storage.get(DRAFT_KEY) ?? 'null');
    if (d && typeof d === 'object') return { ...emptyDraft, ...Object.fromEntries(Object.entries(d).filter(([, v]) => typeof v === 'string')) };
  } catch {
    /* no draft */
  }
  return emptyDraft;
}

const SUBJECTS = ['question', 'mistake', 'bug', 'idea', 'other'] as const;

function ContactForm() {
  const { t, lang } = useI18n();
  const id = useId();
  const [draft, setDraft] = useState<Draft>(readDraft);
  const [honey, setHoney] = useState('');
  const [status, setStatus] = useState<SendResult | 'sending' | null>(null);
  const [shown, setShown] = useState<SupportProblem[]>([]);
  const started = useRef(Date.now());
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const id = setTimeout(() => storage.set(DRAFT_KEY, JSON.stringify(draft)), 400);
    return () => clearTimeout(id);
  }, [draft]);

  const set = (k: keyof Draft) => (e: { target: { value: string } }) => {
    setDraft((d) => ({ ...d, [k]: e.target.value }));
    if (status && status !== 'sending') setStatus(null);
  };
  const subject = draft.subject || t('support.subject.question');

  const submit = async () => {
    const msg: SupportMessage = { ...draft, subject, lang };
    const found = problems(msg);
    setShown(found);
    if (found.length) {
      (found[0] === 'email' ? emailRef : messageRef).current?.focus();
      return;
    }
    if (looksLikeBot(honey, started.current)) {
      // Behave as if it worked, so a bot learns nothing.
      setStatus('sent');
      return;
    }
    setStatus('sending');
    const r = await sendSupport(msg);
    setStatus(r);
    if (r === 'sent') {
      setDraft(emptyDraft);
      storage.remove(DRAFT_KEY);
    }
  };

  const err = (p: SupportProblem) => shown.includes(p) && problems({ ...draft, subject, lang }).includes(p);

  return (
    <form
      className="card contact-form"
      noValidate
      aria-describedby={!supportConfigured ? `${id}-off` : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      {!supportConfigured && (
        <p className="form-note" id={`${id}-off`}>
          {t('support.notReady')}
        </p>
      )}
      <div className="form-grid">
        <div className="field">
          <label htmlFor={`${id}-name`}>
            {t('support.name')} <span className="muted">{t('support.optional')}</span>
          </label>
          <input id={`${id}-name`} type="text" autoComplete="name" maxLength={LIMITS.name} value={draft.name} onChange={set('name')} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>{t('support.email')}</label>
          <input
            id={`${id}-email`}
            ref={emailRef}
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={LIMITS.email}
            value={draft.email}
            aria-invalid={err('email')}
            aria-describedby={err('email') ? `${id}-email-err` : undefined}
            onChange={set('email')}
          />
          {err('email') && (
            <small className="field-error" id={`${id}-email-err`}>
              {t('support.need.email')}
            </small>
          )}
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}-subject`}>{t('support.subject')}</label>
        <select id={`${id}-subject`} value={subject} onChange={set('subject')}>
          {SUBJECTS.map((s) => (
            <option key={s} value={t(`support.subject.${s}`)}>
              {t(`support.subject.${s}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-message`}>{t('support.message')}</label>
        <textarea
          id={`${id}-message`}
          ref={messageRef}
          rows={6}
          required
          maxLength={LIMITS.message}
          value={draft.message}
          lang={lang}
          aria-invalid={err('message')}
          aria-describedby={err('message') ? `${id}-message-err` : undefined}
          onChange={set('message')}
        />
        {err('message') && (
          <small className="field-error" id={`${id}-message-err`}>
            {t('support.need.message')}
          </small>
        )}
      </div>
      {/* Honeypot: hidden from people and from screen readers; bots fill every field they find. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${id}-hp`}>{t('support.hp')}</label>
        <input id={`${id}-hp`} name={HONEYPOT} type="text" tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
      </div>
      <div className="form-foot">
        <button type="submit" className="btn" disabled={!supportConfigured || status === 'sending'}>
          <IconSend /> {status === 'sending' ? t('support.sending') : t('support.send')}
        </button>
        <p className="muted small">{t('support.privacy')}</p>
      </div>
      <div role="status" aria-live="polite" className="form-status">
        {status === 'sent' && (
          <p className="note-ok">
            <IconCheck /> {t('support.sent')}
          </p>
        )}
        {status === 'error' && <p className="note-bad">{t('support.error')}</p>}
        {status === 'offline' && <p className="note-bad">{t('support.offline')}</p>}
      </div>
    </form>
  );
}

export function SupportPage() {
  const { t, lang } = useI18n();
  useTitle(t('support.title'));
  return (
    <div className="container narrow support">
      <h1>{t('support.title')}</h1>
      <p className="muted lead-sm">{t('support.intro')}</p>
      <section aria-labelledby="faq-title">
        <h2 id="faq-title">{t('support.faq')}</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.id} id={`faq-${f.id}`} className="faq-item">
              <summary>
                <span>{f.q[lang]}</span>
                <IconChevron />
              </summary>
              <div className="faq-body prose">{f.a[lang]}</div>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="contact-title" className="contact">
        <h2 id="contact-title">{t('support.contact')}</h2>
        <p className="muted">{t('support.contactIntro')}</p>
        <ContactForm />
      </section>
    </div>
  );
}
