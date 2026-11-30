import { useEffect } from 'react';
import { router, Stack, usePathname } from 'expo-router';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';

import { useTheme } from '@/hooks/use-theme';
import { createThemedStyles, themeColors as colors } from '@/hooks/use-app-theme';
import { NetworkAnalysisProvider } from '@/contexts/network-analysis';
import { clearProfile, useProfile } from '@/hooks/use-profile';
import { initializeAuthSession, setAuthSessionEnding, useAuthSession } from '@/services/auth-session';

const tabs = [
  {
    route: '/inicio',
    label: 'Inicio',
    icon: { ios: 'house', android: 'home', web: 'home' },
  },
  {
    route: '/escaneo',
    label: 'Escaneo',
    icon: {
      ios: 'dot.radiowaves.left.and.right',
      android: 'radar',
      web: 'radar',
    },
  },
  {
    route: '/dispositivos',
    label: 'Dispositivos',
    icon: {
      ios: 'laptopcomputer',
      android: 'devices',
      web: 'devices',
    },
  },
  {
    route: '/canales',
    label: 'Canales',
    icon: {
      ios: 'chart.bar.xaxis',
      android: 'bar_chart',
      web: 'bar_chart',
    },
  },
  {
    route: '/perfil',
    label: 'Perfil',
    icon: { ios: 'person', android: 'person', web: 'person' },
  },
] as const;

const hiddenTabRoutes = new Set([
  '/',
  '/inicio-sesion',
  '/registro',
  '/terminos-condiciones',
  '/recuperar-contrasena',
  '/generar-token',
  '/nueva-contrasena',
  '/contrasena-actualizada',
  '/alertas',
  '/historial-escaneos',
  '/detalle-analisis',
  '/detalles-red',
  '/contrasena-privacidad',
  '/aviso-privacidad',
  '/editar-perfil',
]);

const publicRoutes = new Set([
  '/',
  '/inicio-sesion',
  '/registro',
  '/terminos-condiciones',
  '/aviso-privacidad',
  '/recuperar-contrasena',
  '/generar-token',
  '/nueva-contrasena',
  '/contrasena-actualizada',
]);

export default function AppShell() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isDark = theme.mode === 'dark';
  const profile = useProfile();
  const authSession = useAuthSession();
  const showTabs = !hiddenTabRoutes.has(pathname);

  useEffect(() => {
    initializeAuthSession().catch((error) => {
      Alert.alert(
        'No se pudo recuperar la sesión',
        error instanceof Error ? error.message : 'Inicia sesión de nuevo.',
      );
    });
  }, []);

  useEffect(() => {
    if (authSession.ready && !authSession.authenticated) {
      clearProfile();
    }
    if (authSession.ready && !authSession.authenticated && !publicRoutes.has(pathname)) {
      router.dismissAll();
      router.replace('/inicio-sesion');
      setAuthSessionEnding(false);
    }
  }, [authSession, pathname]);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NetworkAnalysisProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.background },
          }}
        />
      </NetworkAnalysisProvider>
      {showTabs && !authSession.endingSession && (
        <View
          accessibilityRole="tablist"
          style={[
            styles.tabBar,
            {
                backgroundColor: theme.background,
                borderTopColor: colors.border,
              paddingBottom: Math.max(insets.bottom, 8),
            },
          ]}>
          {tabs.map((tab) => {
            const active = pathname === tab.route;
            return (
              <Pressable
                key={tab.route}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: active }}
                onPress={() => router.navigate(tab.route)}
                style={styles.tab}>
                <View
                  style={[
                    styles.tabIcon,
                    active && styles.tabIconActive,
                  ]}>
                  {tab.route === '/perfil' && profile.photoUri ? (
                    <Image
                      accessible={false}
                      source={{ uri: profile.photoUri }}
                      style={styles.profileTabImage}
                    />
                  ) : (
                    <SymbolView
                      name={tab.icon}
                      size={19}
                      tintColor={active ? colors.cyan : colors.muted}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: active ? colors.cyan : colors.muted,
                    },
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {authSession.endingSession && pathname !== '/inicio-sesion' ? (
        <View
          accessibilityViewIsModal
          style={[styles.sessionEndingOverlay, { backgroundColor: theme.background }]}>
          <ActivityIndicator color={colors.cyan} size="large" />
          <Text style={styles.sessionEndingText}>Cerrando sesión...</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = createThemedStyles(() =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    tabBar: {
      flexDirection: 'row',
      borderTopWidth: StyleSheet.hairlineWidth,
      paddingTop: 5,
    },
    tab: {
      flex: 1,
      minHeight: 54,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    tabIcon: {
      width: 36,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    tabIconActive: {
      backgroundColor: 'rgba(84, 210, 255, 0.1)',
      borderColor: 'rgba(84, 210, 255, 0.22)',
    },
    profileTabImage: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: 'rgba(84, 210, 255, 0.55)',
    },
    tabLabel: {
      fontSize: 9,
      fontWeight: '600',
    },
    sessionEndingOverlay: {
      ...StyleSheet.absoluteFill,
      zIndex: 10,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 16,
    },
    sessionEndingText: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '700',
    },
  }),
);
