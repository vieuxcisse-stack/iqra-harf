/** localStorage that never throws (private mode, blocked storage, SSR). */
const PREFIX = 'iqraharf.';

type Listener = (key: string) => void;
const listeners = new Set<Listener>();
const changed = (key: string) => listeners.forEach((l) => l(key));

export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(PREFIX + key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(PREFIX + key, value);
    } catch {
      /* storage unavailable: keep working in memory */
    }
    changed(key);
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
    changed(key);
  },
  /**
   * Called with the key (without prefix) after every write made through this module in this tab.
   * The cloud sync uses it to notice local changes without each store having to know about it.
   */
  subscribe(l: Listener): () => void {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};
