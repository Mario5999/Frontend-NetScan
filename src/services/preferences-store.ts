import * as SecureStore from 'expo-secure-store';

const preferencesKey = 'netscan.local.preferences';

export type LocalPreferences = {
  darkMode: boolean;
  notifications: boolean;
};

const defaults: LocalPreferences = { darkMode: true, notifications: true };

export async function getLocalPreferences(): Promise<LocalPreferences> {
  const stored = await SecureStore.getItemAsync(preferencesKey);
  if (!stored) return defaults;
  try {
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
  await SecureStore.setItemAsync(preferencesKey, JSON.stringify(value));
}
