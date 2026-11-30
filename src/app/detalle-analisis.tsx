import { useLocalSearchParams, router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { getNetworkAnalysisDetail, type NetworkAnalysisDetail } from '@/services/backend';

const icons = {
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  wifi: { ios: 'wifi', android: 'wifi', web: 'wifi' },
  devices: { ios: 'laptopcomputer', android: 'devices', web: 'devices' },
  chart: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' },
  signal: { ios: 'cellularbars', android: 'signal_cellular_alt', web: 'signal_cellular_alt' },
} as const;

type IconName = keyof typeof icons;

function Icon({ name, size = 20, color = colors.text }: { name: IconName; size?: number; color?: string }) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} />;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Fecha no disponible';
  return new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text selectable style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function getStatusLabel(status: NetworkAnalysisDetail['status']) {
  if (status === 'completed') return 'Completo';
  if (status === 'failed') return 'Fallido';
  return 'Parcial';
}

export default function DetalleAnalisisScreen() {
  useAppThemeMode();
  const { analysisId } = useLocalSearchParams<{ analysisId?: string }>();
  const [analysis, setAnalysis] = useState<NetworkAnalysisDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasAnalysisId = typeof analysisId === 'string' && analysisId.length > 0;

  useEffect(() => {
    let active = true;
    if (!hasAnalysisId) {
      return () => {
        active = false;
      };
    }

    getNetworkAnalysisDetail(analysisId)
      .then((response) => {
        if (!active) return;
        setAnalysis(response.analysis);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error ? error.message : 'No se pudo cargar el detalle del análisis.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [analysisId, hasAnalysisId]);

  const wifiCapture = analysis?.wifiCapture ?? null;
  const channelAnalysis = wifiCapture?.channelAnalysis ?? null;
  const currentConnection = wifiCapture?.currentConnection ?? null;
  const connectedNetwork = wifiCapture?.networks.find(
    (network) => network.bssid && network.bssid === currentConnection?.bssid,
  );
  const errors = analysis
    ? Object.entries(analysis.errors).filter((entry): entry is [string, string] => Boolean(entry[1]))
    : [];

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

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver al historial"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <Icon name="back" color={colors.cyan} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>DETALLE DEL ANALISIS</Text>
            <Text style={styles.title}>Análisis de red</Text>
          </View>
        </View>

        {loading && hasAnalysisId ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={colors.cyan} />
            <Text style={styles.stateTitle}>Cargando análisis...</Text>
          </View>
        ) : null}

        {!analysis && (!loading || !hasAnalysisId) ? (
          <View accessibilityRole="alert" style={styles.stateCard}>
            <Icon name="warning" size={26} color={colors.yellow} />
            <Text style={styles.stateTitle}>No se pudo abrir este análisis</Text>
            <Text style={styles.stateDescription}>
              {errorMessage ?? 'No se recibió un identificador de análisis válido.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.back()}
              style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
              <Text style={styles.actionButtonText}>Volver al historial</Text>
            </Pressable>
          </View>
        ) : null}

        {analysis ? (
          <>
            <View style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <View style={styles.summaryIcon}>
                  <Icon name="chart" color={colors.cyan} />
                </View>
                <View style={styles.summaryCopy}>
                  <Text style={styles.summaryTitle}>{formatDate(analysis.completedAt)}</Text>
                  <Text style={styles.summarySubtitle}>Iniciado: {formatDate(analysis.startedAt)}</Text>
                </View>
                <View style={[styles.statusBadge, analysis.status !== 'completed' && styles.statusBadgePartial]}>
                  <Text style={styles.statusBadgeText}>{getStatusLabel(analysis.status)}</Text>
                </View>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryCounts}>
                <Text style={styles.summaryCount}>{wifiCapture?.networkCount ?? 0} redes WiFi</Text>
                <Text style={styles.countSeparator}>·</Text>
                <Text style={styles.summaryCount}>{analysis.deviceScan.deviceCount} dispositivos</Text>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIcon}>
                  <Icon name="wifi" color={colors.cyan} />
                </View>
                <View style={styles.sectionHeaderCopy}>
                  <Text style={styles.sectionTitle}>Análisis WiFi y canales</Text>
                  <Text style={styles.sectionSubtitle}>
                    {wifiCapture ? `Estado: ${analysis.wifiStatus}` : 'No se guardó una captura WiFi'}
                  </Text>
                </View>
              </View>

              {wifiCapture ? (
                <>
                  <View style={styles.infoGrid}>
                    <InfoRow label="Canal actual" value={currentConnection?.channel?.toString() ?? 'No disponible'} />
                    <InfoRow label="Canal recomendado" value={channelAnalysis?.recommendedChannel?.toString() ?? 'No disponible'} />
                    <InfoRow label="Red conectada" value={connectedNetwork?.ssid ?? 'No disponible'} />
                    <InfoRow label="Frecuencia" value={currentConnection?.frequencyMhz ? `${currentConnection.frequencyMhz} MHz` : 'No disponible'} />
                  </View>

                  {wifiCapture.networks.length > 0 ? (
                    <View style={styles.listSection}>
                      <Text style={styles.listTitle}>Redes encontradas ({wifiCapture.networks.length})</Text>
                      {wifiCapture.networks.map((network, index) => (
                        <View key={`${network.bssid ?? network.ssid ?? 'network'}-${network.frequencyMhz}-${index}`} style={styles.resultItem}>
                          <View style={styles.resultItemHeader}>
                            <Text numberOfLines={1} style={styles.resultName}>{network.ssid || 'SSID oculto'}</Text>
                            <Text style={styles.resultChannel}>{network.channel === null ? 'Canal —' : `Canal ${network.channel}`}</Text>
                          </View>
                          <Text selectable style={styles.resultMeta}>{network.bssid ?? 'BSSID no disponible'} · {network.band}</Text>
                          <View style={styles.resultFacts}>
                            <Text style={styles.resultFact}>{network.frequencyMhz} MHz</Text>
                            <Text style={styles.resultFact}>{network.signalDbm} dBm</Text>
                            <Text style={styles.resultFact}>{network.security ?? 'Seguridad no disponible'}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={styles.emptyInline}>No se detectaron puntos de acceso WiFi en esta captura.</Text>
                  )}
                </>
              ) : null}
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIcon}>
                  <Icon name="devices" color={colors.cyan} />
                </View>
                <View style={styles.sectionHeaderCopy}>
                  <Text style={styles.sectionTitle}>Dispositivos detectados</Text>
                  <Text style={styles.sectionSubtitle}>
                    {analysis.deviceScan.deviceCount} encontrados · estado: {analysis.deviceStatus}
                  </Text>
                </View>
              </View>

              {analysis.deviceScan.devices.length > 0 ? (
                <View style={styles.listSection}>
                  {analysis.deviceScan.devices.map((device) => (
                    <View key={device.ip} style={styles.resultItem}>
                      <View style={styles.resultItemHeader}>
                        <Text numberOfLines={1} style={styles.resultName}>{device.name}</Text>
                        {device.isGateway ? <Text style={styles.gatewayBadge}>Router</Text> : null}
                      </View>
                      <Text selectable style={styles.resultMeta}>{device.ip}</Text>
                      <Text style={styles.resultFact}>
                        {device.ports.length > 0
                          ? `Puertos detectados: ${device.ports.join(', ')}`
                          : 'No se detectaron puertos de la lista analizada'}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyInline}>
                  No se detectaron dispositivos o el escaneo LAN no pudo completarse.
                </Text>
              )}
            </View>

            {errors.length > 0 ? (
              <View style={styles.warningCard}>
                <Icon name="warning" color={colors.yellow} />
                <View style={styles.warningCopy}>
                  <Text style={styles.warningTitle}>Resultado parcial</Text>
                  {errors.map(([source, message]) => (
                    <Text key={source} style={styles.warningText}>
                      {source === 'wifi' ? 'WiFi' : 'Dispositivos'}: {message}
                    </Text>
                  ))}
                </View>
              </View>
            ) : null}
          </>
        ) : null}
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
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 32, gap: 16 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 2 },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel },
  headerCopy: { flex: 1 },
  eyebrow: { color: colors.cyan, fontSize: 10, fontWeight: '700', letterSpacing: 1.1 },
  title: { color: colors.text, fontSize: 23, fontWeight: '700', letterSpacing: -0.5, marginTop: 5 },
  summaryCard: { padding: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, gap: 14 },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  summaryIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  summaryCopy: { flex: 1, minWidth: 0 },
  summaryTitle: { color: colors.text, fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  summarySubtitle: { color: colors.muted, fontSize: 10, marginTop: 5 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, backgroundColor: 'rgba(87, 223, 161, 0.12)' },
  statusBadgePartial: { backgroundColor: 'rgba(255, 200, 107, 0.12)' },
  statusBadgeText: { color: colors.green, fontSize: 9, fontWeight: '700' },
  summaryDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  summaryCounts: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  summaryCount: { color: colors.text, fontSize: 11, fontWeight: '600' },
  countSeparator: { color: colors.muted },
  sectionCard: { padding: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, gap: 15 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  sectionIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(84, 210, 255, 0.1)' },
  sectionHeaderCopy: { flex: 1 },
  sectionTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  sectionSubtitle: { color: colors.muted, fontSize: 10, marginTop: 4 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 },
  infoRow: { width: '50%', paddingRight: 8, gap: 4 },
  infoLabel: { color: colors.muted, fontSize: 10 },
  infoValue: { color: colors.text, fontSize: 12, fontWeight: '600' },
  listSection: { gap: 9 },
  listTitle: { color: colors.text, fontSize: 12, fontWeight: '700', marginBottom: 2 },
  resultItem: { padding: 12, borderRadius: 15, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, gap: 7 },
  resultItemHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  resultName: { flex: 1, color: colors.text, fontSize: 12, fontWeight: '700' },
  resultChannel: { color: colors.cyan, fontSize: 10, fontWeight: '700' },
  resultMeta: { color: colors.muted, fontSize: 10 },
  resultFacts: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  resultFact: { color: colors.muted, fontSize: 10 },
  gatewayBadge: { color: colors.green, fontSize: 9, fontWeight: '700' },
  emptyInline: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  warningCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: 17, borderWidth: 1, borderColor: 'rgba(255, 200, 107, 0.2)', backgroundColor: 'rgba(255, 200, 107, 0.06)' },
  warningCopy: { flex: 1, gap: 5 },
  warningTitle: { color: colors.text, fontSize: 12, fontWeight: '700' },
  warningText: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  stateCard: { minHeight: 180, alignItems: 'center', justifyContent: 'center', padding: 22, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel, gap: 12 },
  stateTitle: { color: colors.text, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  stateDescription: { color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: 'center' },
  actionButton: { marginTop: 4, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 13, backgroundColor: colors.cyan },
  actionButtonText: { color: colors.background, fontSize: 11, fontWeight: '700' },
  pressed: { opacity: 0.75 },
}));
