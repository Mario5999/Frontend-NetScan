import { useNetworkAnalysis } from '@/contexts/network-analysis';
import { themeColors as colors, createThemedStyles, useAppThemeMode } from '@/hooks/use-app-theme';
import {
  saveNetworkAnalysis,
} from '@/services/backend';
import {
  analyzeWifiMeasurement,
  calculateLocalChannelAnalysis,
  createLocalWifiChannelCache,
  type WifiAnalysisResult,
} from '@/services/wifi-analysis';
import {
  collectWifiChannelScan,
  getCurrentWifiConnection,
  getWifiChannel,
  requestWifiScanPermission,
  type DetectedWifiNetwork,
} from '@/services/wifi-scan';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import WifiManager from 'react-native-wifi-reborn';

const icons = {
  wifi: { ios: 'wifi', android: 'wifi', web: 'wifi' },
  radar: {
    ios: 'dot.radiowaves.left.and.right',
    android: 'wifi_tethering',
    web: 'wifi_tethering',
  },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  shield: {
    ios: 'checkmark.shield',
    android: 'verified_user',
    web: 'verified_user',
  },
  stop: { ios: 'stop.fill', android: 'stop', web: 'stop' },
} as const;

type IconName = keyof typeof icons;

type LocalWifiDetails = {
  ssid: string | null;
  bssid: string | null;
  security: string | null;
};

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

function getWifiAccessNotice(error: unknown): string | null {
  const message = (error instanceof Error ? error.message : String(error)).toLowerCase();
  if (message.includes('location service is turned off')) {
    return 'Activa los servicios de ubicación para que Android permita leer los datos Wi-Fi.';
  }
  if (message.includes('location permission') || message.includes('access_fine_location')) {
    return 'Permite el acceso a la ubicación para leer los datos Wi-Fi.';
  }
  return null;
}

