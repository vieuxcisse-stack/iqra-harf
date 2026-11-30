import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { storage } from '../lib/storage';
import { dueKeys, useReview } from '../lib/review';
import { IconAlef, IconChart, IconMoon, IconOpen, IconBook, IconSun, Logo } from './Icons';
import { UpdatePrompt } from './UpdatePrompt';

type Theme = 'light' | 'dark';

function currentTheme(): Theme {
  const saved = storage.get('theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const { pathname } = useLocation();
  const due = dueKeys(useReview()).length;

  useEffect(() => {
    if (storage.get('theme')) document.documentElement.dataset.theme = theme;
  }, [theme]);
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

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    storage.set('theme', next);
    document.documentElement.dataset.theme = next;
    setTheme(next);
  };

  const nav: NavItem[] = [
    { to: '/lecons', label: t('nav.learn'), icon: <IconBook />, dot: due > 0 ? t('review.due', { n: String(due) }) : undefined },
    { to: '/alphabet', label: t('nav.alphabet'), icon: <IconAlef /> },
    { to: '/lire', label: t('nav.read'), icon: <IconOpen /> },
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
            <button className="icon-btn" onClick={toggleTheme} aria-label={t('theme.toggle')} title={t('theme.toggle')}>
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          <span>{t('footer.text')}</span>
          <Link to="/a-propos">{t('nav.about')}</Link>
        </div>
      </footer>
      <Tabs items={nav} className="bottomnav" withIcons />
      <UpdatePrompt />
    </div>
  );
}
