import { router, useFocusEffect } from 'expo-router';
import { ThemedStatusBar as StatusBar } from '@/components/themed-status-bar';
import { SymbolView } from 'expo-symbols';
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useProfile } from '@/hooks/use-profile';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { useCallback, useState } from 'react';
import { getInicio } from '@/services/backend';
import type { WifiChannelCache } from '@/services/backend';
import { useNetworkAnalysis } from '@/contexts/network-analysis';
import { preferNewestWifiCache } from '@/services/wifi-analysis';

const icons = {
  wifi: { ios: 'wifi', android: 'wifi', web: 'wifi' },
  bell: { ios: 'bell', android: 'notifications', web: 'notifications' },
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  devices: { ios: 'desktopcomputer', android: 'devices', web: 'devices' },
  shield: { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  chart: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' },
  warning: {
    ios: 'exclamationmark.triangle',
    android: 'warning',
    web: 'warning',
  },
  radar: {
    ios: 'dot.radiowaves.left.and.right',
    android: 'wifi_tethering',
    web: 'wifi_tethering',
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

function SectionHeading({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeading}>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {action && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.textAction, pressed && styles.pressed]}>
          <Text style={styles.textActionLabel}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function NetworkStatusBadge({ connected }: { connected: boolean }) {
  return (
    <View style={[styles.statusBadge, !connected && styles.disconnectedBadge]}>
      <View style={[styles.statusDot, !connected && styles.disconnectedDot]} />
      <Text style={[styles.statusBadgeText, !connected && styles.disconnectedText]}>
        {connected ? 'Conectada' : 'Sin conexión'}
      </Text>
    </View>
  );
}

function formatSavedAt(savedAt: string | null): string | null {
  if (!savedAt) return null;
  const date = new Date(savedAt);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function InicioScreen() {
  useAppThemeMode();
  const profile = useProfile();
  const { latestWifiChannelCache } = useNetworkAnalysis();
  const [snapshot, setSnapshot] = useState<WifiChannelCache | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (latestWifiChannelCache) {
        setSnapshot(latestWifiChannelCache);
        setErrorMessage(null);
        setLoading(false);
      }
      getInicio()
        .then((result) => {
          if (!active) return;
          setSnapshot(preferNewestWifiCache(latestWifiChannelCache, result));
          setErrorMessage(null);
        })
        .catch((error: unknown) => {
          if (active && !latestWifiChannelCache) {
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
    }, [latestWifiChannelCache]),
  );
  const currentBssid = snapshot?.currentConnection?.bssid ?? null;
  const currentNetwork =
    currentBssid === null
      ? null
      : snapshot?.networks.find((network) => network.bssid === currentBssid) ?? null;
  const signalDbm = currentNetwork?.signalDbm ?? null;
  const savedAtLabel = formatSavedAt(snapshot?.savedAt ?? null);
  const channelAnalysis = snapshot?.channelAnalysis ?? null;
  const recommendedChannel = channelAnalysis?.recommendedChannel ?? null;
  const recommendedOverlap =
    channelAnalysis?.channels.find((item) => item.channel === recommendedChannel)
      ?.overlappingNetworkCount ?? null;
  const firstName = profile.name.trim().split(/\s+/)[0] || 'usuario';
  const hour = new Date().getHours();
  const greeting =
    hour >= 5 && hour < 12
      ? 'Buenos días'
      : hour >= 12 && hour < 19
        ? 'Buenas tardes'
        : 'Buenas noches';
  const date = new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
    .format(new Date())
    .toLocaleUpperCase('es-MX');

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}, {firstName}</Text>
            <Text style={styles.date}>{date}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver alertas"
            onPress={() => router.navigate('/alertas')}
            style={({ pressed }) => [styles.alertButton, pressed && styles.pressed]}>
            <Icon name="bell" color={colors.cyan} />
          </Pressable>
        </View>

        {errorMessage ? (
          <View accessibilityRole="alert" style={styles.noticeCard}>
            <Text style={styles.noticeText}>{errorMessage}</Text>
          </View>
        ) : null}
        {loading && !snapshot ? (
          <View style={styles.noticeCard}>
            <ActivityIndicator size="small" color={colors.cyan} />
            <Text style={styles.noticeText}>Cargando el último escaneo guardado...</Text>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/detalles-red')}
          style={({ pressed }) => [styles.networkCard, pressed && styles.pressed]}>
          <Image
            source={require('../../istockphoto-2084953046-612x612.jpg')}
            contentFit="cover"
            style={StyleSheet.absoluteFill}
          />
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.networkOverlay]}
          />
          <View style={styles.networkTop}>
            <View style={styles.wifiIcon}>
              <Icon name="wifi" size={23} color={colors.cyan} />
            </View>
            <View style={styles.networkTitle}>
              <Text style={styles.eyebrow}>RED ACTUAL</Text>
              <Text style={styles.networkName}>
                {currentNetwork?.ssid ??
                  (snapshot?.connected
                    ? 'SSID no disponible'
                    : snapshot?.savedAt
                      ? 'Sin conexión Wi-Fi'
                      : 'Sin escaneo guardado')}
              </Text>
            </View>
            {snapshot?.savedAt ? (
              <NetworkStatusBadge connected={snapshot.connected} />
            ) : null}
          </View>

          <View style={styles.signalRow}>
            <View>
              <Text style={styles.metricLabel}>Intensidad de señal</Text>
              <Text style={styles.signalQuality}>
                {signalDbm === null ? 'No disponible' : `${signalDbm} dBm`}
              </Text>
            </View>
          </View>

          <View style={styles.metrics}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Canal</Text>
              <Text style={styles.metricValue}>
                {snapshot?.currentConnection?.channel ?? 'No disponible'}
              </Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Frecuencia</Text>
              <Text style={styles.metricValue}>
                {snapshot?.currentConnection?.band ?? 'No disponible'}
              </Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Seguridad</Text>
              <Text style={styles.metricValue}>
                {currentNetwork?.security ?? 'No disponible'}
              </Text>
            </View>
          </View>

          <View style={styles.detailsLink}>
            <Text style={styles.detailsLinkText}>Ver detalles de la red</Text>
            <Icon name="chevron" size={16} color={colors.cyan} />
          </View>
        </Pressable>

        <SectionHeading
          title="Estado de tu red"
          subtitle={
            savedAtLabel ? `Último escaneo: ${savedAtLabel}` : 'Sin escaneo guardado'
          }
          action="Actualizar"
          onAction={() => router.navigate('/escaneo')}
        />
        <View style={styles.statsGrid}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate('/dispositivos')}
            style={({ pressed }) => [styles.statCard, pressed && styles.pressed]}>
            <View style={[styles.statIcon, styles.blueIcon]}>
              <Icon name="devices" color={colors.cyan} />
            </View>
            <Text style={styles.statNumber}>—</Text>
            <Text style={styles.statLabel}>Dispositivos LAN</Text>
            <View style={styles.statFoot}>
              <Text style={styles.unavailableText}>Descubrimiento pendiente</Text>
            </View>
          </Pressable>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.blueIcon]}>
              <Icon name="shield" color={colors.cyan} />
            </View>
            <Text style={[styles.statNumber, styles.securityValue]}>
              {currentNetwork?.security ?? 'No disponible'}
            </Text>
            <Text style={styles.statLabel}>Cifrado detectado</Text>
            <View style={styles.statFoot}>
              <Text style={styles.unavailableText}>
                {currentNetwork?.security
                  ? 'No es una auditoría de seguridad'
                  : 'Dato no disponible'}
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/canales')}
          style={({ pressed }) => [styles.recommendation, pressed && styles.pressed]}>
          <View style={styles.recommendationHeader}>
            <View style={[styles.statIcon, styles.amberIcon]}>
              <Icon name="chart" color={colors.amber} />
            </View>
            <View style={styles.recommendationTitle}>
              <Text style={styles.recommendationKicker}>RECOMENDACIÓN</Text>
              <Text style={styles.recommendationHeading}>
                {recommendedChannel === null
                  ? 'Sin recomendación disponible'
                  : 'Canal con menos solapamiento'}
              </Text>
            </View>
            <Icon name="chevron" size={16} color={colors.muted} />
          </View>
          {recommendedChannel === null ? (
            <Text style={styles.recommendationCopy}>
              {snapshot?.savedAt
                ? 'El último escaneo no encontró suficientes redes de 2.4 GHz para recomendar un canal.'
                : 'Analiza tu red para generar una recomendación basada en redes detectadas.'}
            </Text>
          ) : (
            <>
              <Text style={styles.recommendationCopy}>
                El escaneo observó {recommendedOverlap ?? 0} redes solapadas en el canal{' '}
                {recommendedChannel}. La medición no garantiza cambios en el rendimiento.
              </Text>
              <View style={styles.channelSwap}>
                <View>
                  <Text style={styles.metricLabel}>Canal actual</Text>
                  <Text style={styles.channelValue}>
                    {channelAnalysis?.currentChannel ?? 'No disponible'}
                  </Text>
                </View>
                <Text style={styles.swapArrow}>→</Text>
                <View>
                  <Text style={styles.metricLabel}>Menos solapamiento</Text>
                  <Text style={[styles.channelValue, styles.recommendedChannel]}>
                    {recommendedChannel}
                  </Text>
                </View>
              </View>
            </>
          )}
        </Pressable>

        <SectionHeading
          title="Actividad reciente"
          action="Ver historial"
          onAction={() => router.navigate('/historial-escaneos')}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/historial-escaneos')}
          style={({ pressed }) => [styles.activityCard, pressed && styles.pressed]}>
          <View style={styles.warningIcon}>
            <Icon name="radar" size={19} color={colors.cyan} />
          </View>
          <View style={styles.activityCopy}>
            <Text style={styles.activityTitle}>
              {snapshot?.savedAt ? 'Último escaneo guardado' : 'Todavía no hay escaneos'}
            </Text>
            <Text style={styles.activitySubtitle}>
              {snapshot?.savedAt
                ? `${snapshot.networkCount} redes detectadas · ${savedAtLabel ?? 'fecha no disponible'}`
                : 'Analiza la red para guardar una captura real.'}
            </Text>
          </View>
          <Icon name="chevron" size={16} color={colors.muted} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/escaneo')}
          style={({ pressed }) => [styles.scanButton, pressed && styles.pressed]}>
          <Icon name="radar" size={20} color={colors.background} />
          <Text style={styles.scanButtonText}>Analizar red ahora</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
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
    marginBottom: 2,
  },
  greeting: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  date: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.1,
    marginTop: 6,
  },
  alertButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  noticeText: {
    flex: 1,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  networkCard: {
    position: 'relative',
    overflow: 'hidden',
    padding: 18,
    borderRadius: 23,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  networkOverlay: {
    backgroundColor: colors.imageOverlay,
  },
  networkTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wifiIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkTitle: {
    flex: 1,
    marginLeft: 12,
  },
  eyebrow: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  networkName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 3,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
  },
  disconnectedBadge: {
    backgroundColor: 'rgba(255, 193, 107, 0.1)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  statusBadgeText: {
    color: colors.green,
    fontSize: 11,
    fontWeight: '600',
  },
  disconnectedDot: {
    backgroundColor: colors.amber,
  },
  disconnectedText: {
    color: colors.amber,
  },
  signalRow: {
    marginTop: 23,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 12,
  },
  signalQuality: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 5,
  },
  metrics: {
    flexDirection: 'row',
    marginTop: 19,
    paddingTop: 15,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  metric: {
    flex: 1,
    gap: 5,
  },
  metricValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  detailsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 17,
  },
  detailsLinkText: {
    color: colors.cyan,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 34,
    marginTop: 2,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  textAction: {
    paddingVertical: 8,
    paddingHorizontal: 2,
  },
  textActionLabel: {
    color: colors.cyan,
    fontSize: 12,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minHeight: 164,
    padding: 14,
    borderRadius: 19,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blueIcon: {
    backgroundColor: 'rgba(84, 210, 255, 0.12)',
  },
  greenIcon: {
    backgroundColor: 'rgba(87, 223, 161, 0.12)',
  },
  amberIcon: {
    backgroundColor: 'rgba(255, 193, 107, 0.12)',
  },
  statNumber: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    marginTop: 12,
  },
  securityValue: {
    fontSize: 14,
    lineHeight: 20,
  },
  statLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
  },
  statFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 11,
  },
  unavailableText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
  },
  recommendation: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  recommendationTitle: {
    flex: 1,
  },
  recommendationKicker: {
    color: colors.amber,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  recommendationHeading: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 3,
  },
  recommendationCopy: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
  },
  channelSwap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  channelValue: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '700',
    marginTop: 3,
  },
  recommendedChannel: {
    color: colors.green,
  },
  swapArrow: {
    color: colors.muted,
    fontSize: 19,
    marginTop: 12,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 70,
    padding: 13,
    borderRadius: 17,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  warningIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(84, 210, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityCopy: {
    flex: 1,
  },
  activityTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  activitySubtitle: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 5,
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
  scanButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
}));
