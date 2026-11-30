import { themeColors as colors, createThemedStyles, useAppThemeMode } from '@/hooks/use-app-theme';
import { getHistorial, type WifiScanHistory } from '@/services/backend';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const icons = {
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  warning: {
    ios: 'exclamationmark.triangle',
    android: 'warning',
    web: 'warning',
  },
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  chart: { ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' },
} as const;

type IconName = keyof typeof icons;

function Icon({
  name,
  size = 18,
  color = colors.text,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}

function formatSavedAt(savedAt: string): string {
  const date = new Date(savedAt);
  if (Number.isNaN(date.getTime())) return 'Fecha no disponible';
  return new Intl.DateTimeFormat('es-MX', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function HistorialEscaneosScreen() {
  useAppThemeMode();
  const [data, setData] = useState<WifiScanHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getHistorial()
        .then((result) => {
          if (!active) return;
          setData(result);
          setErrorMessage(null);
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error ? error.message : 'No se pudo cargar el último escaneo.',
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, []),
  );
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <Icon name="back" color={colors.cyan} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>
              {data?.savedAnalysisCount ?? data?.savedScanCount ?? 0} ANALISIS GUARDADOS
            </Text>
            <Text style={styles.title}>Historial</Text>
          </View>
        </View>

        <View style={styles.scoreCard}>
          <View style={styles.scoreRing}>
            <View style={styles.scoreInner}>
              <Text style={styles.scoreValue}>
                {data?.savedAnalysisCount ?? data?.savedScanCount ?? 0}
              </Text>
            </View>
          </View>
          <View style={styles.scoreCopy}>
            <View style={styles.goodBadge}>
              <Text style={styles.goodBadgeText}>Último escaneo</Text>
            </View>
            <Text style={styles.scoreTitle}>
              {data?.scans[0] ? 'Analisis guardado' : 'Todavía no hay capturas'}
            </Text>
            <Text style={styles.scoreDescription}>Se muestran los analisis mas recientes de esta cuenta.</Text>
          </View>
        </View>

        {errorMessage ? (
          <View accessibilityRole="alert" style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No se pudo cargar el historial</Text>
            <Text style={styles.emptyDescription}>{errorMessage}</Text>
          </View>
        ) : null}
        {loading && !data ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={colors.cyan} />
            <Text style={styles.emptyTitle}>Cargando escaneos guardados...</Text>
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Actividad reciente</Text>
            <Text style={styles.sectionSubtitle}>Analisis guardados en tu cuenta</Text>
          </View>
        </View>

        <View style={styles.timeline}>
          {(data?.scans ?? []).map((scan, index) => (
            <View key={scan.id} style={styles.historyRow}>
              <View style={styles.timelineTrack}>
                <View style={styles.timelineDot}>
                  <Icon name="check" size={14} color={colors.green} />
                </View>
                {index < (data?.scans.length ?? 0) - 1 ? (
                  <View style={styles.timelineLine} />
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Ver detalle del análisis del ${formatSavedAt(scan.savedAt)}`}
                accessibilityState={{ disabled: scan.status === 'legacy' }}
                disabled={scan.status === 'legacy'}
                onPress={() =>
                  router.push({
                    pathname: '/detalle-analisis',
                    params: { analysisId: scan.id },
                  })
                }
                style={({ pressed }) => [styles.historyCard, pressed && styles.pressed]}>
                <View style={styles.historyMain}>
                  <Text style={styles.historyDate}>{formatSavedAt(scan.savedAt)}</Text>
                  <Text style={styles.historyDetails}>
                    {scan.recommendedChannel === null
                      ? 'Canal recomendado: no disponible'
                      : `Canal recomendado: ${scan.recommendedChannel}`}
                    {' · '}{scan.deviceCount} dispositivos{' · '}{scan.networkCount} redes WiFi
                  </Text>
                  {scan.devices.slice(0, 2).map((device) => (
                    <Text key={`${scan.id}-${device.ip}`} style={styles.historyDetails}>
                      • {device.ip}{device.ports.length > 0 ? ` (puertos ${device.ports.join(', ')})` : ''}
                    </Text>
                  ))}
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>
                    {scan.status === 'completed'
                      ? 'Completo'
                      : scan.status === 'legacy'
                        ? 'Anterior'
                        : scan.status === 'failed'
                          ? 'Fallido'
                          : 'Parcial'}
                  </Text>
                </View>
                {scan.status !== 'legacy' ? (
                  <Icon name="chevron" size={16} color={colors.muted} />
                ) : null}
              </Pressable>
            </View>
          ))}
        </View>
        {!loading && !errorMessage && data?.scans.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No hay escaneos guardados</Text>
            <Text style={styles.emptyDescription}>
              Inicia un análisis desde Android para guardar una captura real.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate('/escaneo')}
              style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
              <Text style={styles.retryText}>Analizar red</Text>
            </Pressable>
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
    paddingBottom: 30,
    gap: 22,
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
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    color: colors.cyan,
    fontSize: 9,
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
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  scoreRing: {
    width: 94,
    height: 94,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 47,
    borderWidth: 4,
    borderColor: colors.cyan,
    backgroundColor: 'rgba(84, 210, 255, 0.07)',
  },
  scoreInner: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  scoreValue: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '800',
  },
  scoreCopy: {
    flex: 1,
    gap: 7,
  },
  goodBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(84, 210, 255, 0.11)',
  },
  goodBadgeText: {
    color: colors.cyan,
    fontSize: 9,
    fontWeight: '700',
  },
  scoreTitle: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  scoreDescription: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  timeline: {
    gap: 0,
  },
  emptyState: {
    alignItems: 'center',
    gap: 10,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: colors.cyan,
    marginTop: 4,
  },
  retryText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: '700',
  },
  historyRow: {
    minHeight: 83,
    flexDirection: 'row',
    gap: 12,
  },
  timelineTrack: {
    width: 28,
    alignItems: 'center',
  },
  timelineDot: {
    zIndex: 1,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(87, 223, 161, 0.24)',
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
  },
  timelineDotWarning: {
    borderColor: 'rgba(255, 200, 107, 0.25)',
    backgroundColor: 'rgba(255, 200, 107, 0.1)',
  },
  timelineLine: {
    position: 'absolute',
    top: 28,
    bottom: -1,
    width: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  historyCard: {
    flex: 1,
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  historyMain: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  historyDate: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  historyDetails: {
    color: colors.muted,
    fontSize: 9,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 11,
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
  },
  statusBadgeWarning: {
    backgroundColor: 'rgba(255, 200, 107, 0.1)',
  },
  statusText: {
    color: colors.green,
    fontSize: 8,
    fontWeight: '600',
  },
  statusTextWarning: {
    color: colors.yellow,
  },
  pressed: {
    opacity: 0.75,
  },
}));
