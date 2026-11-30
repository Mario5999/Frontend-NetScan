import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { clearProfile, updateProfile, useProfile } from '@/hooks/use-profile';
import { setAppThemeMode, useAppThemeMode, createThemedStyles, themeColors as colors } from '@/hooks/use-app-theme';
import { closeSession, getPerfil } from '@/services/backend';
import { getLocalPreferences, saveLocalPreferences } from '@/services/preferences-store';
import { ApiError } from '@/services/api';
import { clearAuthToken, setAuthSessionEnding } from '@/services/auth-session';

const icons = {
  person: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' },
  moon: { ios: 'moon', android: 'dark_mode', web: 'dark_mode' },
  bell: { ios: 'bell', android: 'notifications', web: 'notifications' },
  history: { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
  settings: { ios: 'slider.horizontal.3', android: 'tune', web: 'tune' },
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  logout: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
} as const;

type IconName = keyof typeof icons;

function Icon({
  name,
  size = 20,
  color = colors.text,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}

function SettingRow({
  icon,
  title,
  description,
  onPress,
}: {
  icon: IconName;
  title: string;
  description: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.settingRow, pressed && styles.pressed]}>
      <View style={styles.settingIcon}>
        <Icon name={icon} size={18} color={colors.cyan} />
      </View>
      <View style={styles.settingCopy}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Icon name="chevron" size={17} color={colors.muted} />
    </Pressable>
  );
}

