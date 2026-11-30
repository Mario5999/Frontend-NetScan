import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { useEffect, useState } from 'react';
import { getRedDetalles } from '@/services/backend';

const networkDetails = [
  { label: 'SSID', value: 'Casa_5G' },
  { label: 'BSSID', value: 'A4:2B:8C:91:07:FE' },
  { label: 'Frecuencia', value: '5 GHz' },
  { label: 'Canal', value: '6' },
  { label: 'Seguridad', value: 'WPA3 Personal', secure: true },
  { label: 'Intensidad', value: '-42 dBm' },
] as const;

export default function DetallesRedScreen() {
  useAppThemeMode();
  const [details, setDetails] = useState<any>(null);
  useEffect(() => {
    getRedDetalles().then(setDetails).catch(() => undefined);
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

        <View style={styles.networkHero}>
          <View style={styles.wifiIcon}>
            <SymbolView
              name={{ ios: 'wifi', android: 'wifi', web: 'wifi' }}
              size={34}
              tintColor={colors.cyan}
            />
          </View>
          <Text style={styles.networkName}>{details?.connection?.ssid ?? 'Casa_5G'}</Text>
          <View style={styles.connectionBadge}>
            <View style={styles.connectionDot} />
            <Text style={styles.connectionText}>Conexión excelente</Text>
          </View>

          <View style={styles.signalSection}>
            <View style={styles.signalBars} accessibilityLabel="Señal excelente">
              {[0, 1, 2, 3].map((bar) => (
                <View
                  key={bar}
                  style={[styles.signalBar, { height: 9 + bar * 6 }]}
                />
              ))}
            </View>
            <Text style={styles.signalValue}>-42 dBm</Text>
          </View>
        </View>

        <View style={styles.detailCard}>
          {networkDetails.map((detail, index) => (
            <View key={detail.label}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>{detail.label}</Text>
                <View style={styles.detailValueContainer}>
                  {'secure' in detail && detail.secure ? (
                    <SymbolView
                      name={{
                        ios: 'checkmark.shield',
                        android: 'verified_user',
                        web: 'verified_user',
                      }}
                      size={16}
                      tintColor={colors.green}
                    />
                  ) : null}
                  <Text style={[styles.detailValue, 'secure' in detail && detail.secure && styles.secureValue]}>
                    {detail.value}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.securityNote}>
          <View style={styles.securityIcon}>
            <SymbolView
              name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
              size={20}
              tintColor={colors.green}
            />
          </View>
          <View style={styles.securityCopy}>
            <Text style={styles.securityTitle}>Esta red está protegida</Text>
            <Text style={styles.securityDescription}>
              WPA3 ofrece el nivel de seguridad más avanzado para redes domésticas.
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/canales')}
          style={({ pressed }) => [styles.channelsButton, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
            size={18}
            tintColor={colors.cyan}
          />
          <Text style={styles.channelsButtonText}>Cómo cambiar el canal</Text>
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
  connectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  connectionText: {
    color: colors.green,
    fontSize: 9,
    fontWeight: '600',
  },
  signalSection: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 10,
    paddingTop: 17,
    marginTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  signalBars: {
    height: 22,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  signalBar: {
    width: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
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
  secureValue: {
    color: colors.green,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 15,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(87, 223, 161, 0.19)',
    backgroundColor: 'rgba(87, 223, 161, 0.055)',
  },
  securityIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: 'rgba(87, 223, 161, 0.1)',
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
