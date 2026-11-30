import { useState } from 'react';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import WifiManager from 'react-native-wifi-reborn';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import {
  analyzeWifiMeasurement,
  type WifiAnalysisResult,
} from '@/services/wifi-analysis';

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

export default function EscaneoScreen() {
  useAppThemeMode();
  const [analysis, setAnalysis] = useState<WifiAnalysisResult | null>(null);
  const [measurementNotice, setMeasurementNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const done = analysis !== null;

  const startScan = async () => {
    setRunning(true);
    setAnalysis(null);
    setMeasurementNotice(null);
    setErrorMessage(null);

    try {
      if (Platform.OS !== 'android') {
        throw new Error('La lectura de señal está habilitada primero para Android.');
      }

      const connected = await WifiManager.connectionStatus();
      const measurement: {
        connected: boolean;
        signalDbm?: number;
        frequencyMhz?: number;
      } = { connected };
      const unavailableMeasurements: string[] = [];

      if (connected) {
        const [signal, frequency] = await Promise.allSettled([
          WifiManager.getCurrentSignalStrength(),
          WifiManager.getFrequency(),
        ]);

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

        if (
          frequency.status === 'fulfilled' &&
          Number.isInteger(frequency.value) &&
          ((frequency.value >= 2400 && frequency.value <= 2500) ||
            (frequency.value >= 4900 && frequency.value <= 7125))
        ) {
          measurement.frequencyMhz = frequency.value;
        } else {
          unavailableMeasurements.push('la frecuencia');
        }
      }

      const result = await analyzeWifiMeasurement(measurement);
      setAnalysis(result);
      if (unavailableMeasurements.length > 0) {
        setMeasurementNotice(
          `Análisis parcial: no fue posible obtener ${unavailableMeasurements.join(' ni ')} en este dispositivo.`,
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No se pudo completar el análisis de la conexión Wi-Fi.',
      );
    } finally {
      setRunning(false);
    }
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
              ? 'Midiendo la conexión...'
              : analysis
                ? analysis.connected
                  ? 'Análisis completado'
                  : 'Sin conexión Wi-Fi'
                : 'Todo listo para analizar'}
          </Text>
          <Text style={styles.statusDescription}>
            {running
              ? 'Leyendo la señal y la frecuencia disponibles en este teléfono.'
              : analysis
                ? analysis.connected
                  ? 'Se analizaron las mediciones disponibles de la conexión actual.'
                  : 'Conéctate a una red Wi-Fi para poder analizarla.'
                : 'Se analizará únicamente la conexión Wi-Fi actual de este teléfono.'}
          </Text>
        </View>

        {running ? (
          <View style={styles.progressCard}>
            <ActivityIndicator size="small" color={colors.cyan} />
            <Text style={styles.progressLabel}>Obteniendo y analizando mediciones...</Text>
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
                  {analysis.connected ? 'Conexión Wi-Fi actual' : 'Sin conexión Wi-Fi'}
                </Text>
                <Text style={styles.networkSecurity}>
                  Señal: {qualityLabels[analysis.signal.quality]} · Seguridad: no evaluada
                </Text>
              </View>
            </View>
            <View style={styles.resultGrid}>
              <View style={styles.resultMetric}>
                <Text style={styles.metricLabel}>Frecuencia</Text>
                <Text style={styles.metricValue}>
                  {analysis.frequencyMhz === null
                    ? 'No disponible'
                    : `${analysis.band} (${analysis.frequencyMhz} MHz)`}
                </Text>
              </View>
              <View style={styles.resultMetric}>
                <Text style={styles.metricLabel}>Señal</Text>
                <Text style={styles.metricValue}>
                  {analysis.signal.dbm === null ? 'No disponible' : `${analysis.signal.dbm} dBm`}
                </Text>
              </View>
            </View>
            <View style={styles.analysisNotes}>
              <Text style={styles.analysisNote}>{analysis.security.message}</Text>
              {measurementNotice ? (
                <Text style={styles.analysisNote}>{measurementNotice}</Text>
              ) : null}
              {analysis.recommendations.map((recommendation) => (
                <Text key={recommendation} style={styles.analysisNote}>
                  - {recommendation}
                </Text>
              ))}
            </View>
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
            {running ? 'Analizando...' : done ? 'Analizar de nuevo' : 'Analizar red'}
          </Text>
        </Pressable>

        {errorMessage ? (
          <View accessibilityRole="alert" style={styles.errorCard}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <View style={styles.privacyNote}>
          <Icon name="shield" size={18} color={colors.green} />
          <Text style={styles.privacyText}>
            Solo se envían al backend conexión, señal y frecuencia; no el nombre ni identificadores de la red.
          </Text>
        </View>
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
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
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
  progressLabel: {
    color: colors.muted,
    fontSize: 12,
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
