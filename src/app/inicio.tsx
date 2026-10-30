import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function InicioScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Inicio</ThemedText>
      <ThemedText themeColor="textSecondary">
        Esta pantalla queda lista para implementar el panel principal.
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
