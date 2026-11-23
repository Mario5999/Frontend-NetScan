import { useEffect, useState } from 'react';
import { getAlertas, markAlertasRead } from '@/services/backend';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';

const icons = {
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  shield: {
    ios: 'checkmark.shield',
    android: 'verified_user',
    web: 'verified_user',
  },
  warning: {
    ios: 'exclamationmark.triangle',
    android: 'warning',
    web: 'warning',
  },
  chart: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' },
  signal: {
    ios: 'wifi.exclamationmark',
    android: 'signal_wifi_bad',
    web: 'signal_wifi_bad',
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

const alerts = [
  {
    id: 'new-device',
    icon: 'warning',
    title: 'Posible dispositivo nuevo',
    description: 'Se detectó un equipo que no reconocemos.',
    date: 'Hoy · 10:42',
    severity: 'Riesgo medio',
    tone: 'warning',
  },
  {
    id: 'channel',
    icon: 'chart',
    title: 'Canal saturado',
    description: '3 redes cercanas comparten tu canal actual.',
    date: 'Ayer · 18:20',
    severity: 'Riesgo bajo',
    tone: 'info',
  },
  {
    id: 'weak-signal',
    icon: 'signal',
    title: 'Señal débil detectada',
    description: 'La señal cayó por debajo de -70 dBm.',
    date: '22 jun · 14:06',
    severity: 'Información',
    tone: 'blue',
  },
] as const;

export default function AlertasScreen() {
  useAppThemeMode();
  const [unreadAlerts, setUnreadAlerts] = useState<string[]>(['new-device']);
  useEffect(() => {
    getAlertas()
      .then((data) => setUnreadAlerts(data.alerts.filter((item: any) => !item.read).map((item: any) => item.id)))
      .catch(() => undefined);
  }, []);

  const markAllAsRead = async () => {
    try {
      await markAlertasRead();
      setUnreadAlerts([]);
    } catch {
      setUnreadAlerts([]);
    }
  };

  const markAsRead = (alertId: string) => {
    setUnreadAlerts((current) => current.filter((id) => id !== alertId));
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <Icon name="back" size={18} color={colors.cyan} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>ACTIVIDAD DE SEGURIDAD</Text>
            <Text style={styles.title}>Alertas</Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Icon name="shield" size={26} color={colors.green} />
          </View>
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryTitle}>Tu red está protegida</Text>
            <Text style={styles.summaryDescription}>
              No hay amenazas críticas ahora
            </Text>
          </View>
          <View style={styles.protectedDot} />
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recientes</Text>
            <Text style={styles.sectionSubtitle}>
              {unreadAlerts.length > 0
                ? `${unreadAlerts.length} alerta sin leer`
                : 'Todo está al día'}
            </Text>
          </View>
          {unreadAlerts.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={markAllAsRead}
              style={({ pressed }) => [pressed && styles.pressed]}>
              <Text style={styles.markRead}>Marcar leídas</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.alertList}>
          {alerts.map((alert) => {
            const isUnread = unreadAlerts.includes(alert.id);
            const toneStyle =
              alert.tone === 'warning'
                ? styles.alertIconWarning
                : alert.tone === 'info'
                  ? styles.alertIconInfo
                  : styles.alertIconBlue;
            const iconColor =
              alert.tone === 'warning'
                ? colors.yellow
                : alert.tone === 'info'
                  ? colors.green
                  : colors.cyan;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${alert.title}. ${alert.description} ${alert.date}. ${alert.severity}${isUnread ? '. Sin leer' : ''}`}
                key={alert.id}
                onPress={() => markAsRead(alert.id)}
                style={({ pressed }) => [
                  styles.alertItem,
                  isUnread && styles.alertItemUnread,
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.alertIcon, toneStyle]}>
                  <Icon name={alert.icon} size={19} color={iconColor} />
                </View>
                <View style={styles.alertCopy}>
                  <View style={styles.alertTitleRow}>
                    <Text numberOfLines={1} style={styles.alertTitle}>
                      {alert.title}
                    </Text>
                    {isUnread ? <View style={styles.unreadDot} /> : null}
                  </View>
                  <Text style={styles.alertDescription}>{alert.description}</Text>
                  <Text style={styles.alertMeta}>
                    {alert.date} · {alert.severity}
                  </Text>
                </View>
              </Pressable>
            );
          })}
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
    gap: 20,
  },
  header: {
    minHeight: 48,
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
  summaryCard: {
    minHeight: 94,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(87, 223, 161, 0.2)',
    backgroundColor: 'rgba(87, 223, 161, 0.055)',
  },
  summaryIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: 'rgba(87, 223, 161, 0.11)',
  },
  summaryCopy: {
    flex: 1,
  },
  summaryTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  summaryDescription: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  protectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  markRead: {
    color: colors.cyan,
    fontSize: 11,
    fontWeight: '600',
  },
  alertList: {
    gap: 10,
  },
  alertItem: {
    minHeight: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  alertItemUnread: {
    borderColor: 'rgba(84, 210, 255, 0.35)',
  },
  alertIcon: {
    width: 42,
    height: 42,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  alertIconWarning: {
    backgroundColor: 'rgba(255, 200, 107, 0.11)',
  },
  alertIconInfo: {
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
  },
  alertIconBlue: {
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  alertCopy: {
    flex: 1,
    minWidth: 0,
  },
  alertTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  alertTitle: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.cyan,
  },
  alertDescription: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  alertMeta: {
    color: colors.muted,
    fontSize: 9,
    marginTop: 7,
  },
  pressed: {
    opacity: 0.75,
  },
}));
