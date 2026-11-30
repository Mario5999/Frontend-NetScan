import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { useNetworkAnalysis } from '@/contexts/network-analysis';

export default function DispositivosScreen() {
  useAppThemeMode();
  const {
    devices,
    isDeviceScanRunning,
    deviceScanCompleted,
    deviceScanError,
    deviceSaveMessage,
  } = useNetworkAnalysis();
  const state = isDeviceScanRunning
    ? 'scanning'
    : deviceScanError
      ? 'error'
      : !deviceScanCompleted
        ? 'ready'
        : devices.length > 0
          ? 'found'
          : 'empty';
  const statusContentByState = {
    ready: {
      title: 'Listo para descubrir dispositivos',
      description:
        'Ve al botón de analizar red para identificar los equipos conectados, sus direcciones IP y puertos activos en tiempo real.',
      icon: { ios: 'network', android: 'devices', web: 'devices' },
    },
    scanning: {
      title: 'Buscando equipos conectados...',
      description:
        'Estamos revisando tu red Wi-Fi. Los dispositivos irán apareciendo aquí conforme los encontremos.',
      icon: {
        ios: 'dot.radiowaves.left.and.right',
        android: 'radar',
        web: 'radar',
      },
    },
    empty: {
      title: 'No se detectaron dispositivos',
      description:
        'El análisis terminó, pero no detectamos más dispositivos conectados en este momento. Puede que seas el único usando la red o que el router oculte los demás equipos por privacidad.',
      icon: { ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' },
    },
    found: {
      title: `${devices.length} dispositivo${devices.length === 1 ? '' : 's'} detectado${devices.length === 1 ? '' : 's'}`,
      description: 'El análisis terminó. Estos son los equipos detectados en esta red local.',
      icon: { ios: 'checkmark', android: 'devices', web: 'devices' },
    },
    error: {
      title: 'No se pudo completar el análisis',
      description: deviceScanError ?? 'Vuelve a la vista Escaneo e intenta nuevamente.',
      icon: { ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' },
    },
  } as const;
  const statusContent = statusContentByState[state];
  const statusColor =
    state === 'error' ? colors.red : state === 'empty' ? colors.yellow : state === 'found' ? colors.green : colors.cyan;

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.backgroundGrid}>
        <View style={styles.gridColumns}>
          {Array.from({ length: 10 }, (_, index) => <View key={`column-${index}`} style={styles.gridLineVertical} />)}
        </View>
        <View style={styles.gridRows}>
          {Array.from({ length: 12 }, (_, index) => <View key={`row-${index}`} style={styles.gridLineHorizontal} />)}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>RESULTADO DEL ESCANEO LOCAL</Text>
            <Text style={styles.title}>Dispositivos</Text>
          </View>
          <View style={styles.headerIcon}>
            <SymbolView name={{ ios: 'wifi.router', android: 'router', web: 'router' }} size={20} tintColor={colors.cyan} />
          </View>
        </View>

        <View
          style={[
            styles.statusCard,
            state === 'scanning' && styles.statusCardScanning,
            state === 'empty' && styles.statusCardFinished,
            state === 'error' && styles.statusCardError,
          ]}>
          <View
            style={[
              styles.statusIcon,
              state === 'scanning' && styles.statusIconScanning,
              state === 'empty' && styles.statusIconFinished,
              state === 'error' && styles.statusIconError,
            ]}>
            <SymbolView name={statusContent.icon} size={25} tintColor={statusColor} />
          </View>
          <Text style={styles.statusTitle}>{statusContent.title}</Text>
          <Text style={styles.statusDescription}>{statusContent.description}</Text>
          {isDeviceScanRunning ? (
            <View style={styles.progressRow}>
              <ActivityIndicator size="small" color={colors.cyan} />
              <Text style={styles.progressText}>Análisis en curso</Text>
            </View>
          ) : null}
        </View>

        {deviceSaveMessage ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageText}>{deviceSaveMessage}</Text>
          </View>
        ) : null}

        {devices.map((device) => (
          <View key={device.ip} style={styles.deviceCard}>
            <View style={styles.deviceCopy}>
              <Text style={styles.deviceName}>{device.name}</Text>
              <Text style={styles.deviceIp}>{device.ip}</Text>
              <Text style={styles.devicePorts}>
                {device.ports.length > 0
                  ? `Puertos encontrados: ${device.ports.join(', ')}`
                  : 'Servicio local detectado'}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  backgroundGrid: { ...StyleSheet.absoluteFill },
  gridColumns: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  gridRows: { ...StyleSheet.absoluteFill },
  gridLineVertical: { flex: 1, borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: 'rgba(84, 210, 255, 0.055)' },
  gridLineHorizontal: { flex: 1, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(84, 210, 255, 0.055)' },
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 28, gap: 14 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { color: colors.cyan, fontSize: 10, fontWeight: '700', letterSpacing: 1.1 },
  title: { color: colors.text, fontSize: 23, fontWeight: '700', letterSpacing: -0.5, marginTop: 5 },
  headerIcon: { width: 44, height: 44, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  statusCard: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 22, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, gap: 12 },
  statusCardScanning: { borderColor: colors.cyan },
  statusCardFinished: { borderColor: colors.yellow },
  statusCardError: { borderColor: colors.red },
  statusIcon: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: 'rgba(84, 210, 255, 0.1)' },
  statusIconScanning: { backgroundColor: 'rgba(84, 210, 255, 0.16)' },
  statusIconFinished: { backgroundColor: 'rgba(255, 200, 107, 0.12)' },
  statusIconError: { backgroundColor: 'rgba(255, 120, 133, 0.12)' },
  statusTitle: { color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  statusDescription: { color: colors.muted, fontSize: 12, lineHeight: 19, textAlign: 'center' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressText: { color: colors.cyan, fontSize: 12, fontWeight: '600' },
  messageCard: { padding: 14, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel },
  messageText: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  deviceCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderRadius: 17, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel },
  deviceCopy: { flex: 1, gap: 5 },
  deviceName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  deviceIp: { color: colors.cyan, fontSize: 12, fontWeight: '600' },
  devicePorts: { color: colors.muted, fontSize: 10, lineHeight: 15 },
}));
