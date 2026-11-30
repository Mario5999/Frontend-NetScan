import { router } from 'expo-router';
import { ThemedStatusBar as StatusBar } from '@/components/themed-status-bar';
import { SymbolView } from 'expo-symbols';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useProfile } from '@/hooks/use-profile';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { useEffect, useState } from 'react';
import { getInicio } from '@/services/backend';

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

function NetworkStatusBadge() {
  return (
    <View style={styles.statusBadge}>
      <View style={styles.statusDot} />
      <Text style={styles.statusBadgeText}>Conectada</Text>
    </View>
  );
}

export default function InicioScreen() {
  useAppThemeMode();
  const profile = useProfile();
  const [inicio, setInicio] = useState<any>(null);
  useEffect(() => {
    getInicio().then(setInicio).catch(() => undefined);
  }, []);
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
            <View style={styles.alertDot} />
          </Pressable>
        </View>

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
              <Text style={styles.networkName}>Casa_5G</Text>
            </View>
            <NetworkStatusBadge />
          </View>

          <View style={styles.signalRow}>
            <View>
              <Text style={styles.metricLabel}>Intensidad de señal</Text>
              <Text style={styles.signalQuality}>Excelente</Text>
            </View>
            <View style={styles.signalBars} accessibilityLabel="Señal excelente">
              {[0, 1, 2, 3].map((bar) => (
                <View key={bar} style={[styles.signalBar, { height: 8 + bar * 5 }]} />
              ))}
            </View>
          </View>

          <View style={styles.metrics}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Señal</Text>
              <Text style={styles.metricValue}>-42 dBm</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Canal</Text>
              <Text style={styles.metricValue}>6</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Frecuencia</Text>
              <Text style={styles.metricValue}>5 GHz</Text>
            </View>
          </View>

          <View style={styles.detailsLink}>
            <Text style={styles.detailsLinkText}>Ver detalles de la red</Text>
            <Icon name="chevron" size={16} color={colors.cyan} />
          </View>
        </Pressable>

        <SectionHeading
          title="Estado de tu red"
          subtitle="Actualizado hace 2 min"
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
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Dispositivos</Text>
            <View style={styles.statFoot}>
              <View style={styles.statusDot} />
              <Text style={styles.goodText}>Todo normal</Text>
            </View>
          </Pressable>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.greenIcon]}>
              <Icon name="shield" color={colors.green} />
            </View>
            <Text style={styles.statNumber}>Segura</Text>
            <Text style={styles.statLabel}>Protección WPA3</Text>
            <View style={styles.statFoot}>
              <Icon name="check" size={14} color={colors.green} />
              <Text style={styles.goodText}>Sin riesgos</Text>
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
              <Text style={styles.recommendationHeading}>Mejora tu conexión</Text>
            </View>
            <Icon name="chevron" size={16} color={colors.muted} />
          </View>
          <Text style={styles.recommendationCopy}>
            El canal 11 tiene menos interferencias y podría mejorar tu velocidad.
          </Text>
          <View style={styles.channelSwap}>
            <View>
              <Text style={styles.metricLabel}>Canal actual</Text>
              <Text style={styles.channelValue}>6</Text>
            </View>
            <Text style={styles.swapArrow}>→</Text>
            <View>
              <Text style={styles.metricLabel}>Recomendado</Text>
              <Text style={[styles.channelValue, styles.recommendedChannel]}>11</Text>
            </View>
          </View>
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
            <Icon name="warning" size={19} color={colors.amber} />
          </View>
          <View style={styles.activityCopy}>
            <Text style={styles.activityTitle}>3 redes generan interferencia</Text>
            <Text style={styles.activitySubtitle}>Hoy, 10:42 · Riesgo bajo</Text>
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
  alertDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.amber,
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
    color: colors.green,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 5,
  },
  signalBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 26,
    paddingBottom: 1,
  },
  signalBar: {
    width: 6,
    borderRadius: 4,
    backgroundColor: colors.green,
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
  goodText: {
    color: colors.green,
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
    backgroundColor: 'rgba(255, 193, 107, 0.12)',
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
