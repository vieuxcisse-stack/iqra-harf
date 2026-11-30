import { useSyncExternalStore } from 'react';
import { ayahAudio } from './audioIds';
import { cue, getPlayer, loadManifest, onClipEnd, play, playingNow, preload, resolveClip, stop, subscribe as onAudioChange, type AudioManifest } from './audio';
import { storage } from './storage';
import { goalsStore } from './userdata';
import { RECITERS } from '../content/reciters';
import type { SurahInfo } from './quran';

/**
 * The recitation session: al-Ḥudhayfī reading verse after verse. It lives at app level, so it
 * keeps going while the learner moves to other pages, and it drives the lock-screen controls.
 *
 * - `single`: one verse, then stop (a verse card's play button).
 * - `surah`: verse after verse to the end of the surah, then back to verse 1, ready to start again.
 * - `quran`: on from the end of one surah to verse 1 of the next, until an-Nās ends.
 *
 * Separate from lesson progress: the listening bookmark is stored in `iqraharf.recitation.v1`.
 */
export type RecitationMode = 'single' | 'surah' | 'quran';

export type Recitation = {
  /** Where the session is: the verse playing, or the next one to play. 1-based. */
  surah: number;
  ayah: number;
  mode: RecitationMode;
  playing: boolean;
  /** Verses in `surah` (0 until the surah list has loaded). */
  total: number;
  /** True once a surah (or the whole Qur'an) has played to the end and the pointer went back to 1. */
  finished: boolean;
};

export type Bookmark = { surah: number; ayah: number; mode: RecitationMode; at: number };

const BOOKMARK_KEY = 'recitation.v1';
export const BOOKMARK_CLEARED_KEY = 'recitation.clearedAt';

let state: Recitation | null = null;
const listeners = new Set<() => void>();
const set = (next: Recitation | null) => {
  state = next;
  listeners.forEach((l) => l());
  updateMediaSession();
};

let counts: number[] | null = null;
let names: SurahInfo[] | null = null;
let manifest: AudioManifest | null = null;

/** Loads what a session needs: the audio manifest and the number of verses in each surah. */
export async function prepare(): Promise<void> {
  if (!manifest) manifest = await loadManifest();
  if (!counts) {
    try {
      const r = await fetch('/data/quran/index.json');
      if (r.ok) {
        names = (await r.json()) as SurahInfo[];
        counts = names.map((s) => s.ayahs);
      }
    } catch {
      /* offline before the index was cached: the reader passes the count itself */
    }
  }
}

const totalOf = (surah: number, fallback = 0) => counts?.[surah - 1] ?? fallback;
const clipFor = (surah: number, ayah: number) => resolveClip(manifest, ayahAudio(`${surah}:${ayah}`));
const idFor = (surah: number, ayah: number) => ayahAudio(`${surah}:${ayah}`);

export function readBookmark(): Bookmark | null {
  try {
    const b = JSON.parse(storage.get(BOOKMARK_KEY) ?? 'null') as Bookmark | null;
    return b && Number.isInteger(b.surah) && Number.isInteger(b.ayah) ? b : null;
  } catch {
    return null;
  }
}
function saveBookmark(s: Recitation) {
  if (s.mode === 'single') return;
  storage.set(BOOKMARK_KEY, JSON.stringify({ surah: s.surah, ayah: s.ayah, mode: s.mode, at: Date.now() } satisfies Bookmark));
  bookmarkTick++;
}
let bookmarkTick = 0;
export function clearBookmark() {
  storage.remove(BOOKMARK_KEY);
  // Remembered so that the cloud sync knows the bookmark was cleared, not just missing.
  storage.set(BOOKMARK_CLEARED_KEY, String(Date.now()));
  bookmarkTick++;
  listeners.forEach((l) => l());
}
/** Re-reads the bookmark after something else wrote it (the cloud sync). */
export function refreshBookmark() {
  bookmarkTick++;
  listeners.forEach((l) => l());
}

