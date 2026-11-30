import { useEffect, useState } from 'react';
import { SymbolView } from 'expo-symbols';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { useNetworkAnalysis } from '@/contexts/network-analysis';
import { getWifiBand, getWifiChannel, type DetectedWifiNetwork } from '@/services/wifi-scan';
import { getWifiChannelCache, type WifiChannelCache } from '@/services/backend';
import { preferNewestWifiCache } from '@/services/wifi-analysis';

const candidateChannels24Ghz = [1, 6, 11] as const;
type WifiBand = '2.4 GHz' | '5 GHz';

type ChannelScore = {
  channel: number;
  overlappingNetworks: number;
};

function getChannelScores(
  networks: DetectedWifiNetwork[],
  connectedBssid: string | null,
  band: WifiBand,
  currentChannel: number | null,
): ChannelScore[] {
  const networksOnBand = networks.filter(
    (network) =>
      network.band === band &&
      network.channel !== null &&
      network.bssid !== connectedBssid,
  );

  const candidateChannels =
    band === '2.4 GHz'
      ? [...candidateChannels24Ghz]
      : Array.from(
          new Set([
            ...networks
              .flatMap((network) =>
                network.band === band && network.channel !== null
                  ? [network.channel]
                  : [],
              ),
            ...(currentChannel === null ? [] : [currentChannel]),
          ]),
        ).sort((left, right) => left - right);

  return candidateChannels.map((channel) => ({
    channel,
    overlappingNetworks: networksOnBand.filter(
      (network) =>
        network.channel !== null &&
        (band === '2.4 GHz'
          ? Math.abs(network.channel - channel) < 5
          : network.channel === channel),
    ).length,
  }));
}

function getScanErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const normalized = message.toLowerCase();

  if (normalized.includes('location service is turned off')) {
    return 'Activa los servicios de ubicación de Android para buscar redes Wi-Fi.';
  }
  if (normalized.includes('couldnotscan') || normalized.includes('scan throttled')) {
    return 'Android limitó temporalmente los escaneos Wi-Fi. Espera un momento y vuelve a intentarlo.';
  }
  return message || 'No se pudieron obtener redes Wi-Fi cercanas.';
}

