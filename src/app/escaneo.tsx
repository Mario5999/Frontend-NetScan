import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const colors = {
  background: '#071628',
  panel: '#0d2238',
  border: 'rgba(99, 155, 194, 0.2)',
  cyan: '#54d2ff',
  text: '#edf7ff',
  muted: '#8da5bd',
  green: '#57dfa1',
};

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
  const [progress, setProgress] = useState(0);
  const running = progress > 0 && progress < 100;
  const done = progress === 100;

  useEffect(() => {
    if (!running) {
      return;
    }

    const timer = setTimeout(() => {
      setProgress((current) => Math.min(current + 20, 100));
    }, 400);

    return () => clearTimeout(timer);
  }, [progress, running]);

  const startScan = () => setProgress(1);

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
            {done
              ? 'Análisis completado'
              : running
                ? 'Analizando tu red...'
                : 'Todo listo para analizar'}
          </Text>
          <Text style={styles.statusDescription}>
            {done
              ? 'Tu red está protegida y funcionando correctamente.'
              : running
                ? 'Buscando dispositivos, interferencias y riesgos.'
                : 'Revisa el rendimiento y la seguridad en segundos.'}
          </Text>
        </View>

        {running || done ? (
          <View style={styles.progressCard}>
            <View style={styles.progressMeta}>
              <Text style={styles.progressLabel}>
                {done ? 'Completado' : 'Escaneando dispositivos'}
              </Text>
              <Text style={styles.progressValue}>{progress}%</Text>
            </View>
            <View
              accessibilityLabel={`Progreso del escaneo: ${progress}%`}
              style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
          </View>
        ) : null}

        {done ? (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={styles.networkIcon}>
                <Icon name="wifi" color={colors.cyan} />
              </View>
              <View style={styles.networkCopy}>
                <Text style={styles.networkName}>Casa_5G</Text>
                <Text style={styles.networkSecurity}>WPA3 · Red segura</Text>
              </View>
              <View style={styles.qualityBadge}>
                <Text style={styles.qualityText}>Excelente</Text>
              </View>
            </View>
            <View style={styles.resultGrid}>
              <View style={styles.resultMetric}>
                <Text style={styles.metricLabel}>BSSID</Text>
                <Text style={styles.metricValue}>A4:2B:8C:91:07:FE</Text>
              </View>
              <View style={styles.resultMetric}>
                <Text style={styles.metricLabel}>Canal</Text>
                <Text style={styles.metricValue}>6</Text>
              </View>
              <View style={styles.resultMetric}>
                <Text style={styles.metricLabel}>Frecuencia</Text>
                <Text style={styles.metricValue}>5 GHz</Text>
              </View>
              <View style={styles.resultMetric}>
                <Text style={styles.metricLabel}>Señal</Text>
                <Text style={styles.metricValue}>-42 dBm</Text>
              </View>
            </View>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          disabled={running}
          onPress={startScan}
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

        {!running && !done ? (
          <View style={styles.privacyNote}>
            <Icon name="shield" size={18} color={colors.green} />
            <Text style={styles.privacyText}>
              El análisis es privado. Ningún dato sale de tu dispositivo.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
  progressValue: {
    color: colors.cyan,
    fontSize: 13,
    fontWeight: '700',
  },
  progressTrack: {
    height: 7,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: 'rgba(141, 165, 189, 0.16)',
  },
  progressFill: {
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
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
  },
  qualityText: {
    color: colors.green,
    fontSize: 10,
    fontWeight: '600',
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
  pressed: {
    opacity: 0.78,
  },
});
