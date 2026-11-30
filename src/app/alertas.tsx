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

type AlertItem = Awaited<ReturnType<typeof getAlertas>>['alerts'][number];

export default function AlertasScreen() {
  useAppThemeMode();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [demoResponse, setDemoResponse] = useState(false);

  useEffect(() => {
    getAlertas()
      .then((data) => {
        setDemoResponse(Boolean(data.demo));
        setAlerts(data.demo ? [] : data.alerts);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        setErrorMessage(
          error instanceof Error ? error.message : 'No se pudieron cargar las alertas.',
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const unreadCount = alerts.filter((alert) => !alert.read).length;

  const markAllAsRead = async () => {
    try {
      const result = await markAlertasRead();
      if (result.demo) {
        setErrorMessage('El backend todavía no guarda el estado de lectura de las alertas.');
        return;
      }
      setAlerts((current) => current.map((alert) => ({ ...alert, read: true })));
      setErrorMessage(null);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'No se pudieron marcar las alertas como leídas.',
      );
    }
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
            <Icon name="shield" size={26} color={colors.cyan} />
          </View>
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryTitle}>Estado de alertas</Text>
            <Text style={styles.summaryDescription}>
              Avisos generados por los análisis de tu cuenta.
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recientes</Text>
            <Text style={styles.sectionSubtitle}>
              {loading
                ? 'Cargando alertas...'
                : unreadCount > 0
                  ? `${unreadCount} alerta${unreadCount === 1 ? '' : 's'} sin leer`
                  : 'Sin alertas pendientes'}
            </Text>
          </View>
          {unreadCount > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={markAllAsRead}
              style={({ pressed }) => [pressed && styles.pressed]}>
              <Text style={styles.markRead}>Marcar leídas</Text>
            </Pressable>
          ) : null}
        </View>

        {errorMessage ? (
          <View accessibilityRole="alert" style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No se pudieron cargar las alertas</Text>
            <Text style={styles.emptyDescription}>{errorMessage}</Text>
          </View>
        ) : null}

        <View style={styles.alertList}>
          {alerts.map((alert) => {
            const tone = alert.tone ?? 'blue';
            const toneStyle =
              tone === 'warning'
                ? styles.alertIconWarning
                : tone === 'info'
                  ? styles.alertIconInfo
                  : styles.alertIconBlue;
            const iconColor =
              tone === 'warning'
                ? colors.yellow
                : tone === 'info'
                  ? colors.green
                  : colors.cyan;
            return (
              <View
                accessibilityLabel={`${alert.title}. ${alert.description} ${alert.date}. ${alert.severity}${alert.read ? '' : '. Sin leer'}`}
                key={alert.id}
                style={[styles.alertItem, !alert.read && styles.alertItemUnread]}>
                <View style={[styles.alertIcon, toneStyle]}>
                  <Icon name={alert.icon ?? 'signal'} size={19} color={iconColor} />
                </View>
                <View style={styles.alertCopy}>
                  <View style={styles.alertTitleRow}>
                    <Text numberOfLines={1} style={styles.alertTitle}>
                      {alert.title}
                    </Text>
                    {!alert.read ? <View style={styles.unreadDot} /> : null}
                  </View>
                  <Text style={styles.alertDescription}>{alert.description}</Text>
                  <Text style={styles.alertMeta}>
                    {alert.date} · {alert.severity}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {!loading && !errorMessage && alerts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              {demoResponse ? 'Alertas reales todavía no disponibles' : 'No hay alertas'}
            </Text>
            <Text style={styles.emptyDescription}>
              {demoResponse
                ? 'El backend respondió con datos de demostración, que no se muestran como avisos reales.'
                : 'Aquí aparecerán los avisos reales cuando el backend los genere y guarde.'}
            </Text>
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
  emptyState: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    gap: 6,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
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
