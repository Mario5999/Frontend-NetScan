import type { LocalPreferences } from './preferences-store';

const preferencesKey = 'netscan.local.preferences';
const defaults: LocalPreferences = { darkMode: true, notifications: true };

export async function getLocalPreferences(): Promise<LocalPreferences> {
  try {
    const stored = globalThis.localStorage?.getItem(preferencesKey);
    if (!stored) return defaults;
    const parsed = JSON.parse(stored) as Partial<LocalPreferences>;
    return {
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : defaults.darkMode,
      notifications: typeof parsed.notifications === 'boolean' ? parsed.notifications : defaults.notifications,
    };
  } catch {
    return defaults;
  }
}

export async function saveLocalPreferences(value: LocalPreferences): Promise<void> {
  globalThis.localStorage?.setItem(preferencesKey, JSON.stringify(value));
}
