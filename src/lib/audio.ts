import { useEffect, useState, useSyncExternalStore } from 'react';

export type ClipStatus = 'missing' | 'ready';

export type Clip = {
  source: 'kfgqpc' | 'contracted';
  /** Path under public/audio/, or an absolute https URL. */
  file: string;
  status: ClipStatus;
  /** What is said in the clip, for the recording checklist. */
  text: string;
  tr?: string;
  /**
   * For a word cut from a verse recitation: the verse clip id, and where the word sits in it
   * (seconds). Until start/end are filled in, the whole verse plays instead.
   */
  from?: string;
  start?: number | null;
  end?: number | null;
  /**
   * How start/end were set: "aligned" = found automatically (scripts/data/hudhaify-word-timings.json),
   * "aligned-check" = found automatically but worth a listen, "manual" = set or confirmed by ear.
   */
  timing?: 'aligned' | 'aligned-check' | 'manual';
};

export type AudioSource = {
  label: string;
  reciter: string | null;
  licence: string;
  note?: string;
  /**
   * Optional template for verse audio hosted elsewhere, e.g.
   * "https://cdn.example.org/husary/{sss}{aaa}.mp3". Used for any verse that has no ready clip.
   */
  ayahUrlTemplate: string | null;
};

export type AudioManifest = {
  version: 1;
  note?: string;
  sources: Record<'kfgqpc' | 'contracted', AudioSource>;
  clips: Record<string, Clip>;
};

let manifest: AudioManifest | null = null;
let loading: Promise<AudioManifest | null> | null = null;

export function loadManifest(): Promise<AudioManifest | null> {
  if (manifest) return Promise.resolve(manifest);
  loading ??= fetch('/audio/manifest.json')
    .then((r) => (r.ok ? (r.json() as Promise<AudioManifest>) : null))
    .then((m) => (manifest = m))
    .catch(() => null);
  return loading;
}

export type Playable = { url: string; start?: number; end?: number };

