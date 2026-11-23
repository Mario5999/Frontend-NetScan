import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { useEffect, useState } from 'react';
import { getRedCanales } from '@/services/backend';

const icons = {
  wifi: { ios: 'wifi', android: 'wifi', web: 'wifi' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  signal: {
    ios: 'antenna.radiowaves.left.and.right',
    android: 'settings_input_antenna',
    web: 'settings_input_antenna',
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

const channelValues = [34, 52, 73, 43, 58, 88, 64, 49, 35, 27, 18];

const nearbyNetworks = [
  { name: 'Casa_5G', channel: '6', signal: '-42 dBm', security: 'Tu red' },
  { name: 'MOVISTAR_7A2', channel: '6', signal: '-58 dBm', security: 'WPA2' },
  { name: 'NETLIFE_HOGAR', channel: '4', signal: '-67 dBm', security: 'WPA2' },
];

export default function CanalesScreen() {
  useAppThemeMode();
  const [canales, setCanales] = useState<any>(null);
  useEffect(() => {
    getRedCanales().then(setCanales).catch(() => undefined);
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
          <View>
            <Text style={styles.eyebrow}>BANDA 2.4 GHZ</Text>
            <Text style={styles.title}>Análisis de canales</Text>
          </View>
          <View style={styles.headerIcon}>
            <Icon name="signal" color={colors.cyan} />
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Canal actual</Text>
            <Text style={styles.summaryValue}>{canales?.currentChannel ?? 6}</Text>
            <View style={styles.badgeDanger}>
              <Text style={styles.badgeDangerText}>Saturado</Text>
            </View>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Mejor opción</Text>
            <Text style={[styles.summaryValue, styles.greenText]}>11</Text>
            <View style={styles.badgeSuccess}>
              <Text style={styles.badgeSuccessText}>Libre</Text>
            </View>
          </View>
        </View>

        <View style={styles.chartCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderCopy}>
              <Text style={styles.cardTitle}>Saturación por canal</Text>
              <Text style={styles.cardSubtitle}>Redes detectadas en tu zona</Text>
            </View>
            <View style={styles.refreshIcon}>
              <Icon name="refresh" size={18} color={colors.cyan} />
            </View>
          </View>

          <View
            accessibilityLabel="Gráfico de saturación de los canales del 1 al 11"
            style={styles.barChart}>
            {channelValues.map((value, index) => {
              const isCurrent = index === 5;
              const level =
                value > 70 ? styles.barHigh : value > 35 ? styles.barMedium : styles.barLow;
              return (
                <View
                  accessibilityLabel={`Canal ${index + 1}: saturación ${value}%`}
                  key={`channel-${index + 1}`}
                  style={styles.barColumn}>
                  <Text style={styles.barValue}>
                    {isCurrent ? '8' : index === 10 ? '1' : ''}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.bar,
                        level,
                        isCurrent && styles.barCurrent,
                        { height: `${value}%` },
                      ]}
                    />
                  </View>
                  <Text style={[styles.channelNumber, isCurrent && styles.currentChannel]}>
                    {index + 1}
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.barLow]} />
              <Text style={styles.legendText}>Libre</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.barMedium]} />
              <Text style={styles.legendText}>Moderado</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.barHigh]} />
              <Text style={styles.legendText}>Saturado</Text>
            </View>
          </View>
        </View>

        <View style={styles.recommendCard}>
          <View style={styles.recommendIcon}>
            <Icon name="check" size={19} color={colors.green} />
          </View>
          <View style={styles.recommendCopy}>
            <Text style={styles.recommendEyebrow}>CANAL RECOMENDADO</Text>
            <Text style={styles.recommendTitle}>Cambia al canal 11</Text>
            <Text style={styles.recommendDescription}>
              Tiene un <Text style={styles.recommendHighlight}>78% menos de interferencia</Text>
              {' '}que tu canal actual.
            </Text>
          </View>
        </View>

        <View style={styles.networkList}>
          <View style={styles.networkListHeader}>
            <Text style={styles.cardTitle}>Redes cercanas</Text>
            <View style={styles.networkCount}>
              <Text style={styles.networkCountText}>14</Text>
            </View>
          </View>
          {nearbyNetworks.map((network) => (
            <View key={network.name} style={styles.networkRow}>
              <View style={styles.networkIcon}>
                <Icon name="wifi" size={17} color={colors.cyan} />
              </View>
              <View style={styles.networkCopy}>
                <Text numberOfLines={1} style={styles.networkName}>
                  {network.name}
                </Text>
                <Text style={styles.networkSecurity}>{network.security}</Text>
              </View>
              <View style={styles.networkDetails}>
                <Text style={styles.networkChannel}>Canal {network.channel}</Text>
                <Text style={styles.networkSignal}>{network.signal}</Text>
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
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 11,
  },
  summaryValue: {
    color: colors.red,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 32,
  },
  greenText: {
    color: colors.green,
  },
  badgeDanger: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 120, 133, 0.12)',
  },
  badgeDangerText: {
    color: colors.red,
    fontSize: 10,
    fontWeight: '600',
  },
  badgeSuccess: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
  },
  badgeSuccessText: {
    color: colors.green,
    fontSize: 10,
    fontWeight: '600',
  },
  summaryDivider: {
    width: StyleSheet.hairlineWidth,
    height: 78,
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
    fontSize: 15,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  refreshIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  barChart: {
    height: 176,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 5,
    marginTop: 18,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barValue: {
    height: 16,
    color: colors.muted,
    fontSize: 9,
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
    width: '72%',
    minHeight: 5,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  barLow: {
    backgroundColor: colors.green,
  },
  barMedium: {
    backgroundColor: colors.yellow,
  },
  barHigh: {
    backgroundColor: colors.red,
  },
  barCurrent: {
    borderWidth: 1,
    borderColor: colors.cyan,
  },
  channelNumber: {
    marginTop: 7,
    color: colors.muted,
    fontSize: 10,
  },
  currentChannel: {
    color: colors.cyan,
    fontWeight: '700',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 18,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    color: colors.muted,
    fontSize: 10,
  },
  recommendCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 13,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(87, 223, 161, 0.2)',
    backgroundColor: 'rgba(87, 223, 161, 0.055)',
  },
  recommendIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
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
    letterSpacing: 1,
  },
  recommendTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 5,
  },
  recommendDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  recommendHighlight: {
    color: colors.green,
    fontWeight: '700',
  },
  networkList: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
  },
  networkListHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  networkCount: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 7,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  networkCountText: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: '700',
  },
  networkRow: {
    minHeight: 66,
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
    fontSize: 10,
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
}));
