import { useEffect, useSyncExternalStore, type PropsWithChildren } from 'react';
import { Appearance } from 'react-native';

export type AppThemeMode = 'dark' | 'light';

export type AppThemeColors = {
  background: string;
  panel: string;
  border: string;
  cyan: string;
  cyanBright: string;
  text: string;
  muted: string;
  green: string;
  red: string;
  yellow: string;
  amber: string;
  placeholder: string;
  label: string;
  inputIcon: string;
  gradientStart: string;
  gradientEnd: string;
  imageOverlay: string;
};

const palettes: Record<AppThemeMode, AppThemeColors> = {
  dark: {
    background: '#071628',
    panel: '#0d2238',
    border: 'rgba(99, 155, 194, 0.2)',
    cyan: '#54d2ff',
    cyanBright: '#4acfff',
    text: '#edf7ff',
    muted: '#8da5bd',
    green: '#57dfa1',
    red: '#ff7885',
    yellow: '#ffc86b',
    amber: '#ffc16b',
    placeholder: '#60758b',
    label: '#b7c9da',
    inputIcon: '#6387a7',
    gradientStart: '#0a1d32',
    gradientEnd: '#071628',
    imageOverlay: 'rgba(7, 22, 40, 0.58)',
  },
  light: {
    background: '#f2f7fb',
    panel: '#ffffff',
    border: 'rgba(35, 91, 124, 0.2)',
    cyan: '#087da5',
    cyanBright: '#08749b',
    text: '#102a3b',
    muted: '#596f80',
    green: '#16794f',
    red: '#c83f50',
    yellow: '#956000',
    amber: '#956000',
    placeholder: '#718596',
    label: '#3e596b',
    inputIcon: '#58778d',
    gradientStart: '#e8f4fa',
    gradientEnd: '#f2f7fb',
    imageOverlay: 'rgba(242, 247, 251, 0.78)',
  },
};

let currentMode: AppThemeMode = 'dark';
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return currentMode;
}

export function useAppThemeMode() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function setAppThemeMode(mode: AppThemeMode) {
  if (mode === currentMode) return;

  currentMode = mode;
  Appearance.setColorScheme(mode);
  listeners.forEach((listener) => listener());
}

export function AppThemeProvider({ children }: PropsWithChildren) {
  const mode = useAppThemeMode();

  useEffect(() => {
    Appearance.setColorScheme(mode);
  }, [mode]);

  return children;
}

export const themeColors = new Proxy({} as AppThemeColors, {
  get(_target, property) {
    if (typeof property !== 'string') return undefined;
    return palettes[currentMode][property as keyof AppThemeColors];
  },
});

export function createThemedStyles<T extends object>(createStyles: () => T): T {
  const cache: Partial<Record<AppThemeMode, T>> = {};

  return new Proxy({} as T, {
    get(_target, property) {
      if (typeof property !== 'string') return undefined;

      const mode = currentMode;
      if (!cache[mode]) {
        cache[mode] = createStyles();
      }

      return Reflect.get(cache[mode] as object, property);
    },
  });
}
