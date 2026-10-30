import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

type ScreenPlaceholderProps = {
  title: string;
  canGoBack?: boolean;
};

export function ScreenPlaceholder({ title, canGoBack = false }: ScreenPlaceholderProps) {
  return (
    <ThemedView style={styles.container}>
      {canGoBack && (
        <Pressable accessibilityRole="button" onPress={() => router.back()}>
          <ThemedText type="link">Volver</ThemedText>
        </Pressable>
      )}
      <ThemedText type="title">{title}</ThemedText>
      <ThemedText themeColor="textSecondary">
        Esta vista nativa está lista para implementar.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.four,
    justifyContent: 'center',
    gap: Spacing.three,
  },
});