export default function PerfilScreen() {
  const [notifications, setNotifications] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const darkMode = useAppThemeMode() === 'dark';
  const profile = useProfile();
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [data, preferences] = await Promise.all([
          getPerfil(),
          getLocalPreferences().catch(() => ({ darkMode: true, notifications: true })),
        ]);
        if (!active) return;
        setNotifications(preferences.notifications);
        setAppThemeMode(preferences.darkMode ? 'dark' : 'light');
        updateProfile(data.profile);
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.code === 'AUTH_REQUIRED') {
          router.replace('/inicio-sesion');
          return;
        }
        Alert.alert(
          'No se pudo cargar el perfil',
          error instanceof Error ? error.message : 'Verifica la conexión con el backend.',
        );
      } finally {
        if (active) setProfileLoaded(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);
  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U';

  const signOut = async () => {
    setAuthSessionEnding(true);
    let revokeError: unknown;
    try {
      const result = await closeSession();
      if (result.closed !== true) throw new Error('El backend no confirmó el cierre de sesión.');
    } catch (error) {
      revokeError = error;
    }

    try {
      await clearAuthToken();
    } catch (error) {
      setAuthSessionEnding(false);
      Alert.alert(
        'No se pudo cerrar la sesión',
        error instanceof Error ? error.message : 'No se pudo borrar el token del dispositivo.',
      );
      return;
    }

    clearProfile();
    router.dismissAll();
    router.replace('/inicio-sesion');
    setAuthSessionEnding(false);
    if (revokeError) {
      Alert.alert(
        'Sesión cerrada en este dispositivo',
        `No se pudo invalidar la sesión en el backend: ${
          revokeError instanceof Error ? revokeError.message : 'error de conexión'
        }`,
      );
    }
  };

  const confirmLogout = () => {
    Alert.alert('Cerrar sesión', '¿Quieres salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: () => void signOut(),
      },
    ]);
  };

  const savePreferences = async (nextDarkMode: boolean, nextNotifications: boolean) => {
    try {
      await saveLocalPreferences({ darkMode: nextDarkMode, notifications: nextNotifications });
    } catch (error) {
      Alert.alert(
        'No se pudieron guardar los ajustes en este dispositivo',
        error instanceof Error ? error.message : 'Inténtalo de nuevo.',
      );
      return false;
    }
    return true;
  };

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
          <View>
            <Text style={styles.eyebrow}>TU CUENTA</Text>
            <Text style={styles.title}>Perfil</Text>
          </View>
          <View style={styles.headerIcon}>
            {profile.photoUri ? (
              <Image source={{ uri: profile.photoUri }} style={styles.headerProfileImage} />
            ) : (
              <Icon name="person" color={colors.cyan} />
            )}
          </View>
        </View>

        {!profileLoaded ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color={colors.cyan} />
            <Text style={styles.loadingText}>Cargando perfil...</Text>
          </View>
        ) : (
          <>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            {profile.photoUri ? (
              <Image source={{ uri: profile.photoUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{initials}</Text>
            )}
            <View style={styles.avatarOnline} />
          </View>
          <View style={styles.profileCopy}>
            <Text style={styles.profileName}>{profile.name}</Text>
            <Text style={styles.profileEmail}>{profile.email}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Editar perfil"
            onPress={() => router.push('/editar-perfil')}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
            <Icon name="edit" size={16} color={colors.cyan} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>PREFERENCIAS</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <Icon name="moon" size={18} color={colors.cyan} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingTitle}>Modo oscuro</Text>
                <Text style={styles.settingDescription}>
                  Reduce el brillo de la interfaz
                </Text>
              </View>
              <Switch
                accessibilityLabel="Cambiar modo oscuro"
                onValueChange={(enabled) => {
                  const previousMode = darkMode;
                  setAppThemeMode(enabled ? 'dark' : 'light');
                  void savePreferences(enabled, notifications).then((saved) => {
                    if (!saved) setAppThemeMode(previousMode ? 'dark' : 'light');
                  });
                }}
                thumbColor="#ffffff"
                trackColor={{
                  false: darkMode ? '#34475b' : '#c6d3dd',
                  true: darkMode ? 'rgba(84, 210, 255, 0.55)' : 'rgba(8, 125, 165, 0.36)',
                }}
                value={darkMode}
              />
            </View>
            <View style={styles.rowDivider} />
            <View style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <Icon name="bell" size={18} color={colors.cyan} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingTitle}>Notificaciones</Text>
                <Text style={styles.settingDescription}>
                  Alertas de red importantes
                </Text>
              </View>
              <Switch
                accessibilityLabel="Cambiar notificaciones"
                onValueChange={(enabled) => {
                  const previousNotifications = notifications;
                  setNotifications(enabled);
                  void savePreferences(darkMode, enabled).then((saved) => {
                    if (!saved) setNotifications(previousNotifications);
                  });
                }}
                thumbColor="#ffffff"
                trackColor={{
                  false: darkMode ? '#34475b' : '#c6d3dd',
                  true: darkMode ? 'rgba(84, 210, 255, 0.55)' : 'rgba(8, 125, 165, 0.36)',
                }}
                value={notifications}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SEGURIDAD Y DATOS</Text>
          <View style={styles.settingsCard}>
            <SettingRow
              description="Escaneos disponibles en el historial"
              icon="history"
              onPress={() => router.navigate('/historial-escaneos')}
              title="Historial de escaneos"
            />
            <View style={styles.rowDivider} />
            <SettingRow
              description="Contraseña y privacidad"
              icon="lock"
              onPress={() => router.navigate('/contrasena-privacidad')}
              title="Seguridad"
            />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={confirmLogout}
          style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}>
          <Icon name="logout" size={18} color={colors.red} />
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </Pressable>

        <Text style={styles.version}>NetScan Optimizer · Versión 1.0.0</Text>
          </>
        )}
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
    paddingBottom: 28,
    gap: 20,
  },
  loadingState: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    color: colors.muted,
    fontSize: 11,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  title: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginTop: 5,
  },
  headerIcon: {
    width: 44,
    height: 44,
    overflow: 'hidden',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerProfileImage: {
    width: '100%',
    height: '100%',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  avatar: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: 'rgba(84, 210, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.28)',
  },
  avatarText: {
    color: colors.cyan,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 19,
  },
  avatarOnline: {
    position: 'absolute',
    right: 0,
    bottom: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.panel,
    backgroundColor: colors.green,
  },
  profileCopy: {
    flex: 1,
  },
  profileName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  profileEmail: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  editButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  section: {
    gap: 9,
  },
  sectionLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 3,
  },
  settingsCard: {
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  settingRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  settingIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  settingCopy: {
    flex: 1,
  },
  settingTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  settingDescription: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  pressed: {
    opacity: 0.75,
  },
  logoutButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 120, 133, 0.22)',
    backgroundColor: 'rgba(255, 120, 133, 0.06)',
  },
  logoutText: {
    color: colors.red,
    fontSize: 13,
    fontWeight: '700',
  },
  version: {
    color: colors.muted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: -7,
  },
}));
