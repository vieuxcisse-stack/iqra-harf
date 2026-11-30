import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useSurah, useSurahIndex } from '../lib/quran';
import { bookmarksStore, favouritesStore, notesStore, useBookmarks, useFavourites, useNotes } from '../lib/userdata';
import { excerpt, noteDialog, parseKey, ruleKey, useNoteDialog, verseKey } from '../lib/study';
import { IconBookmark, IconNote, IconPlay, IconStar, IconX } from './Icons';

/* ------------------------------------------------------------------ announcements */

let said = '';
const sayListeners = new Set<() => void>();
/** Speaks a short confirmation to screen readers (one polite live region in the layout). */
export function announce(text: string) {
  // Clear first so the same sentence twice in a row is still read out.
  said = '';
  sayListeners.forEach((l) => l());
  setTimeout(() => {
    said = text;
    sayListeners.forEach((l) => l());
  }, 30);
}
export function Announcer() {
  const text = useSyncExternalStore(
    (l) => (sayListeners.add(l), () => void sayListeners.delete(l)),
    () => said,
    () => '',
  );
  return (
    <p className="sr-only" role="status" aria-live="polite">
      {text}
    </p>
  );
}

/* ------------------------------------------------------------------ verse tools */

/**
 * Favourite, bookmark and note for one verse: three one-tap keys. `labels` shows the short word
 * next to each icon (the floating bar in passage mode); otherwise the words are for screen
 * readers and tooltips only.
 */
export function VerseTools({ surah, ayah, labels = false }: { surah: number; ayah: number; labels?: boolean }) {
  const { t } = useI18n();
  const key = verseKey(surah, ayah);
  const fav = !!useFavourites().items[key]?.v;
  const bm = useBookmarks().items[key];
  const marked = !!bm && bm.v !== null;
  const note = useNotes().items[key]?.v ?? '';
  const ref = `${surah}:${ayah}`;
  const name = (action: string) => t('study.forVerse', { action, n: ayah });

  const favLabel = fav ? t('study.fav.remove') : t('study.fav.add');
  const bmLabel = marked ? t('study.bm.remove') : t('study.bm.add');
  const noteLabel = note ? t('study.note.edit') : t('study.note.add');

  return (
    <span className={`verse-tools ${labels ? 'with-labels' : ''}`}>
      <button
        type="button"
        className="tool-btn"
        aria-pressed={fav}
        aria-label={name(t('study.fav.add'))}
        title={favLabel}
        onClick={() => {
          favouritesStore.toggle(key);
          announce(t(fav ? 'study.done.favOff' : 'study.done.favOn', { ref }));
        }}
      >
        <IconStar filled={fav} />
        {labels && <span>{t('study.short.fav')}</span>}
      </button>
      <button
        type="button"
        className="tool-btn"
        aria-pressed={marked}
        aria-label={name(t('study.bm.add'))}
        title={bmLabel}
        onClick={() => {
          bookmarksStore.toggle(key);
          announce(t(marked ? 'study.done.bmOff' : 'study.done.bmOn', { ref }));
        }}
      >
        <IconBookmark filled={marked} />
        {labels && <span>{t('study.short.bm')}</span>}
      </button>
      <button
        type="button"
        className={`tool-btn ${note ? 'has-note' : ''}`}
        aria-haspopup="dialog"
        aria-label={name(noteLabel)}
        title={noteLabel}
        onClick={() => noteDialog.open(key)}
      >
        <IconNote />
        {labels && <span>{t('study.short.note')}</span>}
      </button>
    </span>
  );
}

/** A saved note under its verse in the reader. Tapping it opens the editor. */
export function VerseNote({ surah, ayah }: { surah: number; ayah: number }) {
  const { t } = useI18n();
  const key = verseKey(surah, ayah);
  const note = useNotes().items[key]?.v;
  if (!note) return null;
  return (
    <button type="button" className="verse-note" onClick={() => noteDialog.open(key)} aria-label={`${t('study.note.edit')}, ${t('study.verse', { n: ayah })}`}>
      <IconNote />
      <span>{note}</span>
    </button>
  );
}

/** Star on a tajwīd rule card. */
export function RuleFavourite({ slug, title }: { slug: string; title: string }) {
  const { t } = useI18n();
  const key = ruleKey(slug);
  const fav = !!useFavourites().items[key]?.v;
  return (
    <button
      type="button"
      className="tool-btn rule-fav"
      aria-pressed={fav}
      aria-label={t('study.forRule', { action: t('study.fav.add'), title })}
      title={fav ? t('study.fav.remove') : t('study.fav.add')}
      onClick={() => {
        favouritesStore.toggle(key);
        announce(t(fav ? 'study.done.ruleOff' : 'study.done.ruleOn'));
      }}
    >
      <IconStar filled={fav} />
    </button>
  );
}

