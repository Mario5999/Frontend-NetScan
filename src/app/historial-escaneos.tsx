import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { getHistorial } from '@/services/backend';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';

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

const scanHistory = [
  { date: 'Hoy, 10:42', channel: 'Canal 6', devices: '12 dispositivos', status: 'Segura', warning: false },
  { date: '22 jun, 18:20', channel: 'Canal 6', devices: '11 dispositivos', status: 'Segura', warning: false },
  { date: '18 jun, 09:15', channel: 'Canal 11', devices: '10 dispositivos', status: 'Riesgo medio', warning: true },
  { date: '12 jun, 21:30', channel: 'Canal 6', devices: '9 dispositivos', status: 'Segura', warning: false },
] as const;

export default function HistorialEscaneosScreen() {
  useAppThemeMode();
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    getHistorial().then(setData).catch(() => undefined);
  }, []);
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
            <Text style={styles.eyebrow}>{data?.savedScanCount ?? 8} ESCANEOS GUARDADOS</Text>
            <Text style={styles.title}>Historial</Text>
          </View>
        </View>

        <View style={styles.scoreCard}>
          <View style={styles.scoreRing}>
            <View style={styles.scoreInner}>
              <Text style={styles.scoreValue}>{data?.networkScore ?? 94}</Text>
              <Text style={styles.scoreMax}>/100</Text>
            </View>
          </View>
          <View style={styles.scoreCopy}>
            <View style={styles.goodBadge}>
              <Text style={styles.goodBadgeText}>Excelente</Text>
            </View>
            <Text style={styles.scoreTitle}>Tu red se mantiene estable</Text>
            <View style={styles.scoreTrend}>
              <Icon name="chart" size={14} color={colors.green} />
              <Text style={styles.scoreTrendText}>+6 puntos este mes</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Actividad reciente</Text>
            <Text style={styles.sectionSubtitle}>Últimos análisis de tu red</Text>
          </View>
        </View>

        <View style={styles.timeline}>
          {scanHistory.map((scan, index) => (
            <View key={scan.date} style={styles.historyRow}>
              <View style={styles.timelineTrack}>
                <View
                  style={[
                    styles.timelineDot,
                    scan.warning && styles.timelineDotWarning,
                  ]}>
                  <Icon
                    name={scan.warning ? 'warning' : 'check'}
                    size={14}
                    color={scan.warning ? colors.yellow : colors.green}
                  />
                </View>
                {index < scanHistory.length - 1 ? <View style={styles.timelineLine} /> : null}
              </View>
              <View style={styles.historyCard}>
                <View style={styles.historyMain}>
                  <Text style={styles.historyDate}>{scan.date}</Text>
                  <Text style={styles.historyDetails}>
                    {scan.channel} · {scan.devices}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    scan.warning && styles.statusBadgeWarning,
                  ]}>
                  <Text
                    style={[
                      styles.statusText,
                      scan.warning && styles.statusTextWarning,
                    ]}>
                    {scan.status}
                  </Text>
                </View>
                <Icon name="chevron" size={16} color={colors.muted} />
              </View>
            </View>
          ))}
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
    borderColor: colors.green,
    backgroundColor: 'rgba(87, 223, 161, 0.07)',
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
  scoreMax: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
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
    backgroundColor: 'rgba(87, 223, 161, 0.11)',
  },
  goodBadgeText: {
    color: colors.green,
    fontSize: 9,
    fontWeight: '700',
  },
  scoreTitle: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  scoreTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  scoreTrendText: {
    color: colors.green,
    fontSize: 10,
    fontWeight: '600',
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
