import { router, Stack, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';

import { useTheme } from '@/hooks/use-theme';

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
  '/inicio-sesion',
  '/registro',
  '/terminos-condiciones',
  '/recuperar-contrasena',
  '/generar-token',
  '/nueva-contrasena',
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
  const isDevices = pathname === '/dispositivos';
  const isChannels = pathname === '/canales';
  const isProfile = pathname === '/perfil';
  const isAlerts = pathname === '/alertas';
  const isHistory = pathname === '/historial-escaneos';
  const isNetworkDetails = pathname === '/detalles-red';
  const isLogin = pathname === '/inicio-sesion';
  const isPasswordRecovery =
    pathname === '/recuperar-contrasena' ||
    pathname === '/generar-token' ||
    pathname === '/nueva-contrasena' ||
    pathname === '/contrasena-actualizada';
  const hasDarkChrome =
    isHome ||
    isScan ||
    isDevices ||
    isChannels ||
    isProfile ||
    isAlerts ||
    isHistory ||
    isNetworkDetails ||
    isLogin ||
    isPasswordRecovery;
  const hasDarkTabs = isHome || isScan || isDevices || isChannels || isProfile;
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
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: active }}
                onPress={() => router.navigate(tab.route)}
                style={styles.tab}>
                <View
                  style={[
                    styles.tabIcon,
                    active && hasDarkTabs && styles.tabIconActive,
                  ]}>
                  <SymbolView
                    name={tab.icon}
                    size={19}
                    tintColor={
                      hasDarkTabs
                        ? active
                          ? '#54d2ff'
                          : '#8da5bd'
                        : active
                          ? theme.text
                          : theme.textSecondary
                    }
                  />
                </View>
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
  tabLabel: {
    fontSize: 9,
    fontWeight: '600',
  },
});
