import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { APPEARANCES, savedAppearance, setAppearance, type Appearance } from '../lib/theme';
import { useQueue } from '../lib/deck';
import { IconAlef, IconChart, IconCheck, IconMoon, IconNight, IconOpen, IconBook, IconRules, IconSun, IconSystem, Logo } from './Icons';
import { UpdatePrompt } from './UpdatePrompt';
import { MiniPlayer } from './MiniPlayer';
import { AccountButton, AuthDialog } from './Account';
import { prepare, wireMediaSession } from '../lib/recitation';
import { Announcer, NoteDialog } from './Study';
import { ReminderBanner } from './Engage';
import { startReminderClock } from '../lib/reminder';
import { goalsStore } from '../lib/userdata';
import { localDay } from '../lib/progress';

const MODE_ICON: Record<Appearance, ReactNode> = {
  light: <IconSun />,
  dark: <IconMoon />,
  night: <IconNight />,
  system: <IconSystem />,
};

/** Top-bar button that opens a small menu with the four appearance modes. */
function AppearanceMenu() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Appearance>(savedAppearance);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  // Settings can arrive from another device through the cloud sync.
  useEffect(() => {
    const refresh = () => setMode(savedAppearance());
    window.addEventListener('iqraharf:prefs', refresh);
    return () => window.removeEventListener('iqraharf:prefs', refresh);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    wrap.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (a: Appearance) => {
    setAppearance(a);
    setMode(a);
    setOpen(false);
    button.current?.focus();
  };

  // Arrow keys move between the four options, as in any radio group.
  const onKeyDown = (e: ReactKeyboardEvent) => {
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const items = [...(wrap.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    items[(at + step + items.length) % items.length]?.focus();
  };

  return (
    <div className="appearance" ref={wrap}>
      <button
        ref={button}
        className="icon-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${t('theme.label')}, ${t(`theme.${mode}`)}`}
        title={t('theme.label')}
        onClick={() => setOpen((o) => !o)}
      >
        {MODE_ICON[mode]}
      </button>
      {open && (
        <div className="appearance-menu" id={id} role="menu" aria-label={t('theme.label')} onKeyDown={onKeyDown}>
          {APPEARANCES.map((a) => (
            <button key={a} type="button" role="menuitemradio" aria-checked={mode === a} onClick={() => choose(a)}>
              <span className="mode-icon">{MODE_ICON[a]}</span>
              <span className="mode-text">
                <strong>{t(`theme.${a}`)}</strong>
                <small>{t(`theme.${a}Hint`)}</small>
              </span>
              {mode === a && <IconCheck />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type NavItem = { to: string; label: string; icon: ReactNode; dot?: string };

/** Tab links with an emerald pill that slides to the active tab. */
function Tabs({ items, className, withIcons }: { items: NavItem[]; className: string; withIcons?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const nav = ref.current;
      const a = nav?.querySelector<HTMLElement>('a.active');
      if (!nav || !a || !a.offsetWidth) return setPill(null);
      setPill({ x: a.offsetLeft, w: a.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    // Fonts change link widths once they load.
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener('resize', measure);
  }, [pathname, items.map((i) => i.label).join()]);

  return (
    <nav ref={ref} className={`tabs ${className}`} aria-label="Navigation">
      <span className="tab-pill" aria-hidden="true" style={pill ? { width: pill.w, transform: `translateX(${pill.x}px)` } : { opacity: 0 }} />
      {items.map((n) => (
        <NavLink key={n.to} to={n.to} viewTransition>
          {withIcons && n.icon}
          <span>{n.label}</span>
          {n.dot && (
            <>
              <span className="tab-dot" aria-hidden="true" />
              <span className="sr-only">{n.dot}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function Layout() {
  const { t, lang, setLang } = useI18n();
  const { pathname } = useLocation();
  const due = useQueue().entries.length;

  useEffect(() => {
    wireMediaSession();
    void prepare();
  }, []);
  // The daily reminder's notification, while the app is running (see src/lib/reminder.ts).
  const tRef = useRef(t);
  tRef.current = t;
  useEffect(
    () =>
      startReminderClock(() => {
        const g = goalsStore.get();
        const left = Math.max(0, g.daily - (g.log[localDay(new Date())] ?? 0));
        const t = tRef.current;
        return { title: t('app.name'), body: g.daily > 0 ? t('reminder.notifBodyGoal', { n: left }) : t('reminder.notifBody') };
      }),
    [],
  );
  const first = useRef(true);
  useEffect(() => {
    window.scrollTo(0, 0);
    // After an in-app navigation, move focus to the new page so screen readers announce it.
    if (first.current) return void (first.current = false);
    const h1 = document.querySelector<HTMLElement>('#main h1');
    if (h1) {
      h1.tabIndex = -1;
      h1.focus({ preventScroll: true });
    }
  }, [pathname]);

  const nav: NavItem[] = [
    { to: '/lecons', label: t('nav.learn'), icon: <IconBook />, dot: due > 0 ? t('review.due', { n: String(due) }) : undefined },
    { to: '/alphabet', label: t('nav.alphabet'), icon: <IconAlef /> },
    { to: '/lire', label: t('nav.read'), icon: <IconOpen /> },
    { to: '/tajwid', label: t('nav.tajwid'), icon: <IconRules /> },
    { to: '/progres', label: t('nav.progress'), icon: <IconChart /> },
  ];

  return (
    <div className="shell">
      <a className="skip" href="#main">{t('nav.skip')}</a>
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand" aria-label={t('nav.home')} viewTransition>
            <Logo />
            <span>{t('app.name')}</span>
          </Link>
          <Tabs items={nav} className="topnav" />
          <div className="tools">
            <button className="icon-btn" onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} aria-label={t('lang.switchLabel')} title={t('lang.switchLabel')}>
              {lang === 'fr' ? 'EN' : 'FR'}
            </button>
            <AppearanceMenu />
            <AccountButton />
          </div>
        </div>
      </header>
      <main id="main">
        <ReminderBanner />
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          <span>{t('footer.text')}</span>
          <nav className="footer-links" aria-label={t('footer.links')}>
            <Link to="/a-propos">{t('nav.about')}</Link>
            <Link to="/support">{t('nav.support')}</Link>
            <Link to="/terms">{t('nav.terms')}</Link>
          </nav>
          <p className="footer-credit">
            © 2026 Iqra Harf. {t('footer.designedBy')}{' '}
            <a href="https://www.ksmdigitalsystems.com" target="_blank" rel="noopener noreferrer">
              www.ksmdigitalsystems.com
            </a>
          </p>
        </div>
      </footer>
      <MiniPlayer />
      <Tabs items={nav} className="bottomnav" withIcons />
      <UpdatePrompt />
      <AuthDialog />
      <NoteDialog />
      <Announcer />
    </div>
  );
}
