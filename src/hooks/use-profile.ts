import { useSyncExternalStore } from 'react';

type Profile = {
  name: string;
  email: string;
  photoUri: string | null;
};

let profile: Profile = {
  name: 'Alex Morgan',
  email: 'alex.morgan@email.com',
  photoUri: null,
};

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return profile;
}

export function useProfile() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function updateProfile(changes: Pick<Profile, 'name' | 'photoUri'>) {
  profile = { ...profile, ...changes };
  listeners.forEach((listener) => listener());
}