export default function CanalesScreen() {
  useAppThemeMode();
  const {
    isAnalysisRunning,
    completedAnalysisCount,
    latestWifiChannelCache,
  } = useNetworkAnalysis();
  const [cache, setCache] = useState<WifiChannelCache | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedBand, setSelectedBand] = useState<WifiBand>('2.4 GHz');
  const [bandMenuOpen, setBandMenuOpen] = useState(false);
  const displayedCache = latestWifiChannelCache?.savedAt
    ? cache
      ? preferNewestWifiCache(latestWifiChannelCache, cache)
      : latestWifiChannelCache
    : cache;
  const hasScanned = Boolean(displayedCache?.savedAt);
  const networks = displayedCache?.networks ?? [];
  const connectedBssid = displayedCache?.currentConnection?.bssid ?? null;
  const connectedFrequency = displayedCache?.currentConnection?.frequencyMhz ?? null;

  useEffect(() => {
    let active = true;
    getWifiChannelCache()
      .then((savedCache) => {
        if (!active) return;
        setErrorMessage(null);
        setCache(savedCache);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (latestWifiChannelCache?.savedAt) {
          setErrorMessage(null);
        } else {
          setErrorMessage(getScanErrorMessage(error));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [completedAnalysisCount, latestWifiChannelCache]);

  const currentChannel =
    connectedFrequency !== null && getWifiBand(connectedFrequency) === selectedBand
      ? getWifiChannel(connectedFrequency)
      : null;
  const networksOnSelectedBand = networks.filter((network) => network.band === selectedBand);
  const networksWithChannel = networksOnSelectedBand.filter((network) => network.channel !== null);
  const channelScores = getChannelScores(
    networks,
    connectedBssid,
    selectedBand,
    currentChannel,
  );
  const recommendation =
    networksWithChannel.length > 0 && channelScores.length > 0
      ? [...channelScores].sort(
          (left, right) =>
            left.overlappingNetworks - right.overlappingNetworks ||
            left.channel - right.channel,
        )[0]
      : null;
  const maxOverlap = Math.max(1, ...channelScores.map((item) => item.overlappingNetworks));
  const sortedNetworks = [...networksOnSelectedBand].sort(
    (left, right) => right.signalDbm - left.signalDbm,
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
          <View>
            <Text style={styles.eyebrow}>ESCANEO ANDROID</Text>
            <Text style={styles.title}>Análisis de canales</Text>
          </View>
        </View>

        {isAnalysisRunning ? (
          <View style={styles.analysisProgress}>
            <ActivityIndicator size="small" color={colors.cyan} />
            <Text style={styles.analysisProgressText}>
              El análisis iniciado en Escaneo sigue en curso.
            </Text>
          </View>
        ) : null}

        {hasScanned ? (
          <View style={styles.bandSelector}>
            <Text style={styles.bandSelectorLabel}>Banda analizada</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: bandMenuOpen }}
              onPress={() => setBandMenuOpen((open) => !open)}
              style={({ pressed }) => [styles.bandSelectorButton, pressed && styles.pressed]}>
              <Text style={styles.bandSelectorValue}>{selectedBand}</Text>
              <SymbolView
                name={{
                  ios: bandMenuOpen ? 'chevron.up' : 'chevron.down',
                  android: bandMenuOpen ? 'expand_less' : 'expand_more',
                  web: bandMenuOpen ? 'expand_less' : 'expand_more',
                }}
                size={18}
                tintColor={colors.cyan}
              />
            </Pressable>
            {bandMenuOpen ? (
              <View style={styles.bandMenu}>
                {(['2.4 GHz', '5 GHz'] as const).map((band) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedBand === band }}
                    key={band}
                    onPress={() => {
                      setSelectedBand(band);
                      setBandMenuOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.bandOption,
                      selectedBand === band && styles.bandOptionSelected,
                      pressed && styles.pressed,
                    ]}>
                    <Text
                      style={[
                        styles.bandOptionText,
                        selectedBand === band && styles.bandOptionTextSelected,
                      ]}>
                      {band}
                    </Text>
                    {selectedBand === band ? (
                      <SymbolView
                        name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                        size={17}
                        tintColor={colors.cyan}
                      />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        {errorMessage ? (
          <View accessibilityRole="alert" style={styles.messageCard}>
            <Text style={styles.messageTitle}>No se pudieron leer las redes Wi-Fi</Text>
            <Text style={styles.messageDescription}>{errorMessage}</Text>
          </View>
        ) : null}

        {loading && !hasScanned ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={colors.cyan} />
            <Text style={styles.emptyTitle}>Buscando redes cercanas...</Text>
            <Text style={styles.emptyDescription}>
              Android puede limitar la frecuencia de los escaneos Wi-Fi.
            </Text>
          </View>
        ) : null}

        {!loading && !hasScanned && !errorMessage ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Busca redes Wi-Fi cercanas</Text>
            <Text style={styles.emptyDescription}>
              Inicia el análisis desde la vista Escaneo para actualizar aquí los resultados disponibles.
            </Text>
          </View>
        ) : null}

        {!loading && hasScanned && networks.length === 0 && !errorMessage ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No se detectaron redes Wi-Fi</Text>
            <Text style={styles.emptyDescription}>
              Comprueba que el Wi-Fi esté activado, concede el permiso solicitado y vuelve a escanear.
              Android puede limitar la frecuencia de actualización de los resultados.
            </Text>
          </View>
        ) : null}

        {networks.length > 0 ? (
          <>
            <View style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Canal actual</Text>
                <Text style={styles.summaryValue}>
                  {currentChannel === null ? '—' : currentChannel}
                </Text>
                <Text style={styles.summaryHint}>
                  {currentChannel === null
                    ? `No disponible en ${selectedBand}`
                    : 'Conexión actual'}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>
                  {selectedBand === '2.4 GHz'
                    ? 'Menos solapamiento'
                    : 'Menos redes en el mismo canal'}
                </Text>
                <Text style={[styles.summaryValue, styles.greenText]}>
                  {recommendation?.channel ?? '—'}
                </Text>
                <Text style={styles.summaryHint}>Banda {selectedBand}</Text>
              </View>
            </View>

            {networksWithChannel.length > 0 && channelScores.length > 0 ? (
              <View style={styles.chartCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardHeaderCopy}>
                    <Text style={styles.cardTitle}>
                      {selectedBand === '2.4 GHz'
                        ? 'Redes que se solapan'
                        : 'Redes en el mismo canal'}
                    </Text>
                    <Text style={styles.cardSubtitle}>
                      {selectedBand === '2.4 GHz'
                        ? 'Conteo estimado con los puntos de acceso detectados en 2.4 GHz'
                        : 'Comparación estimada en los canales de 5 GHz detectados'}
                    </Text>
                  </View>
                </View>

                <ScrollView
                  accessibilityLabel={
                    selectedBand === '2.4 GHz'
                      ? 'Conteo de redes detectadas que se solapan en los canales 1, 6 y 11'
                      : 'Conteo de redes detectadas en los mismos canales de 5 GHz'
                  }
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={[
                    styles.barChart,
                    channelScores.length > 3 && styles.barChartScrollable,
                  ]}>
                  {channelScores.map((item) => {
                    const isCurrent = currentChannel === item.channel;
                    const isRecommended = recommendation?.channel === item.channel;
                    const height = `${Math.max(
                      item.overlappingNetworks > 0 ? 8 : 3,
                      (item.overlappingNetworks / maxOverlap) * 100,
                    )}%` as `${number}%`;

                    return (
                      <View
                        key={item.channel}
                        style={[
                          styles.barColumn,
                          channelScores.length > 3 && styles.barColumnScrollable,
                        ]}>
                        <Text style={styles.barValue}>{item.overlappingNetworks}</Text>
                        <View style={styles.barTrack}>
                          <View
                            style={[
                              styles.bar,
                              isRecommended ? styles.barRecommended : styles.barOther,
                              isCurrent && styles.barCurrent,
                              { height },
                            ]}
                          />
                        </View>
                        <Text style={[styles.channelNumber, isCurrent && styles.currentChannel]}>
                          {item.channel}
                        </Text>
                      </View>
                    );
                  })}
                </ScrollView>
                <Text style={styles.chartFootnote}>
                  {selectedBand === '2.4 GHz'
                    ? 'La recomendación compara cuántas redes detectadas se solapan; no mide interferencia real ni garantiza el mejor canal.'
                    : 'En 5 GHz se cuentan redes en el mismo canal detectado; no se conoce el ancho de canal ni se mide interferencia real. Confirma que tu router admita el canal recomendado.'}
                </Text>
              </View>
            ) : (
              <View style={styles.emptyStateCompact}>
                <Text style={styles.emptyTitle}>Sin redes detectadas en {selectedBand}</Text>
                <Text style={styles.emptyDescription}>
                  No hay datos suficientes para recomendar un canal de esa banda.
                </Text>
              </View>
            )}

            {recommendation ? (
              <View style={styles.recommendCard}>
                <View style={styles.recommendIcon}>
                  <SymbolView
                    name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                    size={19}
                    tintColor={colors.green}
                  />
                </View>
                <View style={styles.recommendCopy}>
                  <Text style={styles.recommendEyebrow}>RECOMENDACIÓN BASADA EN EL ESCANEO</Text>
                  <Text style={styles.recommendTitle}>
                    {currentChannel === recommendation.channel
                      ? selectedBand === '2.4 GHz'
                        ? `Tu canal actual (${recommendation.channel}) es el menos solapado`
                        : `Tu canal actual (${recommendation.channel}) tiene menos redes en el mismo canal`
                      : `Considera el canal ${recommendation.channel}`}
                  </Text>
                  <Text style={styles.recommendDescription}>
                    {selectedBand === '2.4 GHz'
                      ? `Se detectaron ${recommendation.overlappingNetworks} ${
                          recommendation.overlappingNetworks === 1
                            ? 'red superpuesta'
                            : 'redes superpuestas'
                        } en ese canal. Confirma que tu router admita 2.4 GHz y el canal recomendado.`
                      : `Se detectaron ${recommendation.overlappingNetworks} ${
                          recommendation.overlappingNetworks === 1
                            ? 'red en el mismo canal'
                            : 'redes en el mismo canal'
                        }. La comparación solo considera los canales detectados y no mide interferencia real.`}
                  </Text>
                </View>
              </View>
            ) : null}

            <View style={styles.networkList}>
              <View style={styles.networkListHeader}>
                <Text style={styles.cardTitle}>Puntos de acceso de {selectedBand}</Text>
                <Text style={styles.networkCountText}>{sortedNetworks.length}</Text>
              </View>
              {sortedNetworks.length > 0 ? (
                sortedNetworks.map((network, index) => (
                  <View
                    key={network.bssid ?? `${network.ssid ?? 'red'}-${network.frequencyMhz}-${index}`}
                    style={styles.networkRow}>
                    <View style={styles.networkIcon}>
                      <SymbolView
                        name={{ ios: 'wifi', android: 'wifi', web: 'wifi' }}
                        size={17}
                        tintColor={colors.cyan}
                      />
                    </View>
                    <View style={styles.networkCopy}>
                      <Text numberOfLines={1} style={styles.networkName}>
                        {network.ssid ?? 'SSID oculto'}
                      </Text>
                      <Text style={styles.networkSecurity}>
                        {network.security ?? 'Seguridad no identificada'} · {network.band}
                      </Text>
                    </View>
                    <View style={styles.networkDetails}>
                      <Text style={styles.networkChannel}>
                        {network.channel === null ? 'Canal —' : `Canal ${network.channel}`}
                      </Text>
                      <Text style={styles.networkSignal}>{network.signalDbm} dBm</Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyDescription}>
                  No se detectaron puntos de acceso en {selectedBand}.
                </Text>
              )}
            </View>

            <Text style={styles.scanFootnote}>
              Resultados del escaneo Wi-Fi de Android. El sistema puede devolver resultados recientes o limitar los escaneos.
            </Text>
          </>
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
  analysisProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.cyan,
    backgroundColor: colors.panel,
  },
  analysisProgressText: {
    flex: 1,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  bandSelector: {
    zIndex: 1,
    gap: 7,
  },
  bandSelectorLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
  },
  bandSelectorButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  bandSelectorValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  bandMenu: {
    overflow: 'hidden',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  bandOption: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  bandOptionSelected: {
    backgroundColor: 'rgba(84, 210, 255, 0.08)',
  },
  bandOptionText: {
    color: colors.muted,
    fontSize: 12,
  },
  bandOptionTextSelected: {
    color: colors.cyan,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
  messageCard: {
    padding: 17,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(255, 120, 133, 0.3)',
    backgroundColor: 'rgba(255, 120, 133, 0.07)',
  },
  messageTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  messageDescription: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 7,
  },
  noticeCard: {
    padding: 13,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  noticeText: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  emptyState: {
    minHeight: 190,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    gap: 12,
  },
  emptyStateCompact: {
    alignItems: 'center',
    padding: 19,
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
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 17,
    paddingHorizontal: 13,
    borderRadius: 20,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 10,
    textAlign: 'center',
  },
  summaryValue: {
    color: colors.cyan,
    fontSize: 27,
    fontWeight: '700',
    lineHeight: 31,
  },
  greenText: {
    color: colors.green,
  },
  summaryHint: {
    color: colors.muted,
    fontSize: 9,
    textAlign: 'center',
  },
  summaryDivider: {
    width: StyleSheet.hairlineWidth,
    height: 72,
    backgroundColor: colors.border,
  },
  chartCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeaderCopy: {
    flex: 1,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  barChart: {
    height: 145,
    minWidth: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 18,
    marginTop: 18,
    paddingHorizontal: 22,
  },
  barChartScrollable: {
    minWidth: 0,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barColumnScrollable: {
    flex: 0,
    width: 40,
  },
  barValue: {
    height: 16,
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
  },
  barTrack: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: 5,
    backgroundColor: 'rgba(141, 165, 189, 0.06)',
  },
  bar: {
    width: '58%',
    minHeight: 4,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  barOther: {
    backgroundColor: colors.yellow,
  },
  barRecommended: {
    backgroundColor: colors.green,
  },
  barCurrent: {
    borderWidth: 1,
    borderColor: colors.cyan,
  },
  channelNumber: {
    marginTop: 7,
    color: colors.muted,
    fontSize: 11,
  },
  currentChannel: {
    color: colors.cyan,
    fontWeight: '700',
  },
  chartFootnote: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 13,
  },
  recommendCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(87, 223, 161, 0.2)',
    backgroundColor: 'rgba(87, 223, 161, 0.055)',
  },
  recommendIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(87, 223, 161, 0.12)',
  },
  recommendCopy: {
    flex: 1,
  },
  recommendEyebrow: {
    color: colors.green,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  recommendTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 5,
  },
  recommendDescription: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  networkList: {
    paddingHorizontal: 15,
    paddingTop: 15,
    borderRadius: 20,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  networkListHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  networkCountText: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: '700',
  },
  networkRow: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  networkIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  networkCopy: {
    flex: 1,
    minWidth: 0,
  },
  networkName: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
  networkSecurity: {
    color: colors.muted,
    fontSize: 9,
    marginTop: 4,
  },
  networkDetails: {
    alignItems: 'flex-end',
  },
  networkChannel: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '600',
  },
  networkSignal: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  scanFootnote: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    paddingHorizontal: 6,
  },
}));
