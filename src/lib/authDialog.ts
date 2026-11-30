import { useSyncExternalStore } from 'react';

/** Which form the sign-in dialog shows first. */
export type AuthMode = 'signin' | 'signup' | 'reset' | 'link' | 'update';

let open: AuthMode | null = null;
const listeners = new Set<() => void>();
const set = (m: AuthMode | null) => {
  open = m;
  listeners.forEach((l) => l());
};

/** The sign-in dialog, opened from the avatar or the Progress page. One for the whole app. */
export const authDialog = {
  open: (mode: AuthMode = 'signin') => set(mode),
  close: () => set(null),
};

export const useAuthDialog = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => open,
    () => null,
  );
