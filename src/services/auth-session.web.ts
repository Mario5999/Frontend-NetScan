import { useSyncExternalStore } from 'react';

type AuthSessionSnapshot = {
  ready: boolean;
  authenticated: boolean;
  endingSession: boolean;
};

let token: string | null = null;
let endingSession = false;
let snapshot: AuthSessionSnapshot = { ready: false, authenticated: false, endingSession };
const listeners = new Set<() => void>();

function publish(nextToken: string | null) {
  token = nextToken;
  if (nextToken) endingSession = false;
  snapshot = { ready: true, authenticated: Boolean(nextToken), endingSession };
  listeners.forEach((listener) => listener());
}

export function setAuthSessionEnding(ending: boolean) {
  endingSession = ending;
  snapshot = { ...snapshot, endingSession };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return snapshot;
}

export function useAuthSession() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export async function initializeAuthSession() {
  if (!snapshot.ready) publish(null);
  return token;
}

export async function getAuthToken() {
  return initializeAuthSession();
}

export async function setAuthToken(nextToken: string) {
  publish(nextToken);
}

export async function clearAuthToken() {
  publish(null);
}
