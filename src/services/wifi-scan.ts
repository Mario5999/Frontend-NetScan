import { PermissionsAndroid, Platform } from 'react-native';
import WifiManager, { type WifiEntry } from 'react-native-wifi-reborn';

export type DetectedWifiNetwork = {
  ssid: string | null;
  bssid: string | null;
  security: string | null;
  frequencyMhz: number;
  channel: number | null;
  signalDbm: number;
  band: '2.4 GHz' | '5 GHz' | '6 GHz' | 'Otra';
};

export type WifiChannelScan = {
  connected: boolean;
  currentFrequencyMhz: number | null;
  currentBssid: string | null;
  networks: DetectedWifiNetwork[];
};

export function getWifiChannel(frequencyMhz: number): number | null {
  if (frequencyMhz === 2484) return 14;
  if (frequencyMhz >= 2412 && frequencyMhz <= 2472) {
    return Math.round((frequencyMhz - 2407) / 5);
  }
  if (frequencyMhz >= 4910 && frequencyMhz < 5000) {
    return Math.round((frequencyMhz - 4000) / 5);
  }
  if (frequencyMhz >= 5000 && frequencyMhz < 5935) {
    return Math.round((frequencyMhz - 5000) / 5);
  }
  if (frequencyMhz === 5935) return 2;
  if (frequencyMhz >= 5955 && frequencyMhz <= 7115) {
    return Math.round((frequencyMhz - 5950) / 5);
  }
  return null;
}

export function getWifiBand(frequencyMhz: number): DetectedWifiNetwork['band'] {
  if (frequencyMhz >= 2400 && frequencyMhz < 2500) return '2.4 GHz';
  if (frequencyMhz >= 4900 && frequencyMhz < 5925) return '5 GHz';
  if (frequencyMhz >= 5925 && frequencyMhz <= 7125) return '6 GHz';
  return 'Otra';
}

function normalizeSsid(ssid: string): string | null {
  const normalized = ssid.replace(/^"(.*)"$/, '$1').trim();
  return normalized && normalized !== '<unknown ssid>' ? normalized : null;
}

function normalizeBssid(bssid: string): string | null {
  const normalized = bssid.trim().toUpperCase();
  return /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(normalized) &&
    normalized !== '02:00:00:00:00:00'
    ? normalized
    : null;
}

function getSecurityLabel(capabilities: string): string | null {
  const normalized = capabilities.toUpperCase();
  const hasSae = normalized.includes('SAE');
  const hasPsk = normalized.includes('PSK');

  if (hasSae && hasPsk) return 'WPA2/WPA3 Personal';
  if (hasSae) return 'WPA3 Personal';
  if (normalized.includes('OWE')) return 'OWE';
  if (normalized.includes('WEP')) return 'WEP';
  if (normalized.includes('WPA2') || (normalized.includes('RSN') && hasPsk)) {
    return 'WPA2 Personal';
  }
  if (normalized.includes('WPA') && hasPsk) return 'WPA Personal';
  if (normalized.includes('[ESS]')) return 'Abierta';
  return null;
}

function mapNetwork(network: WifiEntry): DetectedWifiNetwork {
  const frequencyMhz = network.frequency;
  return {
    ssid: normalizeSsid(network.SSID),
    bssid: normalizeBssid(network.BSSID),
    security: getSecurityLabel(network.capabilities),
    frequencyMhz,
    channel: getWifiChannel(frequencyMhz),
    signalDbm: network.level,
    band: getWifiBand(frequencyMhz),
  };
}

export async function requestWifiScanPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;

  const permission = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
  if (await PermissionsAndroid.check(permission)) return true;

  const result = await PermissionsAndroid.request(permission, {
    title: 'Permiso para detectar redes Wi-Fi',
    message:
      'Android requiere este permiso para buscar redes Wi-Fi cercanas. El escaneo ocurre en el teléfono; puedes enviar el resultado al backend para guardarlo.',
    buttonPositive: 'Permitir',
    buttonNegative: 'Ahora no',
  });

  return result === PermissionsAndroid.RESULTS.GRANTED;
}

export async function scanNearbyWifiNetworks(): Promise<DetectedWifiNetwork[]> {
  return (await collectWifiChannelScan()).networks;
}

export async function collectWifiChannelScan(): Promise<WifiChannelScan> {
  if (Platform.OS !== 'android') {
    throw new Error('La detecciÃ³n de redes cercanas estÃ¡ disponible en Android.');
  }

  if (!(await requestWifiScanPermission())) {
    throw new Error('Permite el acceso a la ubicaciÃ³n para detectar redes Wi-Fi cercanas.');
  }

  const [networks, connection] = await Promise.all([
    WifiManager.reScanAndLoadWifiList(),
    getCurrentWifiConnection(),
  ]);
  return {
    connected: connection.connected,
    currentFrequencyMhz: connection.frequencyMhz,
    currentBssid: connection.bssid,
    networks: networks.map(mapNetwork),
  };
}

export async function getCurrentWifiConnection(): Promise<{
  connected: boolean;
  frequencyMhz: number | null;
  bssid: string | null;
}> {
  if (Platform.OS !== 'android') {
    return { connected: false, frequencyMhz: null, bssid: null };
  }

  const connected = await WifiManager.connectionStatus();
  if (!connected) return { connected, frequencyMhz: null, bssid: null };

  const [frequency, bssid] = await Promise.allSettled([
    WifiManager.getFrequency(),
    WifiManager.getBSSID(),
  ]);
  const frequencyMhz =
    frequency.status === 'fulfilled' &&
    Number.isInteger(frequency.value) &&
    frequency.value > 0
      ? frequency.value
      : null;

  return {
    connected,
    frequencyMhz,
    bssid: bssid.status === 'fulfilled' ? normalizeBssid(bssid.value) : null,
  };
}
