import { useEffect, useState } from 'react';
import { getRedDispositivos } from '@/services/backend';
import { SymbolView } from 'expo-symbols';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';

const icons = {
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  laptop: { ios: 'laptopcomputer', android: 'laptop', web: 'laptop' },
  phone: { ios: 'iphone', android: 'smartphone', web: 'smartphone' },
  tv: { ios: 'tv', android: 'tv', web: 'tv' },
  router: {
    ios: 'wifi.router',
    android: 'router',
    web: 'router',
  },
} as const;

type IconName = keyof typeof icons;
type DeviceStatus = 'Conocido' | 'Desconocido';
type DeviceFilter = 'Todos' | 'Conocidos' | 'Desconocidos';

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

const deviceData: {
  name: string;
  type: IconName;
  ip: string;
  mac: string;
  maker: string;
  status: DeviceStatus;
}[] = [
  {
    name: 'MacBook Pro',
    type: 'laptop',
    ip: '192.168.1.12',
    mac: '8C:85:90:4A:12:EF',
    maker: 'Apple, Inc.',
    status: 'Conocido',
  },
  {
    name: 'Pixel 8',
    type: 'phone',
    ip: '192.168.1.18',
    mac: '30:FD:38:91:2B:04',
    maker: 'Google LLC',
    status: 'Conocido',
  },
  {
    name: 'Smart TV Sala',
    type: 'tv',
    ip: '192.168.1.24',
    mac: 'E8:4F:A7:10:77:C2',
    maker: 'Samsung',
    status: 'Conocido',
  },
  {
    name: 'Dispositivo desconocido',
    type: 'router',
    ip: '192.168.1.31',
    mac: '4A:91:0C:77:B2:11',
    maker: 'No identificado',
    status: 'Desconocido',
  },
];

const filters: DeviceFilter[] = ['Todos', 'Conocidos', 'Desconocidos'];

export default function DispositivosScreen() {
  useAppThemeMode();
  const [filter, setFilter] = useState<DeviceFilter>('Todos');
  const [search, setSearch] = useState('');
  const [connectedCount, setConnectedCount] = useState<number | null>(null);
  useEffect(() => {
    getRedDispositivos()
      .then((data) => setConnectedCount(data.connectedCount))
      .catch(() => undefined);
  }, []);

  const shownDevices = deviceData.filter((device) => {
    const matchesFilter =
      filter === 'Todos' ||
      (filter === 'Conocidos'
        ? device.status === 'Conocido'
        : device.status === 'Desconocido');
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch =
      query.length === 0 ||
      [device.name, device.ip, device.mac, device.maker].some((value) =>
        value.toLocaleLowerCase().includes(query),
      );
    return matchesFilter && matchesSearch;
  });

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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>{connectedCount ?? 12} CONECTADOS AHORA</Text>
            <Text style={styles.title}>Dispositivos</Text>
          </View>
          <View style={styles.headerIcon}>
            <Icon name="router" color={colors.cyan} />
          </View>
        </View>

        <View style={styles.searchBox}>
          <Icon name="search" size={19} color={colors.muted} />
          <TextInput
            accessibilityLabel="Buscar dispositivos"
            autoCapitalize="none"
            onChangeText={setSearch}
            placeholder="Buscar por nombre o IP"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            style={styles.searchInput}
            value={search}
          />
        </View>

        <View accessibilityRole="tablist" style={styles.filterRow}>
          {filters.map((item) => {
            const active = filter === item;
            const count = item === 'Todos' ? '12' : item === 'Desconocidos' ? '1' : null;
            return (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                key={item}
                onPress={() => setFilter(item)}
                style={[styles.filterButton, active && styles.filterButtonActive]}>
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {item}
                </Text>
                {count ? (
                  <View style={[styles.filterCount, active && styles.filterCountActive]}>
                    <Text
                      style={[
                        styles.filterCountText,
                        active && styles.filterCountTextActive,
                      ]}>
                      {count}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.deviceList}>
          {shownDevices.length > 0 ? (
            shownDevices.map((device) => {
              const isUnknown = device.status === 'Desconocido';
              return (
                <View key={device.mac} style={styles.deviceCard}>
                  <View
                    style={[
                      styles.deviceIcon,
                      isUnknown && styles.deviceIconWarning,
                    ]}>
                    <Icon
                      name={device.type}
                      color={isUnknown ? colors.yellow : colors.cyan}
                    />
                  </View>
                  <View style={styles.deviceMain}>
                    <View style={styles.deviceTitleRow}>
                      <Text numberOfLines={1} style={styles.deviceName}>
                        {device.name}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          isUnknown && styles.statusBadgeWarning,
                        ]}>
                        <Text
                          style={[
                            styles.statusText,
                            isUnknown && styles.statusTextWarning,
                          ]}>
                          {device.status}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.deviceIp}>{device.ip}</Text>
                    <Text numberOfLines={1} style={styles.deviceMeta}>
                      {device.mac} · {device.maker}
                    </Text>
                  </View>
                  <View style={styles.onlineStatus}>
                    <View
                      style={[
                        styles.onlineDot,
                        isUnknown && styles.onlineDotWarning,
                      ]}
                    />
                    <Text
                      style={[
                        styles.onlineText,
                        isUnknown && styles.onlineTextWarning,
                      ]}>
                      {isUnknown ? 'Nuevo' : 'Activo'}
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No se encontraron dispositivos</Text>
              <Text style={styles.emptyDescription}>
                Prueba con otro nombre, dirección IP o dirección MAC.
              </Text>
            </View>
          )}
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
  searchBox: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    paddingVertical: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  filterButtonActive: {
    borderColor: 'rgba(84, 210, 255, 0.45)',
    backgroundColor: 'rgba(84, 210, 255, 0.12)',
  },
  filterText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
  },
  filterTextActive: {
    color: colors.cyan,
  },
  filterCount: {
    minWidth: 19,
    height: 19,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(141, 165, 189, 0.14)',
  },
  filterCountActive: {
    backgroundColor: 'rgba(84, 210, 255, 0.16)',
  },
  filterCountText: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
  },
  filterCountTextActive: {
    color: colors.cyan,
  },
  deviceList: {
    gap: 11,
  },
  deviceCard: {
    minHeight: 94,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  deviceIcon: {
    width: 44,
    height: 44,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  deviceIconWarning: {
    backgroundColor: 'rgba(255, 200, 107, 0.1)',
  },
  deviceMain: {
    flex: 1,
    minWidth: 0,
  },
  deviceTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  deviceName: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadge: {
    flexShrink: 0,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 10,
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
  deviceIp: {
    color: colors.cyan,
    fontSize: 11,
    marginTop: 6,
  },
  deviceMeta: {
    color: colors.muted,
    fontSize: 9,
    marginTop: 4,
  },
  onlineStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingTop: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
  },
  onlineDotWarning: {
    backgroundColor: colors.yellow,
  },
  onlineText: {
    color: colors.green,
    fontSize: 9,
    fontWeight: '600',
  },
  onlineTextWarning: {
    color: colors.yellow,
  },
  emptyState: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 7,
  },
}));
