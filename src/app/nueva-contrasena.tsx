import { useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedStatusBar as StatusBar } from '@/components/themed-status-bar';
import { SymbolView } from 'expo-symbols';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import { cambiarContrasena } from '@/services/backend';

const icons = {
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
  eye: { ios: 'eye', android: 'visibility', web: 'visibility' },
  eyeOff: { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  warning: {
    ios: 'exclamationmark.circle',
    android: 'error',
    web: 'error',
  },
} as const;

type IconName = keyof typeof icons;

function Icon({
  name,
  size = 18,
  color = colors.muted,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}

export default function NuevaContrasenaScreen() {
  useAppThemeMode();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const insets = useSafeAreaInsets();
  const passwordsMatch = confirmation.length > 0 && password === confirmation;
  const validPassword = password.length >= 8 && passwordsMatch;

  const { token } = useLocalSearchParams<{ token?: string }>();
  const submit = async () => {
    if (validPassword) {
      if (typeof token !== 'string') {
        Alert.alert('Token requerido', 'Vuelve a generar el token de recuperación.');
        return;
      }
      try {
        await cambiarContrasena(token, password, confirmation);
        router.replace('/contrasena-actualizada');
      } catch (error) {
        Alert.alert('No se pudo cambiar la contraseña', error instanceof Error ? error.message : 'Intenta nuevamente.');
      }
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

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: Math.max(insets.top + 10, 22), paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.contentInner}>
            <View style={styles.header}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Volver a generación de token"
                onPress={() => router.back()}
                style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
                <Icon name="back" size={18} color={colors.cyan} />
              </Pressable>
              <View>
                <Text style={styles.headerEyebrow}>ÚLTIMO PASO</Text>
                <Text style={styles.headerTitle}>Nueva contraseña</Text>
              </View>
            </View>

            <View style={styles.intro}>
              <Text style={styles.eyebrow}>PROTEGE TU CUENTA</Text>
              <Text style={styles.title}>
                Crea una contraseña{'\n'}
                <Text style={styles.titleAccent}>nueva y segura.</Text>
              </Text>
              <Text style={styles.description}>
                Debe tener al menos 8 caracteres y coincidir en ambos campos.
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Nueva contraseña</Text>
                <View style={styles.inputContainer}>
                  <Icon name="lock" size={19} />
                  <TextInput
                    accessibilityLabel="Nueva contraseña"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    onChangeText={setPassword}
                    placeholder="Mínimo 8 caracteres"
                    placeholderTextColor={colors.placeholder}
                    returnKeyType="next"
                    secureTextEntry={!showPassword}
                    selectionColor={colors.cyan}
                    style={styles.input}
                    value={password}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onPress={() => setShowPassword((visible) => !visible)}
                    style={styles.passwordToggle}>
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Confirmar contraseña</Text>
                <View style={styles.inputContainer}>
                  <Icon name="lock" size={19} />
                  <TextInput
                    accessibilityLabel="Confirmar contraseña"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    onChangeText={setConfirmation}
                    onSubmitEditing={submit}
                    placeholder="Repite la contraseña"
                    placeholderTextColor={colors.placeholder}
                    returnKeyType="done"
                    secureTextEntry={!showPassword}
                    selectionColor={colors.cyan}
                    style={styles.input}
                    value={confirmation}
                  />
                  {confirmation.length > 0 ? (
                    <Icon
                      name={passwordsMatch ? 'check' : 'warning'}
                      size={17}
                      color={passwordsMatch ? colors.green : colors.red}
                    />
                  ) : null}
                </View>
              </View>

              <View style={styles.passwordRules}>
                <View style={styles.rule}>
                  <View
                    style={[
                      styles.ruleDot,
                      password.length >= 8 && styles.ruleDotMet,
                    ]}
                  />
                  <Text
                    style={[
                      styles.ruleText,
                      password.length >= 8 && styles.ruleTextMet,
                    ]}>
                    {password.length >= 8 ? 'Longitud correcta' : 'Mínimo 8 caracteres'}
                  </Text>
                </View>
                <View style={styles.rule}>
                  <View
                    style={[
                      styles.ruleDot,
                      passwordsMatch && styles.ruleDotMet,
                    ]}
                  />
                  <Text
                    style={[
                      styles.ruleText,
                      passwordsMatch && styles.ruleTextMet,
                    ]}>
                    Las contraseñas coinciden
                  </Text>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !validPassword }}
                disabled={!validPassword}
                onPress={submit}
                style={({ pressed }) => [
                  styles.submitButton,
                  !validPassword && styles.submitDisabled,
                  pressed && validPassword && styles.pressed,
                ]}>
                <LinearGradient
                  colors={['#087ed2', '#0ebce7', '#6d3bd3']}
                  end={{ x: 1, y: 0.5 }}
                  start={{ x: 0, y: 0.5 }}
                  style={styles.submitGradient}>
                  <Text style={styles.submitText}>Cambiar contraseña</Text>
                  <SymbolView
                    name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    size={18}
                    tintColor="#ffffff"
                  />
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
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
    gap: 29,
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
  intro: {
    gap: 10,
    marginTop: 30,
  },
  eyebrow: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.text,
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  titleAccent: {
    color: colors.cyan,
  },
  description: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  form: {
    gap: 17,
    padding: 17,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    color: '#b7c9da',
    fontSize: 11,
    fontWeight: '600',
  },
  inputContainer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(5, 20, 35, 0.58)',
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 12,
    paddingVertical: 11,
  },
  passwordToggle: {
    padding: 4,
  },
  passwordRules: {
    gap: 9,
    paddingHorizontal: 2,
  },
  rule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  ruleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.muted,
  },
  ruleDotMet: {
    backgroundColor: colors.green,
  },
  ruleText: {
    color: colors.muted,
    fontSize: 10,
  },
  ruleTextMet: {
    color: colors.green,
  },
  submitButton: {
    overflow: 'hidden',
    minHeight: 50,
    borderRadius: 15,
  },
  submitDisabled: {
    opacity: 0.48,
  },
  submitGradient: {
    flex: 1,
    minHeight: 50,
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
