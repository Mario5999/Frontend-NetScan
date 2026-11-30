import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedStatusBar as StatusBar } from '@/components/themed-status-bar';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import { generarTokenRecuperacion } from '@/services/backend';

function InfoRow({
  icon,
  title,
  description,
}: {
  icon: 'shield' | 'history';
  title: string;
  description: string;
}) {
  const iconName =
    icon === 'shield'
      ? ({ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' } as const)
      : ({ ios: 'clock', android: 'history', web: 'history' } as const);

  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <SymbolView name={iconName} size={18} tintColor={colors.cyan} />
      </View>
      <View style={styles.infoCopy}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoDescription}>{description}</Text>
      </View>
    </View>
  );
}

export default function GenerarTokenScreen() {
  useAppThemeMode();
  const insets = useSafeAreaInsets();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const generateToken = async () => {
    if (typeof email !== 'string') {
      Alert.alert('Correo requerido', 'Solicita primero la recuperación desde el formulario.');
      return;
    }
    try {
      const response = await generarTokenRecuperacion(email);
      router.push({ pathname: '/nueva-contrasena', params: { token: response.token } });
    } catch (error) {
      Alert.alert('No se pudo generar el token', error instanceof Error ? error.message : 'Intenta nuevamente.');
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <LinearGradient
          colors={[colors.gradientStart, colors.background, colors.gradientEnd]}
          locations={[0, 0.48, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.glow} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top + 10, 22), paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.contentInner}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver a recuperación de cuenta"
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
                size={18}
                tintColor={colors.cyan}
              />
            </Pressable>
            <View>
              <Text style={styles.headerEyebrow}>RECUPERACIÓN DE CUENTA</Text>
              <Text style={styles.headerTitle}>Generación de token</Text>
            </View>
          </View>

          <View style={styles.tokenVisual}>
            <View style={[styles.tokenRing, styles.tokenRingOuter]} />
            <View style={[styles.tokenRing, styles.tokenRingMiddle]} />
            <View style={[styles.tokenRing, styles.tokenRingInner]} />
            <View style={styles.tokenCore}>
              <SymbolView
                name={{ ios: 'lock', android: 'lock', web: 'lock' }}
                size={30}
                tintColor={colors.cyan}
              />
            </View>
            <View style={[styles.tokenNode, styles.nodeOne]} />
            <View style={[styles.tokenNode, styles.nodeTwo]} />
            <View style={[styles.tokenNode, styles.nodeThree]} />
          </View>

          <View style={styles.intro}>
            <Text style={styles.eyebrow}>ACCESO TEMPORAL</Text>
            <Text style={styles.title}>
              Genera un token{'\n'}
              <Text style={styles.titleAccent}>seguro y único.</Text>
            </Text>
            <Text style={styles.description}>
              Crearemos una clave temporal para autorizar el cambio de tu contraseña.
            </Text>
          </View>

          <View style={styles.infoCard}>
            <InfoRow
              description="Cifrado y válido para un solo uso"
              icon="shield"
              title="Token protegido"
            />
            <View style={styles.divider} />
            <InfoRow
              description="Caducará automáticamente en 10 minutos"
              icon="history"
              title="Duración limitada"
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Generar token y continuar a nueva contraseña"
            onPress={generateToken}
            style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}>
            <LinearGradient
              colors={['#087ed2', '#0ebce7', '#6d3bd3']}
              end={{ x: 1, y: 0.5 }}
              start={{ x: 0, y: 0.5 }}
              style={styles.submitGradient}>
              <SymbolView
                name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                size={18}
                tintColor="#ffffff"
              />
              <Text style={styles.submitText}>Generar token</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  glow: {
    position: 'absolute',
    top: -165,
    right: -190,
    width: 390,
    height: 390,
    borderRadius: 195,
    backgroundColor: 'rgba(0, 126, 210, 0.12)',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  contentInner: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    gap: 23,
  },
  header: {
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
  headerEyebrow: {
    color: colors.cyan,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
  tokenVisual: {
    height: 205,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenRing: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
  },
  tokenRingOuter: {
    width: 190,
    height: 190,
    borderColor: 'rgba(84, 210, 255, 0.12)',
  },
  tokenRingMiddle: {
    width: 148,
    height: 148,
    borderColor: 'rgba(84, 210, 255, 0.18)',
  },
  tokenRingInner: {
    width: 108,
    height: 108,
    borderColor: 'rgba(84, 210, 255, 0.25)',
  },
  tokenCore: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.3)',
    backgroundColor: 'rgba(13, 43, 69, 0.95)',
  },
  tokenNode: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOpacity: 0.55,
    shadowRadius: 9,
  },
  nodeOne: {
    top: 27,
    left: '50%',
  },
  nodeTwo: {
    right: '22%',
    bottom: 40,
    backgroundColor: colors.green,
  },
  nodeThree: {
    left: '20%',
    bottom: 62,
    width: 6,
    height: 6,
  },
  intro: {
    alignItems: 'center',
    gap: 9,
  },
  eyebrow: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 35,
    fontWeight: '800',
    letterSpacing: -0.7,
    textAlign: 'center',
  },
  titleAccent: {
    color: colors.cyan,
  },
  description: {
    maxWidth: 350,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
  },
  infoCard: {
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  infoRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  infoIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  infoCopy: {
    flex: 1,
  },
  infoTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  infoDescription: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  submitButton: {
    overflow: 'hidden',
    minHeight: 52,
    borderRadius: 16,
  },
  submitGradient: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
}));
