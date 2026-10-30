import { router, Stack, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useTheme } from '@/hooks/use-theme';

const tabs = [
  { route: '/inicio', label: 'Inicio' },
  { route: '/escaneo', label: 'Escaneo' },
  { route: '/dispositivos', label: 'Dispositivos' },
  { route: '/canales', label: 'Canales' },
  { route: '/perfil', label: 'Perfil' },
] as const;

const hiddenTabRoutes = new Set([
  '/inicio-sesion',
  '/registro',
  '/terminos-condiciones',
  '/recuperar-contrasena',
  '/generar-token',
  '/nueva-contraseña',
  '/contrasena-actualizada',
  '/alertas',
  '/historial-escaneos',
  '/detalles-red',
]);

export default function AppShell() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isHome = pathname === '/inicio';
  const isScan = pathname === '/escaneo';
  const isLogin = pathname === '/inicio-sesion';
  const hasDarkChrome = isHome || isScan || isLogin;
  const hasDarkTabs = isHome || isScan;
  const showTabs = !hiddenTabRoutes.has(pathname);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[
        styles.container,
        { backgroundColor: hasDarkChrome ? '#071628' : theme.background },
      ]}>
      <StatusBar style={hasDarkChrome ? 'light' : 'auto'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: hasDarkChrome ? '#071628' : theme.background },
        }}
      />
      {showTabs && (
        <View
          accessibilityRole="tablist"
          style={[
            styles.tabBar,
            {
              backgroundColor: hasDarkTabs ? '#071628' : theme.background,
              borderTopColor: hasDarkTabs
                ? 'rgba(99, 155, 194, 0.2)'
                : theme.backgroundElement,
              paddingBottom: Math.max(insets.bottom, 8),
            },
          ]}>
          {tabs.map((tab) => {
            const active = pathname === tab.route;
            return (
              <Pressable
                key={tab.route}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => router.navigate(tab.route)}
                style={styles.tab}>
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: hasDarkTabs
                        ? active
                          ? '#54d2ff'
                          : '#8da5bd'
                        : active
                          ? theme.text
                          : theme.textSecondary,
                    },
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
