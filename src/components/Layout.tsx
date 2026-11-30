import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { storage } from '../lib/storage';
import { IconAlef, IconChart, IconMoon, IconOpen, IconBook, IconSun, Logo } from './Icons';
import { UpdatePrompt } from './UpdatePrompt';

type Theme = 'light' | 'dark';

function currentTheme(): Theme {
  const saved = storage.get('theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function Layout() {
  const { t, lang, setLang } = useI18n();
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const { pathname } = useLocation();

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

  const nav = [
    { to: '/lecons', key: 'nav.learn' as const, icon: <IconBook /> },
    { to: '/alphabet', key: 'nav.alphabet' as const, icon: <IconAlef /> },
    { to: '/lire', key: 'nav.read' as const, icon: <IconOpen /> },
    { to: '/progres', key: 'nav.progress' as const, icon: <IconChart /> },
  ];

  return (
    <div className="shell">
      <a className="skip" href="#main">{t('nav.skip')}</a>
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand" aria-label={t('nav.home')}>
            <Logo />
            <span>{t('app.name')}</span>
          </Link>
          <nav className="topnav" aria-label="Navigation">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to}>{t(n.key)}</NavLink>
            ))}
          </nav>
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
      <nav className="bottomnav" aria-label="Navigation">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to}>
            {n.icon}
            <span>{t(n.key)}</span>
          </NavLink>
        ))}
      </nav>
      <UpdatePrompt />
    </div>
  );
}
