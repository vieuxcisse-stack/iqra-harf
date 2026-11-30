import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useTitle } from '../lib/useTitle';
import { loadSurah, useSurahIndex, type SurahInfo } from '../lib/quran';
import { storage } from '../lib/storage';
import { bookmarksStore, favouritesStore, useBookmarks, useFavourites, useNotes } from '../lib/userdata';
import { excerpt, liveEntries, noteDialog, searchNotes, sortEntries, SORTS, type Entry, type Sort, type StudyRef } from '../lib/study';
import { RULE_CARDS } from '../content/tajwidRules';
import { LESSONS } from '../content/curriculum';
import { ResumeCard, ago } from '../components/MiniPlayer';
import { IconArrowR, IconBookmark, IconNote, IconSearch, IconStar, IconX } from '../components/Icons';
import { announce } from '../components/Study';

const TABS = ['favourites', 'bookmarks', 'notes'] as const;
type Tab = (typeof TABS)[number];
const SORT_KEY = 'notebook.sort';

const RULES = new Map(RULE_CARDS.map((c) => [c.slug, c]));

/** The Arabic of every verse in `refs`, loaded surah by surah from the same files as the reader (cached offline). */
function useVerseTexts(refs: StudyRef[]) {
  const surahs = [...new Set(refs.flatMap((r) => (r.type === 'verse' ? [r.surah] : [])))].sort((a, b) => a - b);
  const want = surahs.join(',');
  const [texts, setTexts] = useState<Record<number, string[]>>({});
  useEffect(() => {
    let live = true;
    for (const n of surahs)
      if (!texts[n])
        loadSurah(n).then(
          (v) => live && setTexts((x) => ({ ...x, [n]: v })),
          () => {},
        );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [want]);
  return (r: StudyRef) => (r.type === 'verse' ? texts[r.surah]?.[r.ayah - 1] : undefined);
}

function useLabels(index: SurahInfo[] | undefined) {
  const { t, l } = useI18n();
  const name = (r: StudyRef): string => {
    if (r.type === 'verse' || r.type === 'surah') return index?.[r.surah - 1]?.tr ?? t('notebook.surah', { n: r.surah });
    if (r.type === 'rule') {
      const c = RULES.get(r.slug);
      return c ? l(c.title) : r.slug;
    }
    const lesson = LESSONS.find((x) => x.id === r.id);
    return lesson ? l(lesson.title) : t('notebook.lesson');
  };
  const label = (r: StudyRef): string => {
    if (r.type === 'verse') return t('notebook.verseRef', { name: name(r), a: r.ayah });
    if (r.type === 'rule') return `${name(r)} · ${t('notebook.rule', { n: RULES.get(r.slug)?.n ?? '?' })}`;
    return name(r);
  };
  const href = (r: StudyRef): string =>
    r.type === 'verse' ? `/lire/${r.surah}?v=${r.ayah}` : r.type === 'surah' ? `/lire/${r.surah}` : r.type === 'rule' ? `/tajwid#${r.slug}` : `/lecons/${r.id}`;
  return { name, label, href };
}

export function NotebookPage() {
  const { t } = useI18n();
  useTitle(t('notebook.title'));
  const [params, setParams] = useSearchParams();
  const tab: Tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? (params.get('tab') as Tab) : 'favourites';
  const favs = liveEntries(useFavourites());
  const marks = liveEntries(useBookmarks());
  const notes = liveEntries(useNotes());
  const counts: Record<Tab, number> = { favourites: favs.length, bookmarks: marks.length, notes: notes.length };

  const go = (next: Tab) => setParams(next === 'favourites' ? {} : { tab: next }, { replace: true, preventScrollReset: true });
  const icon: Record<Tab, ReactNode> = { favourites: <IconStar />, bookmarks: <IconBookmark />, notes: <IconNote /> };

  return (
    <div className="container narrow notebook">
      <h1>{t('notebook.title')}</h1>
      <p className="muted lead-sm">{t('notebook.intro')}</p>
      <div className="notebook-tabs" role="tablist" aria-label={t('notebook.tabs')}>
        {TABS.map((x) => (
          <button
            key={x}
            type="button"
            role="tab"
            id={`nb-tab-${x}`}
            aria-selected={tab === x}
            aria-controls={`nb-panel-${x}`}
            tabIndex={tab === x ? 0 : -1}
            onClick={() => go(x)}
            onKeyDown={(e) => {
              const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = TABS[(TABS.indexOf(x) + step + TABS.length) % TABS.length];
              go(next);
              document.getElementById(`nb-tab-${next}`)?.focus();
            }}
          >
            {icon[x]}
            <span>{t(`notebook.tab.${x}`)}</span>
            <span className="tab-count tabular">{counts[x]}</span>
          </button>
        ))}
      </div>
      <section role="tabpanel" id={`nb-panel-${tab}`} aria-labelledby={`nb-tab-${tab}`} className="notebook-panel">
        {tab === 'favourites' && <Favourites list={favs} />}
        {tab === 'bookmarks' && <Bookmarks list={marks} />}
        {tab === 'notes' && <Notes list={notes} />}
      </section>
    </div>
  );
}

function Empty({ text, rules = false }: { text: string; rules?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="notebook-empty">
      <p>{text}</p>
      <div className="btn-row">
        <Link className="btn secondary" to="/lire">
          {t('notebook.goRead')}
        </Link>
        {rules && (
          <Link className="btn ghost" to="/tajwid">
            {t('notebook.goRules')} <IconArrowR />
          </Link>
        )}
      </div>
    </div>
  );
}

function Favourites({ list }: { list: Entry<true>[] }) {
  const { t, lang } = useI18n();
  const index = useSurahIndex().data;
  const { name, label, href } = useLabels(index);
  const [sort, setSort] = useState<Sort>(() => {
    const s = storage.get(SORT_KEY);
    return (SORTS as readonly string[]).includes(s ?? '') ? (s as Sort) : 'newest';
  });
  const sorted = useMemo(() => sortEntries(list, sort, name, (slug) => RULES.get(slug)?.n ?? 99, lang), [list, sort, index, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const text = useVerseTexts(list.map((e) => e.ref));

  if (!list.length) return <Empty text={t('notebook.empty.favourites')} rules />;
  return (
    <>
      <div className="notebook-tools">
        <p className="muted tabular" aria-live="polite">
          {t('notebook.count', { n: list.length })}
        </p>
        <label className="sort-field">
          <span>{t('notebook.sort')}</span>
          <select
            value={sort}
            onChange={(e) => {
              const v = e.target.value as Sort;
              setSort(v);
              storage.set(SORT_KEY, v);
            }}
          >
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t(`notebook.sort.${s}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul className="nb-list">
        {sorted.map((e) => {
          const ar = e.ref.type === 'verse' ? text(e.ref) : e.ref.type === 'rule' ? RULES.get(e.ref.slug)?.ar : index?.[(e.ref as { surah: number }).surah - 1]?.ar;
          return (
            <li key={e.key} className="nb-item">
              <Link className="nb-main" to={href(e.ref)}>
                <span className="nb-head">
                  <strong>{label(e.ref)}</strong>
                  <small>{t('notebook.added', { when: ago(e.at, lang, t('player.justNow')) })}</small>
                </span>
                {ar ? (
                  <span className={`nb-ar ar ${e.ref.type === 'rule' ? 'is-rule' : ''}`} lang="ar" translate="no" dir="rtl">
                    {e.ref.type === 'verse' ? excerpt(ar) : ar}
                  </span>
                ) : (
                  e.ref.type === 'verse' && <span className="muted small">{t('notebook.loading')}</span>
                )}
              </Link>
              <button
                type="button"
                className="tool-btn"
                aria-pressed="true"
                aria-label={`${t('study.fav.remove')}, ${label(e.ref)}`}
                title={t('study.fav.remove')}
                onClick={() => {
                  favouritesStore.set(e.key, null);
                  announce(t('study.fav.remove'));
                }}
              >
                <IconStar filled />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Bookmarks({ list }: { list: Entry<string>[] }) {
  const { t, lang } = useI18n();
  const index = useSurahIndex().data;
  const { label, href } = useLabels(index);
  const navigate = useNavigate();
  const sorted = useMemo(() => [...list].sort((a, b) => b.at - a.at), [list]);
  const text = useVerseTexts(list.map((e) => e.ref));

  return (
    <>
      <div className="nb-last">
        <h2 className="nb-sub">{t('notebook.lastListened')}</h2>
        <p className="muted small">{t('notebook.lastListenedHint')}</p>
        <ResumeCard fallback={<p className="muted small nb-none">{t('notebook.noListen')}</p>} />
      </div>
      <h2 className="nb-sub">{t('notebook.yourBookmarks')}</h2>
      {!list.length ? (
        <Empty text={t('notebook.empty.bookmarks')} />
      ) : (
        <ul className="nb-list">
          {sorted.map((e) => {
            const ar = text(e.ref);
            return (
              <li key={e.key} className="nb-item">
                <Link className="nb-main" to={href(e.ref)}>
                  <span className="nb-head">
                    <strong>{label(e.ref)}</strong>
                    <small>{t('notebook.added', { when: ago(e.at, lang, t('player.justNow')) })}</small>
                  </span>
                  {ar && (
                    <span className="nb-ar ar" lang="ar" translate="no" dir="rtl">
                      {excerpt(ar)}
                    </span>
                  )}
                </Link>
                <div className="nb-actions">
                  <button type="button" className="btn secondary nb-go" onClick={() => navigate(href(e.ref))}>
                    {t('notebook.continue')} <IconArrowR />
                  </button>
                  <button
                    type="button"
                    className="tool-btn"
                    aria-label={`${t('study.bm.remove')}, ${label(e.ref)}`}
                    title={t('study.bm.remove')}
                    onClick={() => {
                      bookmarksStore.set(e.key, null);
                      announce(t('study.bm.remove'));
                    }}
                  >
                    <IconX />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Notes({ list }: { list: Entry<string>[] }) {
  const { t, lang } = useI18n();
  const index = useSurahIndex().data;
  const { label, href } = useLabels(index);
  const [q, setQ] = useState('');
  const sorted = useMemo(() => [...list].sort((a, b) => b.at - a.at), [list]);
  const shown = searchNotes(sorted, q, label);

  if (!list.length) return <Empty text={t('notebook.empty.notes')} />;
  return (
    <>
      <div className="nb-search">
        <IconSearch />
        <input className="search" type="search" placeholder={t('notebook.searchNotes')} aria-label={t('notebook.searchNotes')} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <p className="muted small" aria-live="polite">
        {q && !shown.length ? t('notebook.noMatch', { q }) : t('notebook.count', { n: shown.length })}
      </p>
      <ul className="nb-list">
        {shown.map((e) => (
          <li key={e.key} className="nb-item nb-note">
            <div className="nb-main">
              <span className="nb-head">
                <Link to={href(e.ref)}>
                  <strong>{label(e.ref)}</strong>
                </Link>
                <small>{t('notebook.edited', { when: ago(e.at, lang, t('player.justNow')) })}</small>
              </span>
              <p className="nb-note-text" lang={lang}>
                {e.value}
              </p>
            </div>
            <button type="button" className="tool-btn" aria-haspopup="dialog" aria-label={`${t('study.note.edit')}, ${label(e.ref)}`} title={t('study.note.edit')} onClick={() => noteDialog.open(e.key)}>
              <IconNote />
            </button>
          </li>
        ))}
      </ul>
      <p className="muted small">{t('notebook.private')}</p>
    </>
  );
}
