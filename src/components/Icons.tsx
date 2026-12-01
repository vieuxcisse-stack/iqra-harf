const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24', 'aria-hidden': true };

export const IconPlay = () => (<svg {...base}><path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none" /></svg>);
export const IconPause = () => (<svg {...base}><path d="M8 5v14M16 5v14" /></svg>);
export const IconMute = () => (<svg {...base}><path d="M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6" /></svg>);
export const IconBook = () => (<svg {...base}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /></svg>);
export const IconAlef = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <text x="12" y="19" textAnchor="middle" fontSize="20" fill="currentColor" fontFamily="'Scheherazade New', serif">أب</text>
  </svg>
);
export const IconOpen = () => (<svg {...base}><path d="M2 5h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" /></svg>);
export const IconRules = () => (<svg {...base}><rect x="4" y="3" width="16" height="18" rx="2.5" /><path d="M8 9.5c1.3-1.6 2.7-1.6 4 0s2.7 1.6 4 0M8 14h8M8 17.5h5" /></svg>);
export const IconChart = () => (<svg {...base}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>);
export const IconSun = () => (<svg {...base}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
export const IconMoon = () => (<svg {...base}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>);
export const IconBulb = () => (<svg {...base}><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" /></svg>);
export const IconCheck = () => (<svg {...base}><path d="M20 6 9 17l-5-5" /></svg>);
export const IconArrowR = () => (<svg {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconArrowL = () => (<svg {...base}><path d="M19 12H5M11 18l-6-6 6-6" /></svg>);
export const IconMic = () => (<svg {...base}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" /></svg>);
export const IconReplay = () => (<svg {...base}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>);
export const IconNight = () => (<svg {...base}><path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z" /><path d="M17 3v4M15 5h4" /></svg>);
export const IconSystem = () => (<svg {...base}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>);
export const IconType = () => (<svg {...base}><path d="M4 19 9 5l5 14M5.8 14h6.4M15 19l3-8 3 8M16 16.5h4" /></svg>);
export const IconNext = () => (<svg {...base}><path d="M5 5v14l10-7z" fill="currentColor" stroke="none" /><path d="M19 5v14" /></svg>);
export const IconX = () => (<svg {...base}><path d="M18 6 6 18M6 6l12 12" /></svg>);
export const IconUser = () => (<svg {...base}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>);
export const IconEye = () => (<svg {...base}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>);
export const IconEyeOff = () => (<svg {...base}><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>);
export const IconCloud = () => (<svg {...base}><path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 9.3 4.4 4.4 0 0 0 7 18z" /></svg>);
export const IconMail = () => (<svg {...base}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>);
/** Star for favourites; `filled` once saved. */
export const IconStar = ({ filled = false }: { filled?: boolean }) => (
  <svg {...base}><path d="m12 3.2 2.7 5.5 6 .9-4.35 4.25 1 6L12 17l-5.35 2.85 1-6L3.3 9.6l6-.9z" fill={filled ? 'currentColor' : 'none'} /></svg>
);
/** Ribbon for bookmarks; `filled` once saved. */
export const IconBookmark = ({ filled = false }: { filled?: boolean }) => (
  <svg {...base}><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" fill={filled ? 'currentColor' : 'none'} /></svg>
);
export const IconNote = () => (<svg {...base}><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4" /></svg>);
export const IconShare = () => (<svg {...base}><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12" /></svg>);
export const IconLink = () => (<svg {...base}><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>);
export const IconBell = () => (<svg {...base}><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4" /></svg>);
export const IconSearch = () => (<svg {...base}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>);
export const IconChevron = () => (<svg {...base}><path d="m6 9 6 6 6-6" /></svg>);
/** Speech bubble, for sending the link in a chat app. */
export const IconChat = () => (<svg {...base}><path d="M4 19.5 5.3 15.6A8 8 0 1 1 8.6 18.8z" /></svg>);
export const IconSend = () => (<svg {...base}><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" /></svg>);

/** Google's "G" mark, in its own colours, as Google's sign-in branding asks. */
export const IconGoogle = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.2 5.6c4.2-3.9 7.1-9.6 7.1-17.1z" />
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2.1 1.4-4.9 2.3-8.7 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z" />
  </svg>
);

export const Logo = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="16" fill="#0F5E57" />
    {/* Arch and open page, symmetric about x = 32 (same drawing as public/favicon.svg). */}
    <path d="M20 53V31c0-8 5-15 12-19 7 4 12 11 12 19v22" fill="none" stroke="#FBF8F1" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M31 39c-2-1.4-4.5-1.8-6.5-1.2V50c2-.6 4.5-.2 6.5 1.5zM33 39c2-1.4 4.5-1.8 6.5-1.2V50c-2-.6-4.5-.2-6.5 1.5z" fill="#FBF8F1" />
    <path d="M32 24.46 35.54 28 32 31.54 28.46 28z" fill="#D9AE5B" />
  </svg>
);
export const IconSprout = () => (<svg {...base}><path d="M12 21v-9" /><path d="M12 12c0-4 2.7-6.5 7-6.5 0 4.2-2.8 6.5-7 6.5z" /><path d="M12 14.5c0-3.3-2.2-5.5-6-5.5 0 3.5 2.3 5.5 6 5.5z" /></svg>);
export const IconRepeat = () => (<svg {...base}><path d="M17 2l3 3-3 3" /><path d="M4 11V9a4 4 0 0 1 4-4h12" /><path d="M7 22l-3-3 3-3" /><path d="M20 13v2a4 4 0 0 1-4 4H4" /></svg>);
export const IconPlus = () => (<svg {...base}><path d="M12 5v14M5 12h14" /></svg>);
