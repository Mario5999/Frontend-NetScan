import { useSyncExternalStore } from 'react';
import type { AccountProfile } from '@/services/backend';

const emptyProfile: AccountProfile = {
  name: '',
  firstName: '',
  lastName: '',
  email: '',
  photoUri: null,
};

let profile = emptyProfile;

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

export function updateProfile(nextProfile: AccountProfile) {
  profile = nextProfile;
  listeners.forEach((listener) => listener());
}

export function clearProfile() {
  profile = emptyProfile;
  listeners.forEach((listener) => listener());
}
