import { useSyncExternalStore } from 'react';
import * as SecureStore from 'expo-secure-store';

const sessionKey = 'netscan.auth.token';

type AuthSessionSnapshot = {
  ready: boolean;
  authenticated: boolean;
  endingSession: boolean;
};

let token: string | null = null;
let endingSession = false;
let snapshot: AuthSessionSnapshot = { ready: false, authenticated: false, endingSession };
let initialization: Promise<string | null> | null = null;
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
  if (snapshot.ready) return token;
  if (!initialization) {
    initialization = (async () => {
      try {
        const storedToken = await SecureStore.getItemAsync(sessionKey);
        publish(storedToken);
        return storedToken;
      } catch (error) {
        publish(null);
        throw error;
      } finally {
        initialization = null;
      }
    })();
  }
  return initialization;
}

export async function getAuthToken() {
  return initializeAuthSession();
}

export async function setAuthToken(nextToken: string) {
  await SecureStore.setItemAsync(sessionKey, nextToken);
  publish(nextToken);
}

export async function clearAuthToken() {
  await SecureStore.deleteItemAsync(sessionKey);
  publish(null);
}
