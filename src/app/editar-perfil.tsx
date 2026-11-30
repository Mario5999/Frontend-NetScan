import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { themeColors as colors, createThemedStyles, useAppThemeMode } from '@/hooks/use-app-theme';
import { updateProfile, useProfile } from '@/hooks/use-profile';
import { updatePerfil } from '@/services/backend';

const icons = {
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  person: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' },
  photo: { ios: 'photo', android: 'add_a_photo', web: 'add_a_photo' },
  mail: { ios: 'envelope', android: 'mail', web: 'mail' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
} as const;

type IconName = keyof typeof icons;

function Icon({
  name,
  size = 18,
  color = colors.cyan,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}

export default function EditarPerfilScreen() {
  useAppThemeMode();
  const profile = useProfile();
  const [username, setUsername] = useState(profile.name);
  const [photoUri, setPhotoUri] = useState(profile.photoUri);

  const choosePhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'No se pudo seleccionar la foto',
        error instanceof Error ? error.message : 'Intenta seleccionar otra imagen.',
      );
    }
  };

  const saveChanges = async () => {
    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      Alert.alert('Nombre requerido', 'Escribe un nombre de usuario para continuar.');
      return;
    }

    try {
      const result = await updatePerfil(trimmedUsername, photoUri);
      if (result.updated !== true) {
        Alert.alert('No se pudo actualizar el perfil', 'Inténtalo de nuevo dentro de unos momentos.');
        return;
      }
      updateProfile(result.profile);
    } catch (error) {
      Alert.alert(
        'Error al guardar los cambios',
        error instanceof Error ? error.message : 'Comprueba tu conexión e inténtalo nuevamente.',
      );
      return;
    }

    Alert.alert('Perfil actualizado', 'Tus cambios se guardaron correctamente.', [
      { text: 'Listo', onPress: () => router.back() },
    ]);
  };

  const initials =
    username
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U';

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

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver al perfil"
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <Icon name="back" />
            </Pressable>
            <View style={styles.headerCopy}>
              <Text style={styles.eyebrow}>TU CUENTA</Text>
              <Text style={styles.title}>Editar perfil</Text>
            </View>
          </View>

          <View style={styles.photoCard}>
            <View style={styles.avatar}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>{initials}</Text>
              )}
            </View>
            <Text style={styles.photoTitle}>Foto de perfil</Text>
            <Text style={styles.photoDescription}>
              Elige una imagen de tu dispositivo.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={choosePhoto}
              style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}>
              <Icon name="photo" size={17} />
              <Text style={styles.photoButtonText}>
                {photoUri ? 'Cambiar foto' : 'Agregar foto'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.formCard}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>NOMBRE DE USUARIO</Text>
              <View style={styles.inputContainer}>
                <Icon name="person" size={18} color={colors.muted} />
                <TextInput
                  accessibilityLabel="Nombre de usuario"
                  autoCapitalize="words"
                  maxLength={40}
                  onChangeText={setUsername}
                  placeholder="Tu nombre de usuario"
                  placeholderTextColor={colors.placeholder}
                  returnKeyType="done"
                  style={styles.input}
                  value={username}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>CORREO REGISTRADO</Text>
              <View style={[styles.inputContainer, styles.readOnlyInput]}>
                <Icon name="mail" size={17} color={colors.muted} />
                <Text
                  accessibilityLabel={`Correo registrado: ${profile.email}`}
                  style={styles.emailText}>
                  {profile.email}
                </Text>
                <Icon name="check" size={16} color={colors.muted} />
              </View>
              <Text style={styles.readOnlyNote}>Este dato no se puede editar.</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={!username.trim()}
            onPress={saveChanges}
            style={({ pressed }) => [
              styles.saveButton,
              !username.trim() && styles.saveButtonDisabled,
              pressed && username.trim() && styles.pressed,
            ]}>
            <Icon name="check" size={18} color={colors.background} />
            <Text style={styles.saveButtonText}>Guardar cambios</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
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
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 30,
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
  photoCard: {
    alignItems: 'center',
    padding: 21,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  avatar: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.28)',
    backgroundColor: 'rgba(84, 210, 255, 0.14)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: colors.cyan,
    fontSize: 26,
    fontWeight: '700',
  },
  photoTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 13,
  },
  photoDescription: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 5,
  },
  photoButton: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    marginTop: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.25)',
    backgroundColor: 'rgba(84, 210, 255, 0.08)',
  },
  photoButtonText: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: '700',
  },
  formCard: {
    gap: 17,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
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
  readOnlyInput: {
    backgroundColor: 'rgba(5, 20, 35, 0.35)',
  },
  input: {
    flex: 1,
    minWidth: 0,
    color: colors.text,
    fontSize: 12,
    paddingVertical: 11,
  },
  emailText: {
    flex: 1,
    color: colors.muted,
    fontSize: 12,
  },
  readOnlyNote: {
    color: colors.muted,
    fontSize: 9,
  },
  saveButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 15,
    backgroundColor: colors.cyan,
  },
  saveButtonDisabled: {
    opacity: 0.45,
  },
  saveButtonText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
}));