export function resolveClip(m: AudioManifest | null, id: string): Playable | null {
  if (!m) return null;
  const c = m.clips[id];
  if (c?.status === 'ready') return { url: /^https?:\/\//.test(c.file) ? c.file : `/audio/${c.file}` };
  if (c?.from) {
    const whole = resolveClip(m, c.from);
    if (!whole) return null;
    return typeof c.start === 'number' && typeof c.end === 'number' ? { ...whole, start: c.start, end: c.end } : whole;
  }
  const ayah = /^ayah\.(\d+)\.(\d+)$/.exec(id);
  const tpl = m.sources.kfgqpc?.ayahUrlTemplate;
  if (ayah && tpl) {
    const pad = (n: string) => n.padStart(3, '0');
    return { url: tpl.replace('{sss}', pad(ayah[1])).replace('{aaa}', pad(ayah[2])).replace('{s}', ayah[1]).replace('{a}', ayah[2]) };
  }
  return null;
}

// One shared player, so starting a clip stops the previous one.
let player: HTMLAudioElement | null = null;
let current: string | null = null;
let stopAt: number | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
// Told when a clip plays through to its natural end (not when it is paused or replaced),
// so the reader can move on to the next verse.
const endListeners = new Set<(id: string) => void>();

export function onClipEnd(l: (id: string) => void): () => void {
  endListeners.add(l);
  return () => void endListeners.delete(l);
}

/** Id of the clip playing right now, outside React. */
export const playingNow = () => current;

/** Stops whatever is playing. */
export function stop() {
  if (player && !player.paused) player.pause();
  if (current !== null) {
    current = null;
    stopAt = null;
    emit();
  }
}

// Warms the browser cache for the next verse so continuous playback has no long gap.
let warm: HTMLAudioElement | null = null;
export function preload(clip: Playable | null) {
  if (!clip || typeof Audio === 'undefined') return;
  warm ??= new Audio();
  warm.preload = 'auto';
  if (warm.src !== new URL(clip.url, location.href).href) warm.src = clip.url;
}

function checkStop() {
  if (player && stopAt !== null && player.currentTime >= stopAt) {
    player.pause();
    current = null;
    stopAt = null;
    emit();
  }
}

function watchStop() {
  checkStop();
  if (stopAt !== null && player && !player.paused) requestAnimationFrame(watchStop);
}

/** The single shared <audio> element, created on first use. */
export function getPlayer(): HTMLAudioElement {
  if (!player) {
    player = new Audio();
    player.preload = 'auto';
    // timeupdate only fires about four times a second, so a word clip is also watched every frame.
    player.addEventListener('timeupdate', checkStop);
    player.addEventListener('ended', () => {
      const ended = current;
      current = null;
      emit();
      if (ended) endListeners.forEach((l) => l(ended));
    });
    player.addEventListener('error', () => {
      current = null;
      emit();
    });
    // Pausing from outside the app (lock screen, headphones, another app taking audio).
    player.addEventListener('pause', () => {
      // Checked when the event runs: switching files also fires 'pause', but by then play() has
      // started the new file and the player is no longer paused.
      if (current !== null && player!.paused && !player!.ended) {
        current = null;
        emit();
      }
    });
  }
  return player;
}

const sameSrc = (p: HTMLAudioElement, url: string) => p.src === new URL(url, location.href).href;

/**
 * Loads a clip into the player without playing it, so the next press of Play (in the app or on
 * the lock screen) starts there.
 */
export function cue(clip: Playable) {
  const p = getPlayer();
  if (!p.paused) p.pause();
  if (!sameSrc(p, clip.url)) p.src = clip.url;
  try {
    p.currentTime = clip.start ?? 0;
  } catch {
    /* not loaded yet */
  }
  stopAt = null;
  if (current !== null) {
    current = null;
    emit();
  }
}

/**
 * Plays a clip. Playing the clip that is already playing pauses it. With `resume`, a clip that
 * is already loaded carries on from where it was paused instead of starting over.
 */
export function play(id: string, clip: Playable, opts: { resume?: boolean } = {}) {
  const player = getPlayer();
  if (current === id && !player.paused) {
    player.pause();
    current = null;
    emit();
    return;
  }
  const resuming = !!opts.resume && sameSrc(player, clip.url) && player.currentTime > 0 && !player.ended;
  if (!sameSrc(player, clip.url)) player.src = clip.url;
  const start = resuming ? player.currentTime : (clip.start ?? 0);
  // Some browsers ignore a seek before the file's length is known, so seek again once it is.
  if (player.readyState < 1 && start > 0) {
    const p = player;
    p.addEventListener('loadedmetadata', () => (p.currentTime = start), { once: true });
  }
  if (!resuming) player.currentTime = start;
  stopAt = clip.end ?? null;
  current = id;
  emit();
  player
    .play()
    .then(() => {
      if (stopAt !== null) requestAnimationFrame(watchStop);
    })
    .catch(() => {
      current = null;
      emit();
    });
}

export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The manifest, once loaded (null until then). */
export function useManifest(): AudioManifest | null {
  const [m, setM] = useState<AudioManifest | null>(manifest);
  useEffect(() => {
    if (!m) loadManifest().then(setM);
  }, [m]);
  return m;
}

/** Id of the clip playing right now, or null. */
export const usePlayingId = () => useSyncExternalStore(subscribe, () => current, () => null);

export function useAudio(id: string | undefined): { url: Playable | null; playing: boolean; toggle: () => void } {
  const [m, setM] = useState<AudioManifest | null>(manifest);
  useEffect(() => {
    if (!m) loadManifest().then(setM);
  }, [m]);
  const playingId = useSyncExternalStore(subscribe, () => current, () => null);
  const url = id ? resolveClip(m, id) : null;
  return { url, playing: !!id && playingId === id, toggle: () => id && url && play(id, url) };
}