export default function EscaneoScreen() {
  useAppThemeMode();
  const {
    isAnalysisRunning,
    beginAnalysis,
    completeAnalysis,
    cancelAnalysis,
    startDeviceScan,
    stopDeviceScan,
    isDeviceScanRunning,
    deviceScanProgress,
    deviceScanCompleted,
    deviceScanError,
    setLatestWifiChannelCache,
    setDeviceSaveMessage,
  } = useNetworkAnalysis();
  const [analysis, setAnalysis] = useState<WifiAnalysisResult | null>(null);
  const [wifiDetails, setWifiDetails] = useState<LocalWifiDetails | null>(null);
  const [measurementNotice, setMeasurementNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [persistenceComplete, setPersistenceComplete] = useState(false);
  const [scanPhase, setScanPhase] = useState('Preparando el escaneo Wi-Fi');
  const analysisRunIdRef = useRef(0);
  const saveAbortControllerRef = useRef<AbortController | null>(null);
  const running = isAnalysisRunning || isDeviceScanRunning;
  const deviceProgress = deviceScanCompleted || deviceScanError ? 100 : deviceScanProgress;
  const overallProgress = running
    ? Math.min(99, Math.round(scanProgress * 0.4 + deviceProgress * 0.5 + (persistenceComplete ? 10 : 0)))
    : 100;
  const done = analysis !== null;

  const startScan = async () => {
    if (!beginAnalysis()) return;
    const runId = analysisRunIdRef.current + 1;
    analysisRunIdRef.current = runId;
    const isCurrentRun = () => analysisRunIdRef.current === runId;
    let analysisSucceeded = false;
    const startedAt = new Date().toISOString();
    let deviceScanPromise: ReturnType<typeof startDeviceScan> | null = null;
    setScanProgress(8);
    setPersistenceComplete(false);
    setScanPhase('Preparando el escaneo Wi-Fi');
    setAnalysis(null);
    setWifiDetails(null);
    setMeasurementNotice(null);
    setErrorMessage(null);

    try {
      if (Platform.OS !== 'android') {
        throw new Error('La lectura de señal está habilitada primero para Android.');
      }

      deviceScanPromise = startDeviceScan();
      setScanProgress(18);
      setScanPhase('Solicitando permiso para detectar redes');
      const permissionGranted = await requestWifiScanPermission();
      if (!isCurrentRun()) return;
      const unavailableMeasurements: string[] = [];
      const unavailableWifiDetails: string[] = [];
      const wifiAccessNotices: string[] = [];
      let channelScan: Awaited<ReturnType<typeof collectWifiChannelScan>> | null = null;

      if (permissionGranted) {
        try {
          setScanProgress(32);
          setScanPhase('Escaneando redes Wi-Fi cercanas');
          channelScan = await collectWifiChannelScan();
          if (!isCurrentRun()) return;
        } catch (error) {
          if (!isCurrentRun()) return;
          unavailableWifiDetails.push('las redes y canales cercanos');
          const notice = getWifiAccessNotice(error);
          if (notice) wifiAccessNotices.push(notice);
        }
      } else {
        unavailableWifiDetails.push('las redes cercanas (permiso no concedido)');
      }
      setScanProgress(52);
      setScanPhase(
        channelScan ? 'Redes Wi-Fi detectadas' : 'Leyendo los datos disponibles de la conexión',
      );

      const currentConnection = channelScan
        ? {
            connected: channelScan.connected,
            frequencyMhz: channelScan.currentFrequencyMhz,
            bssid: channelScan.currentBssid,
          }
        : await getCurrentWifiConnection();
      if (!isCurrentRun()) return;
      const connected = currentConnection.connected;
      setScanProgress(62);
      setScanPhase('Midiendo frecuencia y señal de la conexión');
      const measurement: {
        connected: boolean;
        signalDbm?: number;
        frequencyMhz?: number;
      } = { connected };
      if (currentConnection.frequencyMhz !== null) {
        measurement.frequencyMhz = currentConnection.frequencyMhz;
      } else if (connected) {
        unavailableMeasurements.push('la frecuencia');
      }

      if (connected) {
        const signal = await Promise.resolve()
          .then(() => WifiManager.getCurrentSignalStrength())
          .then(
            (value) => ({ status: 'fulfilled' as const, value }),
            (reason: unknown) => ({ status: 'rejected' as const, reason }),
          );
        if (!isCurrentRun()) return;

        if (
          signal.status === 'fulfilled' &&
          Number.isInteger(signal.value) &&
          signal.value >= -126 &&
          signal.value <= 0
        ) {
          measurement.signalDbm = signal.value;
        } else {
          unavailableMeasurements.push('la intensidad de señal');
        }
      }

      let currentSsid: string | null = null;
      if (connected && permissionGranted) {
        try {
          currentSsid = await WifiManager.getCurrentWifiSSID();
          if (!isCurrentRun()) return;
        } catch {
          if (!isCurrentRun()) return;
          unavailableWifiDetails.push('el nombre de la conexión actual');
        }
      }
      const currentNetwork = channelScan?.networks.find(
        (network: DetectedWifiNetwork) =>
          (currentConnection.bssid !== null && network.bssid === currentConnection.bssid) ||
          (currentSsid !== null &&
            network.ssid === currentSsid.replace(/^"(.*)"$/, '$1') &&
            network.frequencyMhz === currentConnection.frequencyMhz),
      );
      const localWifiDetails: LocalWifiDetails = {
        ssid: currentSsid?.replace(/^"(.*)"$/, '$1') ?? currentNetwork?.ssid ?? null,
        bssid: currentConnection.bssid,
        security: currentNetwork?.security ?? null,
      };
      if (connected && !localWifiDetails.ssid) {
        unavailableWifiDetails.push('el nombre de la conexión actual');
      }
      if (connected && !localWifiDetails.security) {
        unavailableWifiDetails.push('la seguridad de la conexión actual');
      }

      setScanProgress(82);
      setScanPhase('Analizando la conexión y guardando el escaneo');
      const result = analyzeWifiMeasurement(measurement);
      const localChannelAnalysis = channelScan
        ? calculateLocalChannelAnalysis(
            channelScan.networks,
            channelScan.currentBssid,
            channelScan.currentFrequencyMhz,
          )
        : null;
      const scanSavedAt = channelScan ? new Date().toISOString() : null;
      const localCache = channelScan && scanSavedAt
        ? {
            ...createLocalWifiChannelCache(channelScan, scanSavedAt),
            channelAnalysis: localChannelAnalysis,
            localAnalysis: result,
          }
        : null;
      setScanProgress(90);
      setScanPhase('Análisis local completado; esperando el escaneo de dispositivos');
      analysisSucceeded = true;
      setAnalysis(result);
      setWifiDetails(localWifiDetails);

      const deviceScan = deviceScanPromise
        ? await deviceScanPromise
        : { devices: [], errorMessage: 'No se inició el escaneo de dispositivos.' };
      if (!isCurrentRun()) return;
      const completedAt = new Date().toISOString();
      const wifiStatus = channelScan ? 'completed' : 'partial';
      const deviceStatus = deviceScan.errorMessage ? 'failed' : 'completed';
      const status = wifiStatus === 'completed' && deviceStatus === 'completed'
        ? 'completed'
        : 'partial';
      const wifiCapture = channelScan
        ? {
            source: 'android-wifi-scan' as const,
            connected: channelScan.connected,
            currentConnection: localCache?.currentConnection ?? null,
            measurement,
            networkCount: channelScan.networks.length,
            networks: localCache?.networks ?? [],
            channelAnalysis: localChannelAnalysis,
            localAnalysis: result,
          }
        : {
            source: 'android-wifi-measurement' as const,
            connected: measurement.connected,
            currentConnection: null,
            measurement,
            networkCount: 0,
            networks: [],
            channelAnalysis: null,
            localAnalysis: result,
          };

      setScanPhase('Guardando los resultados del análisis...');
      const saveAbortController = new AbortController();
      saveAbortControllerRef.current = saveAbortController;
      try {
        await saveNetworkAnalysis({
          startedAt,
          completedAt,
          status,
          wifiStatus,
          wifiCapture,
          deviceScan: {
            status: deviceStatus,
            devices: deviceScan.devices,
          },
          errors: {
            wifi: channelScan ? null : unavailableWifiDetails.join(', ') || 'No se obtuvo el escaneo de redes cercanas.',
            devices: deviceScan.errorMessage,
          },
        }, saveAbortController.signal);
        if (!isCurrentRun()) return;
        setDeviceSaveMessage(
          status === 'completed'
            ? 'Análisis, redes y dispositivos guardados en tu cuenta.'
            : 'Análisis parcial guardado en tu cuenta.',
        );
      } catch (error) {
        if (!isCurrentRun()) return;
        const detail = error instanceof Error ? error.message : 'error desconocido';
        unavailableWifiDetails.push(`Sincronización pendiente con el servidor: ${detail}`);
        setDeviceSaveMessage(`Análisis completado correctamente.
          Los resultados permanecen disponibles en el dispositivo y
          se sincronizarán cuando vuelva a haber conexión.: ${detail}`);
      }
      if (localCache) setLatestWifiChannelCache(localCache);
      setPersistenceComplete(true);
      setScanProgress(100);
      setScanPhase('Escaneo completado');
      const notices: string[] = [];
      if (unavailableMeasurements.length > 0) {
        notices.push(`No fue posible obtener ${unavailableMeasurements.join(' ni ')}.`);
      }
      if (unavailableWifiDetails.length > 0) {
        notices.push(`Datos Wi-Fi no disponibles: ${unavailableWifiDetails.join(', ')}.`);
      }
      notices.push(...wifiAccessNotices);
      if (notices.length > 0) setMeasurementNotice(notices.join(' '));
    } catch (error) {
      if (!isCurrentRun()) return;
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No se pudo completar el análisis de la conexión Wi-Fi.',
      );
    } finally {
      if (isCurrentRun()) {
        saveAbortControllerRef.current = null;
        completeAnalysis(analysisSucceeded);
      }
    }
  };

  const cancelScan = () => {
    if (!running) return;
    analysisRunIdRef.current += 1;
    saveAbortControllerRef.current?.abort();
    saveAbortControllerRef.current = null;
    stopDeviceScan();
    cancelAnalysis();
    setAnalysis(null);
    setWifiDetails(null);
    setPersistenceComplete(false);
    setScanProgress(0);
    setScanPhase('Análisis detenido');
    setMeasurementNotice(null);
    setErrorMessage('Análisis detenido. Se descartaron los resultados que aún no se habían enviado.');
  };

  const qualityLabels: Record<WifiAnalysisResult['signal']['quality'], string> = {
    excellent: 'Excelente',
    good: 'Buena',
    fair: 'Regular',
    weak: 'Débil',
    unavailable: 'No disponible',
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
            <Text style={styles.eyebrow}>ANÁLISIS EN TIEMPO REAL</Text>
            <Text style={styles.title}>Escanear red</Text>
          </View>
          <View style={styles.headerIcon}>
            <Icon name="radar" color={colors.cyan} />
          </View>
        </View>

        <View
          accessibilityLabel={running ? 'Escaneo en progreso' : 'Radar de red'}
          style={[styles.radarStage, running && styles.radarStageRunning]}>
          <View style={styles.radarGraphic}>
            <View style={styles.radarImage}>
              <Image
                source={require('../../istockphoto-2200128716-612x612.jpg')}
                contentFit="cover"
                style={StyleSheet.absoluteFill}
              />
              <View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, styles.radarImageOverlay]}
              />
              <View pointerEvents="none" style={[styles.radarRing, styles.outerRing]} />
              <View pointerEvents="none" style={[styles.radarRing, styles.middleRing]} />
              <View pointerEvents="none" style={styles.radarCrosshairVertical} />
              <View pointerEvents="none" style={styles.radarCrosshairHorizontal} />
            </View>
            <View style={styles.radarCore}>
              <Icon
                name={done ? 'check' : 'wifi'}
                size={32}
                color="#b9eaff"
              />
            </View>
          </View>
        </View>

        <View style={styles.status}>
          <Text style={styles.statusTitle}>
            {running
              ? 'Analizando la red local...'
              : analysis
                ? analysis.connected
                  ? 'Análisis completado'
                  : 'Sin conexión Wi-Fi'
                : 'Todo listo para analizar'}
          </Text>
          <Text style={styles.statusDescription}>
            {running
              ? 'El teléfono mide la conexión Wi-Fi y busca dispositivos en esta red local.'
              : analysis
                ? analysis.connected
                  ? 'Se recopilaron los datos disponibles de la conexión actual.'
                  : 'No hay una conexión activa; se muestran los datos disponibles del escaneo cercano.'
                : 'Se buscarán redes cercanas y datos de la conexión Wi-Fi actual.'}
          </Text>
        </View>

        {running ? (
          <View style={styles.progressCard}>
            <View style={styles.progressMeta}>
              <Text style={styles.progressPhase}>Progreso total · {scanPhase}</Text>
              <Text style={styles.completionPercent}>{overallProgress}%</Text>
            </View>
            <View
              accessibilityLabel={`Escaneo local al ${overallProgress} por ciento`}
              style={styles.progressTrack}>
              <View
                style={[
                  styles.runningProgressFill,
                  { width: `${overallProgress}%` as `${number}%` },
                ]}
              />
            </View>
          </View>
        ) : null}

        {analysis && !running ? (
          <View style={styles.completionCard}>
            <View style={styles.progressMeta}>
              <Text style={styles.metricLabel}>
                {analysis.connected ? 'Escaneo completado' : 'Lectura finalizada'}
              </Text>
              <Text style={styles.completionPercent}>100%</Text>
            </View>
            <View
              accessibilityLabel="Escaneo completado al 100 por ciento"
              style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>
          </View>
        ) : null}

        {analysis ? (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={styles.networkIcon}>
                <Icon name="wifi" color={colors.cyan} />
              </View>
              <View style={styles.networkCopy}>
                <Text style={styles.networkName}>
                  {analysis.connected
                    ? wifiDetails?.ssid ?? 'Conexión Wi-Fi actual'
                    : 'Sin conexión Wi-Fi'}
                </Text>
                <Text style={styles.networkSecurity}>
                  {wifiDetails?.security ?? 'Seguridad no disponible'}
                </Text>
              </View>
              {analysis.connected ? (
                <View style={styles.qualityBadge}>
                  <Text style={styles.qualityText}>{qualityLabels[analysis.signal.quality]}</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.resultGrid}>
              {[
                { label: 'BSSID', value: wifiDetails?.bssid ?? 'No disponible' },
                {
                  label: 'Canal',
                  value:
                    analysis.frequencyMhz === null
                      ? 'No disponible'
                      : getWifiChannel(analysis.frequencyMhz)?.toString() ?? 'No disponible',
                },
                {
                  label: 'Frecuencia',
                  value:
                    analysis.frequencyMhz === null
                      ? 'No disponible'
                      : `${analysis.band ?? 'Wi-Fi'} (${analysis.frequencyMhz} MHz)`,
                },
                {
                  label: 'Señal',
                  value: analysis.signal.dbm === null ? 'No disponible' : `${analysis.signal.dbm} dBm`,
                },
              ].map((metric) => (
                <View key={metric.label} style={styles.resultMetric}>
                  <Text style={styles.metricLabel}>{metric.label}</Text>
                  <Text style={styles.metricValue}>{metric.value}</Text>
                </View>
              ))}
            </View>
            {measurementNotice || analysis.recommendations.length > 0 ? (
              <View style={styles.analysisNotes}>
                {measurementNotice ? (
                  <Text style={styles.analysisNote}>{measurementNotice}</Text>
                ) : null}
                {analysis.recommendations.map((recommendation) => (
                  <Text key={recommendation} style={styles.analysisNote}>
                    - {recommendation}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          disabled={running}
          onPress={() => void startScan()}
          style={({ pressed }) => [
            styles.scanButton,
            pressed && !running && styles.pressed,
            running && styles.scanButtonDisabled,
          ]}>
          <Icon
            name={done ? 'refresh' : 'radar'}
            size={20}
            color={colors.background}
          />
          <Text style={styles.scanButtonText}>
            {running ? 'Escaneando...' : done ? 'Analizar de nuevo' : 'Analizar red'}
          </Text>
        </Pressable>

        {running ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Detener análisis"
            onPress={cancelScan}
            style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}>
            <Icon name="stop" size={18} color={colors.red} />
            <Text style={styles.cancelButtonText}>Detener análisis</Text>
          </Pressable>
        ) : null}

        {errorMessage ? (
          <View accessibilityRole="alert" style={styles.errorCard}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}
        {deviceScanError ? (
          <View accessibilityRole="alert" style={styles.errorCard}>
            <Text style={styles.errorText}>No se pudieron buscar dispositivos: {deviceScanError}</Text>
          </View>
        ) : null}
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
    gap: 18,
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
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarStage: {
    height: 264,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 3,
  },
  radarGraphic: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarImage: {
    ...StyleSheet.absoluteFill,
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.45)',
    backgroundColor: colors.panel,
  },
  radarImageOverlay: {
    backgroundColor: 'rgba(4, 17, 32, 0.23)',
  },
  radarCrosshairVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(84, 210, 255, 0.2)',
  },
  radarCrosshairHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(84, 210, 255, 0.2)',
  },
  radarStageRunning: {
    opacity: 0.96,
  },
  radarRing: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.2)',
  },
  outerRing: {
    width: 194,
    height: 194,
    transform: [{ translateX: -97 }, { translateY: -97 }],
  },
  middleRing: {
    width: 140,
    height: 140,
    borderColor: 'rgba(84, 210, 255, 0.27)',
    transform: [{ translateX: -70 }, { translateY: -70 }],
  },
  radarCore: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#078de0',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.cyan,
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 5,
  },
  status: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  statusTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
  },
  statusDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  progressCard: {
    gap: 2,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  completionCard: {
    padding: 15,
    borderRadius: 18,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  progressMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  completionPercent: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: '700',
  },
  progressPhase: {
    flex: 1,
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
  progressTrack: {
    height: 7,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: 'rgba(84, 210, 255, 0.12)',
  },
  runningProgressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.cyan,
  },
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.cyan,
  },
  resultCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  networkIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  networkCopy: {
    flex: 1,
  },
  networkName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  networkSecurity: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  qualityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
  },
  qualityText: {
    color: colors.green,
    fontSize: 10,
    fontWeight: '700',
  },
  resultGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 16,
    paddingTop: 15,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  resultMetric: {
    width: '50%',
    gap: 5,
  },
  analysisNotes: {
    gap: 8,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  analysisNote: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 11,
  },
  metricValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  scanButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors.cyan,
    marginTop: 1,
  },
  scanButtonDisabled: {
    opacity: 0.65,
  },
  scanButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '700',
  },
  cancelButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 112, 112, 0.42)',
    backgroundColor: 'rgba(255, 112, 112, 0.09)',
  },
  cancelButtonText: {
    color: colors.red,
    fontSize: 14,
    fontWeight: '700',
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 6,
  },
  privacyText: {
    flexShrink: 1,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  errorCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 112, 112, 0.35)',
    backgroundColor: 'rgba(255, 112, 112, 0.08)',
  },
  errorText: {
    color: '#ff9b9b',
    fontSize: 12,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.78,
  },
}));
