import { StatusBar, type StatusBarProps } from 'expo-status-bar';

import { useAppThemeMode } from '@/hooks/use-app-theme';

export function ThemedStatusBar(props: StatusBarProps) {
  const mode = useAppThemeMode();

  return <StatusBar {...props} style={mode === 'dark' ? 'light' : 'dark'} />;
}
