import { useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemedStatusBar as StatusBar } from '@/components/themed-status-bar';
import { SymbolView } from 'expo-symbols';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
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
import { register } from '@/services/backend';

const icons = {
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  user: { ios: 'person', android: 'person', web: 'person' },
  mail: { ios: 'envelope', android: 'mail', web: 'mail' },
  calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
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

const weekdays = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

type IconName = keyof typeof icons;

function toDateOnly(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromDateOnly(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function displayDate(value: string) {
  if (!value) return '';
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

function Icon({
  name,
  size = 18,
  color = colors.inputIcon,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}

export default function RegistroScreen() {
  useAppThemeMode();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [draftBirthDate, setDraftBirthDate] = useState(() => new Date(2000, 0, 1));
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(2000, 0, 1));
  const insets = useSafeAreaInsets();

  const passwordsMatch = confirmation.length > 0 && password === confirmation;
  const validPassword = password.length >= 8 && passwordsMatch;
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    validEmail &&
    birthDate.trim().length > 0 &&
    validPassword &&
    accepted;

  const submit = async () => {
    if (canSubmit) {
      try {
        const result = await register({
          firstName,
          lastName,
          email,
          birthDate,
          password,
          confirmation,
          termsAccepted: accepted,
        });
        if (result.created !== true) {
          Alert.alert(
            'No se pudo registrar',
            'El backend no confirmó la creación de la cuenta. No se inició sesión.',
          );
          return;
        }
        router.replace('/inicio-sesion');
      } catch (error) {
        Alert.alert('No se pudo registrar', error instanceof Error ? error.message : 'Verifica los datos.');
      }
    }
  };

  const goBack = () => router.back();
  const openDatePicker = () => {
    const initialDate = birthDate ? fromDateOnly(birthDate) : new Date();
    if (!birthDate) initialDate.setFullYear(initialDate.getFullYear() - 18);
    setDraftBirthDate(initialDate);
    setCalendarMonth(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
    setDatePickerVisible(true);
  };
  const calendarDays = Array.from(
    { length: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate() },
    (_, index) => index + 1,
  );
  const calendarStartOffset = new Date(
    calendarMonth.getFullYear(), calendarMonth.getMonth(), 1,
  ).getDay();
  const today = new Date();
  today.setHours(23, 59, 59, 999);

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
                accessibilityLabel="Volver a inicio de sesión"
                onPress={goBack}
                style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
                <Icon name="back" size={18} color={colors.cyan} />
              </Pressable>
              <View>
                <Text style={styles.headerEyebrow}>PASO 1 DE 1</Text>
                <Text style={styles.headerTitle}>Crea tu cuenta</Text>
              </View>
            </View>

            <View style={styles.intro}>
              <Text style={styles.eyebrow}>ÚNETE A NETSCAN</Text>
              <Text style={styles.title}>
                Tu red, siempre{'\n'}
                <Text style={styles.titleAccent}>bajo control.</Text>
              </Text>
              <Text style={styles.description}>
                Completa tus datos para comenzar a proteger tu entorno digital.
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.nameFields}>
                <View style={[styles.field, styles.nameField]}>
                  <Text style={styles.fieldLabel}>Nombre</Text>
                  <View style={styles.inputContainer}>
                    <Icon name="user" />
                    <TextInput
                      accessibilityLabel="Nombre"
                      autoCapitalize="words"
                      autoComplete="given-name"
                      onChangeText={setFirstName}
                      placeholder="Alex"
                      placeholderTextColor={colors.placeholder}
                      returnKeyType="next"
                      selectionColor={colors.cyan}
                      style={styles.input}
                      value={firstName}
                    />
                  </View>
                </View>
                <View style={[styles.field, styles.nameField]}>
                  <Text style={styles.fieldLabel}>Apellidos</Text>
                  <View style={styles.inputContainer}>
                    <TextInput
                      accessibilityLabel="Apellidos"
                      autoCapitalize="words"
                      autoComplete="family-name"
                      onChangeText={setLastName}
                      placeholder="Morgan"
                      placeholderTextColor={colors.placeholder}
                      returnKeyType="next"
                      selectionColor={colors.cyan}
                      style={styles.input}
                      value={lastName}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Correo electrónico</Text>
                <View style={styles.inputContainer}>
                  <Icon name="mail" size={19} />
                  <TextInput
                    accessibilityLabel="Correo electrónico"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    placeholder="nombre@correo.com"
                    placeholderTextColor={colors.placeholder}
                    returnKeyType="next"
                    selectionColor={colors.cyan}
                    style={styles.input}
                    value={email}
                  />
                </View>
                {email.length > 0 && !validEmail ? (
                  <Text style={styles.fieldError}>Ingresa un correo electrónico válido.</Text>
                ) : null}
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Fecha de nacimiento</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={birthDate ? `Fecha de nacimiento: ${displayDate(birthDate)}` : 'Seleccionar fecha de nacimiento'}
                  onPress={openDatePicker}
                  style={({ pressed }) => [styles.inputContainer, pressed && styles.pressed]}>
                  <Icon name="calendar" size={19} />
                  <Text style={[styles.input, !birthDate && styles.datePlaceholder]}>
                    {birthDate ? displayDate(birthDate) : 'Selecciona una fecha'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Contraseña</Text>
                <View style={styles.inputContainer}>
                  <Icon name="lock" size={19} />
                  <TextInput
                    accessibilityLabel="Contraseña"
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
                    placeholder="Repite tu contraseña"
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

              <View style={styles.termsRow}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel="Aceptar términos y condiciones"
                  accessibilityState={{ checked: accepted }}
                  onPress={() => setAccepted((value) => !value)}
                  style={[styles.checkbox, accepted && styles.checkboxChecked]}>
                  {accepted ? <Icon name="check" size={14} color={colors.background} /> : null}
                </Pressable>
                <Text style={styles.termsText}>
                  He leído y acepto los{' '}
                  <Text
                    accessibilityRole="link"
                    onPress={() => router.push('/terminos-condiciones')}
                    style={styles.termsLink}>
                    Términos y condiciones
                  </Text>
                  {' '}y la política de privacidad.
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !canSubmit }}
                disabled={!canSubmit}
                onPress={submit}
                style={({ pressed }) => [
                  styles.submitButton,
                  !canSubmit && styles.submitDisabled,
                  pressed && canSubmit && styles.pressed,
                ]}>
                <LinearGradient
                  colors={['#087ed2', '#0ebce7', '#6d3bd3']}
                  end={{ x: 1, y: 0.5 }}
                  start={{ x: 0, y: 0.5 }}
                  style={styles.submitGradient}>
                  <Text style={styles.submitText}>Crear cuenta</Text>
                  <SymbolView
                    name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    size={18}
                    tintColor="#ffffff"
                  />
                </LinearGradient>
              </Pressable>
            </View>

            <View style={styles.loginPrompt}>
              <Text style={styles.loginPromptText}>¿Ya tienes una cuenta? </Text>
              <Pressable accessibilityRole="button" onPress={goBack}>
                <Text style={styles.loginLink}>Inicia sesión</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal
        animationType="fade"
        onRequestClose={() => setDatePickerVisible(false)}
        transparent
        visible={datePickerVisible}>
        <View style={styles.dateModalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar calendario"
            onPress={() => setDatePickerVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.dateModalCard}>
            <Text style={styles.dateModalTitle}>Fecha de nacimiento</Text>
            <Text style={styles.dateModalDescription}>Selecciona día, mes y año.</Text>
            {Platform.OS === 'web' ? (
              <View style={styles.webCalendar}>
                <View style={styles.calendarMonthHeader}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Mes anterior"
                    onPress={() => setCalendarMonth(new Date(
                      calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1,
                    ))}
                    style={styles.calendarNavButton}>
                    <Text style={styles.calendarNavText}>‹</Text>
                  </Pressable>
                  <Text style={styles.calendarMonthTitle}>
                    {calendarMonth.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Mes siguiente"
                    onPress={() => setCalendarMonth(new Date(
                      calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1,
                    ))}
                    style={styles.calendarNavButton}>
                    <Text style={styles.calendarNavText}>›</Text>
                  </Pressable>
                </View>
                <View style={styles.calendarGrid}>
                  {weekdays.map((weekday, index) => (
                    <View key={`weekday-${index}`} style={styles.calendarDayCell}>
                      <Text style={styles.calendarWeekday}>{weekday}</Text>
                    </View>
                  ))}
                  {Array.from({ length: calendarStartOffset }, (_, index) => (
                    <View key={`empty-${index}`} style={styles.calendarDayCell} />
                  ))}
                  {calendarDays.map((day) => {
                    const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
                    const selected = toDateOnly(date) === toDateOnly(draftBirthDate);
                    const disabled = date > today;
                    return (
                      <Pressable
                        key={day}
                        accessibilityRole="button"
                        accessibilityLabel={`${day} ${calendarMonth.toLocaleDateString('es-MX', { month: 'long' })}`}
                        accessibilityState={{ selected, disabled }}
                        disabled={disabled}
                        onPress={() => setDraftBirthDate(date)}
                        style={[styles.calendarDayCell, selected && styles.calendarDaySelected, disabled && styles.calendarDayDisabled]}>
                        <Text style={[styles.calendarDayText, selected && styles.calendarDaySelectedText, disabled && styles.calendarDayDisabledText]}>
                          {day}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : (
              <DateTimePicker
                accentColor={colors.cyan}
                display={Platform.OS === 'ios' ? 'inline' : 'calendar'}
                locale="es_MX"
                maximumDate={new Date()}
                mode="date"
                onValueChange={(_event, selectedDate) => setDraftBirthDate(selectedDate)}
                presentation="inline"
                themeVariant="dark"
                value={draftBirthDate}
              />
            )}
            <View style={styles.dateModalActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDatePickerVisible(false)}
                style={({ pressed }) => [styles.dateCancelButton, pressed && styles.pressed]}>
                <Text style={styles.dateCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setBirthDate(toDateOnly(draftBirthDate));
                  setDatePickerVisible(false);
                }}
                style={({ pressed }) => [styles.dateConfirmButton, pressed && styles.pressed]}>
                <Text style={styles.dateConfirmText}>Usar fecha</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    color: '#edf7ff',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  intro: {
    gap: 9,
  },
  eyebrow: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: '#edf7ff',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  titleAccent: {
    color: colors.cyanBright,
  },
  description: {
    maxWidth: 360,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  form: {
    gap: 14,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  nameFields: {
    flexDirection: 'row',
    gap: 11,
  },
  nameField: {
    flex: 1,
    minWidth: 0,
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    color: colors.label,
    fontSize: 11,
    fontWeight: '600',
  },
  inputContainer: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(5, 20, 35, 0.58)',
  },
  input: {
    flex: 1,
    minWidth: 0,
    color: '#edf7ff',
    fontSize: 12,
    paddingVertical: 10,
  },
  datePlaceholder: {
    color: colors.placeholder,
  },
  dateModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0, 8, 18, 0.72)',
  },
  dateModalCard: {
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
    gap: 10,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  dateModalTitle: {
    color: '#edf7ff',
    fontSize: 16,
    fontWeight: '700',
  },
  dateModalDescription: {
    color: colors.muted,
    fontSize: 12,
  },
  webCalendar: {
    gap: 10,
    paddingVertical: 6,
  },
  calendarMonthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calendarNavButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(5, 20, 35, 0.75)',
  },
  calendarNavText: {
    color: colors.cyan,
    fontSize: 25,
    lineHeight: 28,
  },
  calendarMonthTitle: {
    color: '#edf7ff',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDayCell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  calendarWeekday: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  calendarDayText: {
    color: '#edf7ff',
    fontSize: 12,
  },
  calendarDaySelected: {
    backgroundColor: colors.cyan,
  },
  calendarDaySelectedText: {
    color: colors.background,
    fontWeight: '700',
  },
  calendarDayDisabled: {
    opacity: 0.25,
  },
  calendarDayDisabledText: {
    color: colors.muted,
  },
  dateModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  dateCancelButton: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateCancelText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  dateConfirmButton: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.cyan,
  },
  dateConfirmText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: '700',
  },
  passwordToggle: {
    padding: 4,
  },
  fieldError: {
    color: colors.red,
    fontSize: 10,
    marginTop: -2,
  },
  passwordRules: {
    gap: 8,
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
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingTop: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(141, 165, 189, 0.45)',
    backgroundColor: 'rgba(5, 20, 35, 0.58)',
    marginTop: 1,
  },
  checkboxChecked: {
    borderColor: colors.cyan,
    backgroundColor: colors.cyan,
  },
  termsText: {
    flex: 1,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 16,
  },
  termsLink: {
    color: colors.cyan,
    fontWeight: '600',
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
    gap: 10,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  loginPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginPromptText: {
    color: colors.muted,
    fontSize: 11,
  },
  loginLink: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
}));
