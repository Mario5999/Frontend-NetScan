import { useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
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

const colors = {
  background: '#071628',
  panel: 'rgba(11, 34, 57, 0.82)',
  border: 'rgba(61, 146, 190, 0.24)',
  cyan: '#54d2ff',
  text: '#edf7ff',
  muted: '#8da5bd',
  placeholder: '#60758b',
  green: '#57dfa1',
  red: '#ff7885',
};

export default function RecuperarContrasenaScreen() {
  const [email, setEmail] = useState('');
  const insets = useSafeAreaInsets();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const continueRecovery = () => {
    if (validEmail) {
      router.push('/generar-token');
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <LinearGradient
          colors={['#0a1d32', colors.background, '#071628']}
          locations={[0, 0.48, 1]}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['rgba(0, 126, 210, 0.15)', 'rgba(0, 126, 210, 0.035)', 'transparent']}
          style={styles.glow}
        />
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
                <Text style={styles.headerTitle}>Restablecer contraseña</Text>
              </View>
            </View>

            <View style={styles.visual}>
              <View style={styles.orbitOuter} />
              <View style={styles.orbitInner} />
              <View style={styles.mailIcon}>
                <SymbolView
                  name={{ ios: 'envelope', android: 'mail', web: 'mail' }}
                  size={32}
                  tintColor={colors.cyan}
                />
              </View>
            </View>

            <View style={styles.intro}>
              <Text style={styles.eyebrow}>VERIFICA TU IDENTIDAD</Text>
              <Text style={styles.title}>
                ¿Cuál es tu{'\n'}
                <Text style={styles.titleAccent}>correo registrado?</Text>
              </Text>
              <Text style={styles.description}>
                Ingresa el correo con el que creaste tu cuenta o con el que inicias sesión.
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Correo electrónico</Text>
                <View style={styles.inputContainer}>
                  <SymbolView
                    name={{ ios: 'envelope', android: 'mail', web: 'mail' }}
                    size={18}
                    tintColor={colors.muted}
                  />
                  <TextInput
                    accessibilityLabel="Correo electrónico"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    onSubmitEditing={continueRecovery}
                    placeholder="nombre@correo.com"
                    placeholderTextColor={colors.placeholder}
                    returnKeyType="go"
                    selectionColor={colors.cyan}
                    style={styles.input}
                    value={email}
                  />
                </View>
                {email.length > 0 && !validEmail ? (
                  <Text style={styles.fieldError}>Ingresa un correo electrónico válido.</Text>
                ) : null}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !validEmail }}
                disabled={!validEmail}
                onPress={continueRecovery}
                style={({ pressed }) => [
                  styles.submitButton,
                  !validEmail && styles.submitDisabled,
                  pressed && validEmail && styles.pressed,
                ]}>
                <LinearGradient
                  colors={['#087ed2', '#0ebce7', '#6d3bd3']}
                  end={{ x: 1, y: 0.5 }}
                  start={{ x: 0, y: 0.5 }}
                  style={styles.submitGradient}>
                  <Text style={styles.submitText}>Continuar</Text>
                  <SymbolView
                    name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                    size={18}
                    tintColor="#ffffff"
                  />
                </LinearGradient>
              </Pressable>
            </View>

            <View style={styles.note}>
              <SymbolView
                name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
                size={17}
                tintColor={colors.green}
              />
              <Text style={styles.noteText}>
                Usaremos este correo únicamente para verificar que la cuenta te pertenece.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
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
    width: 390,
    height: 390,
    top: -190,
    left: -180,
    borderRadius: 195,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  contentInner: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    gap: 25,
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
  visual: {
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitOuter: {
    position: 'absolute',
    width: 142,
    height: 142,
    borderRadius: 71,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.13)',
  },
  orbitInner: {
    position: 'absolute',
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.2)',
  },
  mailIcon: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.3)',
    backgroundColor: 'rgba(13, 43, 69, 0.9)',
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
    gap: 15,
    padding: 16,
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
  fieldError: {
    color: colors.red,
    fontSize: 10,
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
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    paddingHorizontal: 4,
  },
  noteText: {
    flex: 1,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 16,
  },
  pressed: {
    opacity: 0.75,
  },
});
