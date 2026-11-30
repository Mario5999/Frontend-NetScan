import { themeColors as colors, createThemedStyles, useAppThemeMode } from '@/hooks/use-app-theme';
import { getRedDetalles, type WifiChannelCache } from '@/services/backend';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function DetallesRedScreen() {
  useAppThemeMode();
  const [snapshot, setSnapshot] = useState<WifiChannelCache | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      getRedDetalles()
        .then((result) => {
          if (!active) return;
          setSnapshot(result);
          setErrorMessage(null);
        })
        .catch((error: unknown) => {
          if (active) {
            setErrorMessage(
              error instanceof Error ? error.message : 'No se pudieron cargar los detalles.',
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
  const currentBssid = snapshot?.currentConnection?.bssid ?? null;
  const currentNetwork =
    currentBssid === null
      ? null
      : snapshot?.networks.find((network) => network.bssid === currentBssid) ?? null;
  const signalDbm = currentNetwork?.signalDbm ?? null;
  const networkDetails = [
    { label: 'SSID', value: currentNetwork?.ssid ?? 'No disponible' },
    { label: 'BSSID', value: currentBssid ?? 'No disponible' },
    {
      label: 'Frecuencia',
      value:
        snapshot?.currentConnection?.frequencyMhz === null ||
        snapshot?.currentConnection?.frequencyMhz === undefined
          ? 'No disponible'
          : `${snapshot.currentConnection.band ?? 'Wi-Fi'} (${snapshot.currentConnection.frequencyMhz} MHz)`,
    },
    {
      label: 'Canal',
      value: snapshot?.currentConnection?.channel?.toString() ?? 'No disponible',
    },
    { label: 'Seguridad', value: currentNetwork?.security ?? 'No disponible' },
    { label: 'Intensidad', value: signalDbm === null ? 'No disponible' : `${signalDbm} dBm` },
  ];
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
            <SymbolView
              name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
              size={18}
              tintColor={colors.cyan}
            />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>CONEXIÓN ACTUAL</Text>
            <Text style={styles.title}>Detalle de red</Text>
          </View>
        </View>

        {errorMessage ? (
          <View accessibilityRole="alert" style={styles.securityNote}>
            <Text style={styles.securityDescription}>{errorMessage}</Text>
          </View>
        ) : null}
        {loading && !snapshot ? (
          <View style={styles.securityNote}>
            <ActivityIndicator size="small" color={colors.cyan} />
            <Text style={styles.securityDescription}>Cargando último escaneo...</Text>
          </View>
        ) : null}

        <View style={styles.networkHero}>
          <View style={styles.wifiIcon}>
            <SymbolView
              name={{ ios: 'wifi', android: 'wifi', web: 'wifi' }}
              size={34}
              tintColor={colors.cyan}
            />
          </View>
          <Text style={styles.networkName}>
            {currentNetwork?.ssid ??
              (snapshot?.connected
                ? 'SSID no disponible'
                : snapshot?.savedAt
                  ? 'Sin conexión Wi-Fi'
                  : 'Sin escaneo guardado')}
          </Text>
          {snapshot?.savedAt ? (
            <View
              style={[
                styles.connectionBadge,
                !snapshot.connected && styles.connectionBadgeInactive,
              ]}>
              <View
                style={[
                  styles.connectionDot,
                  !snapshot.connected && styles.connectionDotInactive,
                ]}
              />
              <Text
                style={[
                  styles.connectionText,
                  !snapshot.connected && styles.connectionTextInactive,
                ]}>
                {snapshot.connected ? 'Conectada' : 'Sin conexión'}
              </Text>
            </View>
          ) : null}

          <View style={styles.signalSection}>
            <Text style={styles.signalLabel}>Señal recibida</Text>
            <Text style={styles.signalValue}>
              {signalDbm === null ? 'No disponible' : `${signalDbm} dBm`}
            </Text>
          </View>
        </View>

        <View style={styles.detailCard}>
          {networkDetails.map((detail, index) => (
            <View key={detail.label}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{detail.label}</Text>
                <View style={styles.detailValueContainer}>
                  <Text style={styles.detailValue}>{detail.value}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.securityNote}>
          <View style={styles.securityIcon}>
            <SymbolView
              name={{ ios: 'info.circle', android: 'info', web: 'info' }}
              size={20}
              tintColor={colors.cyan}
            />
          </View>
          <View style={styles.securityCopy}>
            <Text style={styles.securityTitle}>
              {currentNetwork?.security ? 'Cifrado detectado' : 'Seguridad no disponible'}
            </Text>
            <Text style={styles.securityDescription}>
              {currentNetwork?.security
                ? `${currentNetwork.security}. Este dato no constituye una auditoría de seguridad ni detecta todos los riesgos.`
                : 'Android no proporcionó información de cifrado para el punto de acceso actual.'}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/canales')}
          style={({ pressed }) => [styles.channelsButton, pressed && styles.pressed]}>
          <SymbolView
            name={{
              ios: 'antenna.radiowaves.left.and.right',
              android: 'cell_tower',
              web: 'cell_tower',
            }}
            size={22}
            tintColor={colors.cyan}
          />
          <Text style={styles.channelsButtonText}>Descubre el mejor canal para tu red</Text>
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={16}
            tintColor={colors.muted}
          />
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
    gap: 18,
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
  networkHero: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  wifiIcon: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 23,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.22)',
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  networkName: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 12,
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
  },
  connectionBadgeInactive: {
    backgroundColor: 'rgba(255, 193, 107, 0.1)',
  },
  connectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  connectionDotInactive: {
    backgroundColor: colors.amber,
  },
  connectionText: {
    color: colors.green,
    fontSize: 9,
    fontWeight: '600',
  },
  connectionTextInactive: {
    color: colors.amber,
  },
  signalSection: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 17,
    marginTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  signalLabel: {
    color: colors.muted,
    fontSize: 11,
  },
  signalValue: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  detailCard: {
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  detailRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailLabel: {
    color: colors.muted,
    fontSize: 11,
  },
  detailValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  detailValue: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 15,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.19)',
    backgroundColor: 'rgba(84, 210, 255, 0.055)',
  },
  securityIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  securityCopy: {
    flex: 1,
  },
  securityTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  securityDescription: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  channelsButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  channelsButtonText: {
    flex: 1,
    color: colors.cyan,
    fontSize: 11,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
  },
}));
