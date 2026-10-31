import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const colors = {
  background: '#071628',
  panel: '#0d2238',
  border: 'rgba(99, 155, 194, 0.2)',
  cyan: '#54d2ff',
  text: '#edf7ff',
  muted: '#8da5bd',
  green: '#57dfa1',
};

const terms = [
  {
    number: '01',
    title: 'Aceptación del servicio',
    body: 'Al crear una cuenta aceptas estos términos y confirmas que la información proporcionada es correcta. Si no estás de acuerdo, no debes utilizar la aplicación.',
  },
  {
    number: '02',
    title: 'Uso responsable',
    body: 'NetScan Optimizer debe utilizarse únicamente para analizar redes propias o aquellas para las que tengas autorización expresa. No está permitido emplearla con fines ilícitos.',
  },
  {
    number: '03',
    title: 'Privacidad y datos',
    body: 'Los análisis de red se procesan de forma privada. Aplicamos medidas técnicas para proteger tu información personal y no vendemos tus datos a terceros.',
  },
  {
    number: '04',
    title: 'Disponibilidad',
    body: 'Trabajamos para mantener el servicio disponible y preciso, aunque pueden existir interrupciones por mantenimiento o circunstancias fuera de nuestro control.',
  },
] as const;

export default function TerminosCondicionesScreen() {
  const goBack = () => router.back();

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
            onPress={goBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <SymbolView
              name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
              size={18}
              tintColor={colors.cyan}
            />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>INFORMACIÓN LEGAL</Text>
            <Text style={styles.title}>Términos y condiciones</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <SymbolView
              name={{
                ios: 'checkmark.shield',
                android: 'verified_user',
                web: 'verified_user',
              }}
              size={27}
              tintColor={colors.green}
            />
          </View>
          <Text style={styles.heroEyebrow}>ÚLTIMA ACTUALIZACIÓN</Text>
          <Text style={styles.heroDate}>24 de junio de 2025</Text>
          <Text style={styles.heroDescription}>
            Lee esta información antes de utilizar NetScan Optimizer.
          </Text>
        </View>

        <View style={styles.termsList}>
          {terms.map((term) => (
            <View key={term.number} style={styles.termCard}>
              <View style={styles.termNumber}>
                <Text style={styles.termNumberText}>{term.number}</Text>
              </View>
              <View style={styles.termCopy}>
                <Text style={styles.termTitle}>{term.title}</Text>
                <Text style={styles.termBody}>{term.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
    gap: 20,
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
  hero: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  heroIcon: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(87, 223, 161, 0.19)',
    marginBottom: 16,
  },
  heroEyebrow: {
    color: colors.cyan,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  heroDate: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
    marginTop: 7,
  },
  heroDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 8,
  },
  termsList: {
    gap: 10,
  },
  termCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 13,
    padding: 16,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  termNumber: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  termNumberText: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '700',
  },
  termCopy: {
    flex: 1,
  },
  termTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  termBody: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 7,
  },
  returnButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  returnText: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});