/** Starts (or restarts) the recitation at a verse. */
export async function start(surah: number, ayah: number, mode: RecitationMode, total?: number) {
  await prepare();
  const clip = clipFor(surah, ayah);
  if (!clip) return;
  const s: Recitation = { surah, ayah, mode, playing: true, total: totalOf(surah, total ?? 0), finished: false };
  const id = idFor(surah, ayah);
  if (playingNow() === id) stop();
  set(s);
  play(id, clip);
  saveBookmark(s);
  warmNext(s);
}

/** Carries on where the session stopped (from the same point in the verse, if it is still loaded). */
export async function resume() {
  if (!state) {
    const b = readBookmark();
    if (!b) return;
    return start(b.surah, b.ayah, b.mode);
  }
  await prepare();
  const clip = clipFor(state.surah, state.ayah);
  if (!clip) return;
  set({ ...state, playing: true, finished: false });
  play(idFor(state.surah, state.ayah), clip, { resume: true });
  saveBookmark(state);
}

export function pause() {
  if (!state) return;
  const p = getPlayer();
  if (!p.paused) p.pause();
  set({ ...state, playing: false });
}

/** Changes how the running session continues (Autoplay or Whole Qur'an switched in the reader). */
export function setMode(mode: RecitationMode) {
  if (!state || state.mode === mode) return;
  set({ ...state, mode });
  saveBookmark(state);
  warmNext(state);
}

export function toggle() {
  if (state?.playing) pause();
  else void resume();
}

/** Ends the session and hides the mini-player. The bookmark stays. */
export function close() {
  if (state && playingNow() === idFor(state.surah, state.ayah)) stop();
  set(null);
}

/** Next verse, crossing into the next surah in whole-Qur'an mode. */
export function next() {
  if (!state) return;
  const total = totalOf(state.surah, state.total);
  if (state.ayah < total) return void start(state.surah, state.ayah + 1, state.mode, total);
  if (state.surah < 114) return void start(state.surah + 1, 1, state.mode);
}

/** Restarts the verse if more than 3 seconds have played, otherwise goes to the previous one. */
export function previous() {
  if (!state) return;
  const p = getPlayer();
  if (p.currentTime > 3 || (state.ayah === 1 && state.surah === 1)) {
    return void start(state.surah, state.ayah, state.mode, state.total);
  }
  if (state.ayah > 1) return void start(state.surah, state.ayah - 1, state.mode, state.total);
  if (state.mode === 'quran') return void start(state.surah - 1, totalOf(state.surah - 1, 1), state.mode);
  return void start(state.surah, 1, state.mode, state.total);
}

function warmNext(s: Recitation) {
  if (s.mode === 'single') return;
  const total = totalOf(s.surah, s.total);
  if (s.ayah < total) preload(clipFor(s.surah, s.ayah + 1));
  else if (s.mode === 'quran' && s.surah < 114) preload(clipFor(s.surah + 1, 1));
}

/** Goes back to verse 1 (of `surah`) and loads it, so Play, on the lock screen too, starts there. */
function rewind(surah: number) {
  const clip = clipFor(surah, 1);
  if (clip) cue(clip);
  const s: Recitation = { surah, ayah: 1, mode: state!.mode, playing: false, total: totalOf(surah, state!.total), finished: true };
  set(s);
  saveBookmark(s);
}

onClipEnd((id) => {
  if (!state || id !== idFor(state.surah, state.ayah)) return;
  const { surah, ayah, mode } = state;
  const total = totalOf(surah, state.total);
  // A verse heard to the end counts toward the daily reading goal.
  goalsStore.countVerse(`${surah}:${ayah}`);
  if (mode === 'single') return set({ ...state, playing: false });
  if (ayah < total) return void start(surah, ayah + 1, mode, total);
  if (mode === 'quran' && surah < 114) return void start(surah + 1, 1, mode);
  // End of the surah (or of an-Nās): back to the start, ready for the next Play.
  rewind(mode === 'quran' ? 1 : surah);
  if (mode === 'quran') clearBookmark();
});

