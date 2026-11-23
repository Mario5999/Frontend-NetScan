import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedStatusBar as StatusBar } from '@/components/themed-status-bar';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';

export default function ContrasenaActualizadaScreen() {
  useAppThemeMode();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar style="light" />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <LinearGradient
          colors={[colors.gradientStart, colors.background, colors.gradientEnd]}
          locations={[0, 0.48, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.glow} />
      </View>

      <View style={styles.content}>
        <View style={styles.successVisual}>
          <View style={[styles.successRing, styles.outerRing]} />
          <View style={[styles.successRing, styles.innerRing]} />
          <View style={styles.successIcon}>
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={38}
              tintColor={colors.green}
            />
          </View>
        </View>

        <View style={styles.copy}>
          <Text style={styles.eyebrow}>CUENTA PROTEGIDA</Text>
          <Text style={styles.title}>Contraseña{'\n'}actualizada</Text>
          <Text style={styles.description}>
            Tu contraseña se cambió correctamente. Ya puedes iniciar sesión con tus nuevos datos.
          </Text>
        </View>

        <View style={styles.notice}>
          <SymbolView
            name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
            size={18}
            tintColor={colors.green}
          />
          <Text style={styles.noticeText}>
            Por seguridad, utiliza tu nueva contraseña la próxima vez que accedas.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/inicio-sesion')}
          style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}>
          <LinearGradient
            colors={['#087ed2', '#0ebce7', '#6d3bd3']}
            end={{ x: 1, y: 0.5 }}
            start={{ x: 0, y: 0.5 }}
            style={styles.submitGradient}>
            <Text style={styles.submitText}>Ir a iniciar sesión</Text>
            <SymbolView
              name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
              size={18}
              tintColor="#ffffff"
            />
          </LinearGradient>
        </Pressable>
      </View>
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
    flex: 1,
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 30,
  },
  successVisual: {
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successRing: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
  },
  outerRing: {
    width: 180,
    height: 180,
    borderColor: 'rgba(87, 223, 161, 0.13)',
  },
  innerRing: {
    width: 136,
    height: 136,
    borderColor: 'rgba(87, 223, 161, 0.22)',
  },
  successIcon: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(87, 223, 161, 0.35)',
    backgroundColor: 'rgba(87, 223, 161, 0.12)',
  },
  copy: {
    alignItems: 'center',
    gap: 11,
  },
  eyebrow: {
    color: colors.green,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '800',
    letterSpacing: -0.7,
    textAlign: 'center',
  },
  description: {
    maxWidth: 350,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(87, 223, 161, 0.18)',
    backgroundColor: 'rgba(87, 223, 161, 0.055)',
  },
  noticeText: {
    flex: 1,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 16,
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
