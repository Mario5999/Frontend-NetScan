import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedStatusBar as StatusBar } from '@/components/themed-status-bar';
import { useFonts } from 'expo-font';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextStyle,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { Alert } from 'react-native';
import { login } from '@/services/backend';
import { setAuthToken } from '@/services/auth-session';
import { updateProfile } from '@/hooks/use-profile';

const gridSize = 24;

export default function InicioSesionScreen() {
  useAppThemeMode();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField] = useState<'email' | 'password' | null>(null);
  const { height, width } = useWindowDimensions();
  const [initialHeight] = useState(height);
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });
  const gridColumns = useMemo(
    () => Array.from({ length: Math.ceil(width / gridSize) + 1 }, (_, index) => index),
    [width],
  );
  const gridRows = useMemo(
    () => Array.from({ length: Math.ceil(height / gridSize) + 1 }, (_, index) => index),
    [height],
  );

  if (fontError) throw fontError;
  if (!fontsLoaded) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
      </View>
    );
  }

  const handleLogin = async () => {
    try {
      const result = await login(email.trim(), password);
      if (result.authenticated !== true || !result.token || !result.profile) {
        Alert.alert(
          'No se pudo iniciar sesión',
          'El backend no confirmó la autenticación. Verifica las credenciales e inténtalo de nuevo.',
        );
        return;
      }

      await setAuthToken(result.token);
      updateProfile(result.profile);
      router.replace('/inicio');
    } catch (error) {
      Alert.alert('No se pudo iniciar sesión', error instanceof Error ? error.message : 'Verifica la conexión.');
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
        <LinearGradient
          colors={['rgba(0, 126, 210, 0.16)', 'rgba(0, 126, 210, 0.04)', 'transparent']}
          style={styles.blueGlow}
        />
        <LinearGradient
          colors={['rgba(109, 59, 211, 0.13)', 'rgba(109, 59, 211, 0.035)', 'transparent']}
          style={styles.purpleGlow}
        />
        <View style={[styles.orbit, styles.orbitOuter]} />
        <View style={[styles.orbit, styles.orbitMiddle]} />
        <View style={[styles.orbit, styles.orbitInner]} />
        {gridColumns.map((index) => (
          <View
            key={`column-${index}`}
            style={[styles.gridLineVertical, { left: index * gridSize }]}
          />
        ))}
        {gridRows.map((index) => (
          <View
            key={`row-${index}`}
            style={[styles.gridLineHorizontal, { top: index * gridSize }]}
          />
        ))}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        enabled={Platform.OS === 'ios'}
        style={styles.keyboardView}>
        <View
          style={[
            styles.content,
            {
              paddingTop: Math.max(24, Math.min(150, (initialHeight - 500) / 2)),
              paddingBottom: Math.max(insets.bottom, 24),
            },
          ]}>
          <View style={styles.contentInner}>
            <View style={styles.brand}>
              <View style={styles.logo}>
                <SymbolView
                  name={{
                    ios: 'checkmark.shield',
                    android: 'verified_user',
                    web: 'verified_user',
                  }}
                  tintColor={colors.cyan}
                  size={30}
                />
                <View style={styles.wifiBadge}>
                  <SymbolView
                    name={{ ios: 'wifi', android: 'wifi', web: 'wifi' }}
                    tintColor={colors.cyan}
                    size={12}
                  />
                </View>
              </View>
              <View style={styles.brandCopy}>
                <TextLabel style={styles.brandKicker} color={colors.cyan}>
                  SEGURIDAD INTELIGENTE
                </TextLabel>
                <TextLabel style={styles.brandName} color="#edf7ff">
                  NetScan
                </TextLabel>
                <TextLabel style={styles.brandTagline} color={colors.cyan}>
                  OPTIMIZER
                </TextLabel>
              </View>
            </View>

            <View style={styles.intro}>
              <View style={styles.eyebrow}>
                <View style={styles.eyebrowLine} />
                <TextLabel style={styles.eyebrowText} color={colors.cyan}>
                  BIENVENIDO DE NUEVO
                </TextLabel>
              </View>
              <TextLabel style={styles.title} color="#edf7ff">
                Protege tu red.{'\n'}
                <TextLabel style={styles.titleAccent} color={colors.cyanBright}>
                  Optimiza tu conexión.
                </TextLabel>
              </TextLabel>
              <TextLabel style={styles.description} color={colors.muted}>
                Accede a tu centro de control y mantén cada dispositivo bajo vigilancia.
              </TextLabel>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <TextLabel style={styles.fieldLabel} color={colors.label}>
                  Correo electrónico
                </TextLabel>
                <View
                  style={[
                    styles.inputContainer,
                    focusedField === 'email' && styles.inputFocused,
                  ]}>
                  <SymbolView
                    name={{ ios: 'envelope', android: 'mail', web: 'mail' }}
                    tintColor={focusedField === 'email' ? colors.cyanBright : colors.inputIcon}
                    size={17}
                  />
                  <TextInput
                    accessibilityLabel="Correo electrónico"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    editable
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    placeholder="nombre@correo.com"
                    placeholderTextColor={colors.placeholder}
                    returnKeyType="next"
                    selectionColor={colors.cyan}
                    showSoftInputOnFocus
                    style={styles.input}
                    value={email}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <TextLabel style={styles.fieldLabel} color={colors.label}>
                  Contraseña
                </TextLabel>
                <View
                  style={[
                    styles.inputContainer,
                    focusedField === 'password' && styles.inputFocused,
                  ]}>
                  <SymbolView
                    name={{ ios: 'lock', android: 'lock', web: 'lock' }}
                    tintColor={focusedField === 'password' ? colors.cyanBright : colors.inputIcon}
                    size={17}
                  />
                  <TextInput
                    accessibilityLabel="Contraseña"
                    autoCapitalize="none"
                    autoComplete="current-password"
                    editable
                    onChangeText={setPassword}
                    onSubmitEditing={handleLogin}
                    placeholder="Ingresa tu contraseña"
                    placeholderTextColor={colors.placeholder}
                    returnKeyType="go"
                    secureTextEntry={!showPassword}
                    selectionColor={colors.cyan}
                    showSoftInputOnFocus
                    style={styles.input}
                    value={password}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onPress={() => setShowPassword((visible) => !visible)}
                    style={styles.passwordToggle}>
                    <SymbolView
                      name={{
                        ios: showPassword ? 'eye.slash' : 'eye',
                        android: showPassword ? 'visibility_off' : 'visibility',
                        web: showPassword ? 'visibility_off' : 'visibility',
                      }}
                      tintColor="#7189a0"
                      size={17}
                    />
                  </Pressable>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/recuperar-contrasena')}
                style={styles.forgotButton}>
                <TextLabel style={styles.linkText} color={colors.cyan}>
                  ¿Olvidaste tu contraseña?
                </TextLabel>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={handleLogin}
                style={({ pressed }) => [styles.submitButton, pressed && styles.buttonPressed]}>
                <LinearGradient
                  colors={['#087ed2', '#0ebce7', '#6d3bd3']}
                  end={{ x: 1, y: 0.5 }}
                  start={{ x: 0, y: 0.5 }}
                  style={styles.submitGradient}>
                  <TextLabel style={styles.submitText} color="#ffffff">
                    Iniciar sesión
                  </TextLabel>
                  <SymbolView
                    name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    tintColor="#ffffff"
                    size={18}
                  />
                </LinearGradient>
              </Pressable>
            </View>

            <View style={styles.trust}>
              <SymbolView
                name={{
                  ios: 'checkmark.shield',
                  android: 'verified_user',
                  web: 'verified_user',
                }}
                tintColor="#668097"
                size={13}
              />
              <TextLabel style={styles.trustText} color="#668097">
                Cifrado de extremo a extremo
              </TextLabel>
              <View style={styles.trustDivider} />
              <TextLabel style={styles.trustText} color="#668097">
                Tus datos están protegidos
              </TextLabel>
            </View>

            <View style={styles.registerPrompt}>
              <TextLabel style={styles.registerText} color={colors.muted}>
                ¿Aún no tienes una cuenta?{' '}
              </TextLabel>
              <Pressable accessibilityRole="button" onPress={() => router.push('/registro')}>
                <TextLabel style={styles.registerLink} color={colors.cyan}>
                  Regístrate
                </TextLabel>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function TextLabel({
  children,
  color,
  style,
}: {
  children: ReactNode;
  color: string;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text style={[{ color, fontFamily: 'Inter_400Regular' }, style]}>{children}</Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  contentInner: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
  },
  blueGlow: {
    position: 'absolute',
    width: 390,
    height: 390,
    top: -190,
    left: -180,
    borderRadius: 195,
  },
  purpleGlow: {
    position: 'absolute',
    width: 410,
    height: 410,
    right: -210,
    bottom: -240,
    borderRadius: 205,
  },
  orbit: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(46, 171, 224, 0.13)',
    borderRadius: 999,
  },
  orbitOuter: {
    width: 400,
    height: 400,
    top: 110,
    right: -286,
  },
  orbitMiddle: {
    width: 340,
    height: 340,
    top: 140,
    right: -256,
    borderColor: 'rgba(46, 171, 224, 0.1)',
  },
  orbitInner: {
    width: 280,
    height: 280,
    top: 170,
    right: -226,
    borderColor: 'rgba(46, 171, 224, 0.075)',
  },
  gridLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(48, 169, 225, 0.035)',
  },
  gridLineHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(48, 169, 225, 0.035)',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 49,
    height: 49,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(13, 43, 69, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(44, 170, 226, 0.34)',
    shadowColor: '#0caeea',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 3,
  },
  wifiBadge: {
    position: 'absolute',
    right: -5,
    bottom: -3,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#09213a',
    borderWidth: 1,
    borderColor: 'rgba(44, 170, 226, 0.32)',
  },
  brandCopy: {
    gap: 1,
  },
  brandKicker: {
    fontFamily: 'Inter_700Bold',
    fontSize: 7,
    lineHeight: 10,
    letterSpacing: 1.25,
  },
  brandName: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 20,
    lineHeight: 23,
    letterSpacing: -0.5,
  },
  brandTagline: {
    fontFamily: 'Inter_700Bold',
    fontSize: 7,
    lineHeight: 9,
    letterSpacing: 1.4,
  },
  intro: {
    marginTop: 46,
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  eyebrowLine: {
    width: 18,
    height: 1,
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 2,
  },
  eyebrowText: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 1.4,
  },
  title: {
    marginTop: 10,
    fontFamily: 'Inter_500Medium',
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -1,
  },
  titleAccent: {
    fontFamily: 'Inter_500Medium',
    textShadowColor: 'rgba(52, 192, 244, 0.18)',
    textShadowRadius: 16,
  },
  description: {
    maxWidth: 315,
    marginTop: 11,
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    lineHeight: 16,
  },
  form: {
    marginTop: 27,
    gap: 14,
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    lineHeight: 13,
  },
  inputContainer: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputFocused: {
    borderColor: 'rgba(57, 195, 247, 0.62)',
    shadowColor: '#1ca1dc',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 2,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 47,
    paddingVertical: 0,
    color: '#edf7ff',
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
  },
  passwordToggle: {
    minWidth: 27,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -5,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -5,
    paddingVertical: 2,
  },
  linkText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 8,
    lineHeight: 13,
  },
  submitButton: {
    marginTop: 3,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#0c9de5',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.23,
    shadowRadius: 18,
    elevation: 5,
  },
  submitGradient: {
    minHeight: 51,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  submitText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
  },
  buttonPressed: {
    opacity: 0.82,
  },
  trust: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 19,
  },
  trustText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 7,
    lineHeight: 12,
  },
  trustDivider: {
    width: 1,
    height: 10,
    marginHorizontal: 4,
    backgroundColor: 'rgba(102, 128, 151, 0.36)',
  },
  registerPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 22,
  },
  registerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 9,
    lineHeight: 18,
  },
  registerLink: {
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    lineHeight: 18,
  },
}));
