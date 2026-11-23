import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';

const sections = [
  {
    title: 'Información que utiliza la aplicación',
    body: 'NetScan puede utilizar los datos que proporcionas al registrarte y la información necesaria para mostrar tus análisis de red. Comparte únicamente información de redes que tengas autorización para analizar.',
  },
  {
    title: 'Uso y protección de la información',
    body: 'La información se utiliza para ofrecer las funciones de la aplicación y se protege mediante medidas técnicas razonables. No vendemos tus datos personales a terceros.',
  },
  {
    title: 'Tus opciones',
    body: 'Puedes consultar los términos y condiciones desde esta aplicación. Las solicitudes para eliminar una cuenta todavía no están disponibles en esta versión.',
  },
] as const;

export default function AvisoPrivacidadScreen() {
  useAppThemeMode();
  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.backgroundGrid}>
        <View style={styles.gridColumns}>
          {Array.from({ length: 10 }, (_, index) => (
            <View key={`column-${index}`} style={styles.gridLineVertical} />
          ))}
        </View>
        <View style={styles.gridRows}>
          {Array.from({ length: 12 }, (_, index) => (
            <View key={`row-${index}`} style={styles.gridLineHorizontal} />
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <SymbolView
              name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
              size={18}
              tintColor={colors.cyan}
            />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>INFORMACIÓN LEGAL</Text>
            <Text style={styles.title}>Aviso de privacidad</Text>
          </View>
        </View>

        <View style={styles.introCard}>
          <View style={styles.heroIcon}>
            <SymbolView
              name={{ ios: 'hand.raised', android: 'privacy_tip', web: 'privacy_tip' }}
              size={25}
              tintColor={colors.cyan}
            />
          </View>
          <Text style={styles.introTitle}>Tu información importa</Text>
          <Text style={styles.introBody}>
            Este aviso explica de forma general cómo NetScan utiliza y protege tu información.
          </Text>
        </View>

        <View style={styles.sectionList}>
          {sections.map((section, index) => (
            <View key={section.title} style={styles.sectionCard}>
              <View style={styles.sectionNumber}>
                <Text style={styles.sectionNumberText}>
                  {String(index + 1).padStart(2, '0')}
                </Text>
              </View>
              <View style={styles.sectionCopy}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <Text style={styles.sectionBody}>{section.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundGrid: {
    ...StyleSheet.absoluteFill,
  },
  gridColumns: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
  },
  gridRows: {
    ...StyleSheet.absoluteFill,
  },
  gridLineVertical: {
    flex: 1,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: 'rgba(84, 210, 255, 0.055)',
  },
  gridLineHorizontal: {
    flex: 1,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(84, 210, 255, 0.055)',
  },
  content: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 32,
    gap: 18,
  },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginTop: 5,
  },
  introCard: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  heroIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.24)',
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
    marginBottom: 13,
  },
  introTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  introBody: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
  },
  sectionList: {
    gap: 10,
  },
  sectionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 13,
    padding: 16,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  sectionNumber: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  sectionNumberText: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '700',
  },
  sectionCopy: {
    flex: 1,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  sectionBody: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 7,
  },
  pressed: {
    opacity: 0.75,
  },
}));