// Another clip (a lesson word, a letter) took the player: the session pauses where it was.
onAudioChange(() => {
  if (!state?.playing) return;
  const now = playingNow();
  if (now !== null && now !== idFor(state.surah, state.ayah)) set({ ...state, playing: false });
  else if (now === null) {
    const p = getPlayer();
    // Paused from the lock screen or headphones.
    if (p.paused && !p.ended && p.currentTime > 0) set({ ...state, playing: false });
  }
});

// Lock-screen and notification controls.
const ms = () => (typeof navigator !== 'undefined' && 'mediaSession' in navigator ? navigator.mediaSession : null);

function updateMediaSession() {
  const m = ms();
  if (!m) return;
  try {
    if (!state) {
      m.metadata = null;
      m.playbackState = 'none';
      return;
    }
    const info = names?.[state.surah - 1];
    const reciter = RECITERS.kfgqpc;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    const verse = lang === 'en' ? 'verse' : 'verset';
    m.metadata = new MediaMetadata({
      title: `${info?.tr ?? state.surah} · ${verse} ${state.ayah}/${totalOf(state.surah, state.total) || '?'}`,
      artist: reciter[lang],
      album: 'Iqra Harf',
      artwork: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    });
    m.playbackState = state.playing ? 'playing' : 'paused';
  } catch {
    /* MediaMetadata missing or refused */
  }
}

function updatePosition() {
  const m = ms();
  const p = getPlayer();
  if (!m?.setPositionState || !state || !Number.isFinite(p.duration) || p.duration <= 0) return;
  try {
    m.setPositionState({ duration: p.duration, playbackRate: p.playbackRate || 1, position: Math.min(p.currentTime, p.duration) });
  } catch {
    /* position out of range while switching files */
  }
}

let wired = false;
/** Installs the lock-screen handlers once (called from the app shell). */
export function wireMediaSession() {
  if (wired || typeof window === 'undefined') return;
  wired = true;
  const p = getPlayer();
  p.addEventListener('loadedmetadata', updatePosition);
  p.addEventListener('durationchange', updatePosition);
  p.addEventListener('seeked', updatePosition);
  p.addEventListener('play', updatePosition);
  const m = ms();
  if (!m) return;
  const on = (action: MediaSessionAction, fn: MediaSessionActionHandler) => {
    try {
      m.setActionHandler(action, fn);
    } catch {
      /* action not supported by this browser */
    }
  };
  on('play', () => void resume());
  on('pause', () => pause());
  on('stop', () => pause());
  on('nexttrack', () => next());
  on('previoustrack', () => previous());
  on('seekto', (d) => {
    if (typeof d.seekTime !== 'number') return;
    const pl = getPlayer();
    if (d.fastSeek && 'fastSeek' in pl) pl.fastSeek(d.seekTime);
    else pl.currentTime = d.seekTime;
    updatePosition();
  });
  on('seekbackward', (d) => {
    const pl = getPlayer();
    pl.currentTime = Math.max(0, pl.currentTime - (d.seekOffset ?? 10));
    updatePosition();
  });
  on('seekforward', (d) => {
    const pl = getPlayer();
    pl.currentTime = Math.min(pl.duration || 0, pl.currentTime + (d.seekOffset ?? 10));
    updatePosition();
  });
}

/** Surah names, once loaded (for the mini-player and the resume card). */
export const surahName = (n: number) => names?.[n - 1];

const sub = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useRecitation = () => useSyncExternalStore(sub, () => state, () => null);
export const useBookmark = () => {
  useSyncExternalStore(sub, () => bookmarkTick, () => 0);
  return readBookmark();
};
export const getRecitation = () => state;
/** For tests: forget the session. */
export const resetRecitation = () => set(null);
