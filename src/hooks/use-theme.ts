/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { themeColors, useAppThemeMode } from '@/hooks/use-app-theme';

export function useTheme() {
  const mode = useAppThemeMode();

  return {
    text: themeColors.text,
    background: themeColors.background,
    backgroundElement: themeColors.panel,
    backgroundSelected: themeColors.border,
    textSecondary: themeColors.muted,
    mode,
  };
}