/**
 * Passage mode (Autoplay on): verses flow as one text, so there is no room for keys under each
 * one. Tapping a verse selects it and this bar slides up above the bottom navigation with its
 * tools and "Play from here".
 */
export function VerseActionBar({ surah, ayah, total, onPlay, onClose }: { surah: number; ayah: number; total: number; onPlay: () => void; onClose: () => void }) {
  const { t } = useI18n();
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div ref={bar} className="verse-bar" role="toolbar" aria-label={t('study.selectVerse', { n: ayah })}>
      <span className="verse-bar-ref tabular">
        {t('study.verse', { n: ayah })}
        <small>
          {ayah}/{total}
        </small>
      </span>
      <VerseTools surah={surah} ayah={ayah} labels />
      <button type="button" className="tool-btn" onClick={onPlay} aria-label={t('study.playFrom')} title={t('study.playFrom')}>
        <IconPlay />
      </button>
      <button type="button" className="tool-btn quiet" onClick={onClose} aria-label={t('study.close')} title={t('study.close')}>
        <IconX />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ note editor */

const NOTE_MAX = 4000;

/** The note editor, mounted once in the layout and opened with noteDialog.open(key). */
export function NoteDialog() {
  const key = useNoteDialog();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (key && !d.open) {
      opener.current = document.activeElement;
      d.showModal?.();
    } else if (!key && d.open) d.close();
  }, [key]);

  return (
    <dialog
      ref={ref}
      className="sheet note-sheet"
      aria-labelledby="note-title"
      onClose={() => {
        noteDialog.close();
        (opener.current as HTMLElement | null)?.focus?.();
      }}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      {key && <NoteEditor key={key} entry={key} onDone={() => ref.current?.close()} />}
    </dialog>
  );
}

function NoteEditor({ entry, onDone }: { entry: string; onDone: () => void }) {
  const { t, lang } = useI18n();
  const saved = notesStore.value(entry) ?? '';
  const [text, setText] = useState(saved);
  const [confirm, setConfirm] = useState(false);
  const r = parseKey(entry);
  const surah = r && (r.type === 'verse' || r.type === 'surah') ? r.surah : null;
  const ayah = r?.type === 'verse' ? r.ayah : null;
  const index = useSurahIndex().data;
  const verses = useSurah(surah).data;
  const info = surah ? index?.[surah - 1] : undefined;
  const title = info && ayah ? t('notebook.verseRef', { name: info.tr, a: ayah }) : entry;
  const area = useRef<HTMLTextAreaElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  const save = () => {
    notesStore.write(entry, text);
    onDone();
  };

  return (
    <form
      className="sheet-body note-form"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <button type="button" className="icon-btn sheet-close" onClick={onDone} aria-label={t('note.cancel')}>
        <IconX />
      </button>
      <h2 id="note-title">{t('note.title', { ref: title })}</h2>
      {verses && ayah && (
        <p className="note-verse ar" lang="ar" translate="no" dir="rtl">
          {excerpt(verses[ayah - 1] ?? '', 14)}
        </p>
      )}
      <div className="field">
        <label htmlFor="note-text">{t('note.label')}</label>
        <textarea
          id="note-text"
          ref={area}
          rows={6}
          maxLength={NOTE_MAX}
          lang={lang}
          placeholder={t('note.placeholder')}
          value={text}
          aria-describedby="note-help"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Ctrl or Cmd + Enter saves, as in most note apps.
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              save();
            }
          }}
        />
        <small id="note-help" className="note-help">
          <span>{t('note.private')}</span>
          <span className="tabular" aria-live="polite">
            {text.length > NOTE_MAX - 400 ? t('note.count', { n: text.length, max: NOTE_MAX }) : ''}
          </span>
        </small>
      </div>
      <div className="btn-row note-actions">
        <button type="submit" className="btn" disabled={text.trim() === saved.trim()}>
          {t('note.save')}
        </button>
        <button type="button" className="btn secondary" onClick={onDone}>
          {t('note.cancel')}
        </button>
        {saved && (
          <button
            type="button"
            className="btn danger"
            onBlur={() => setConfirm(false)}
            onClick={() => {
              if (!confirm) return setConfirm(true);
              notesStore.write(entry, '');
              onDone();
            }}
          >
            {confirm ? t('note.deleteConfirm') : t('note.delete')}
          </button>
        )}
      </div>
      {surah && ayah && pathname !== `/lire/${surah}` && (
        <p className="note-open">
          <Link to={`/lire/${surah}?v=${ayah}`} onClick={onDone}>
            {t('notebook.open')}
          </Link>
        </p>
      )}
    </form>
  );
}
