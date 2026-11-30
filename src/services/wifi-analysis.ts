import type { WifiChannelCache } from './backend';
import {
  getWifiBand,
  getWifiChannel,
  type DetectedWifiNetwork,
  type WifiChannelScan,
} from './wifi-scan';

export type WifiMeasurement = {
  connected: boolean;
  signalDbm?: number;
  frequencyMhz?: number;
};

export type WifiAnalysisResult = {
  connected: boolean;
  signal: {
    dbm: number | null;
    quality: 'excellent' | 'good' | 'fair' | 'weak' | 'unavailable';
  };
  frequencyMhz: number | null;
  band: string | null;
  security: {
    status: 'not_assessed';
    message: string;
  };
  recommendations: string[];
};

export type LocalChannelAnalysis = NonNullable<WifiChannelCache['channelAnalysis']>;

const candidateChannels24Ghz = [1, 6, 11] as const;

function getSignalQuality(signalDbm: number | null): WifiAnalysisResult['signal']['quality'] {
  if (signalDbm === null) return 'unavailable';
  if (signalDbm >= -50) return 'excellent';
  if (signalDbm >= -60) return 'good';
  if (signalDbm >= -70) return 'fair';
  return 'weak';
}

/** Calcula el resultado en el dispositivo; esta función no realiza solicitudes de red. */
export function analyzeWifiMeasurement(measurement: WifiMeasurement): WifiAnalysisResult {
  const frequencyMhz = measurement.frequencyMhz ?? null;
  const signalDbm = measurement.connected ? measurement.signalDbm ?? null : null;
  const quality = measurement.connected ? getSignalQuality(signalDbm) : 'unavailable';
  const recommendations: string[] = [];

  if (!measurement.connected) {
    recommendations.push('Conéctate a una red Wi-Fi para medir su señal.');
  } else if (signalDbm === null) {
    recommendations.push('Android no proporcionó la intensidad de señal en este escaneo.');
  } else if (quality === 'weak') {
    recommendations.push('La señal es débil; prueba acercarte al router o reducir obstáculos.');
  } else if (quality === 'fair') {
    recommendations.push('La señal es moderada; acercarte al router podría mejorarla.');
  }

  if (measurement.connected && frequencyMhz === null) {
    recommendations.push('No se pudo obtener la frecuencia de la conexión.');
  }

  return {
    connected: measurement.connected,
    signal: { dbm: signalDbm, quality },
    frequencyMhz,
    band: frequencyMhz === null ? null : getWifiBand(frequencyMhz),
    security: {
      status: 'not_assessed',
      message: 'Se muestra el tipo de cifrado anunciado por la red; no es una auditoría del router.',
    },
    recommendations,
  };
}

export function calculateLocalChannelAnalysis(
  networks: DetectedWifiNetwork[],
  connectedBssid: string | null,
  currentFrequencyMhz: number | null,
): LocalChannelAnalysis | null {
  const networks24Ghz = networks.filter(
    (network) => getWifiBand(network.frequencyMhz) === '2.4 GHz' && getWifiChannel(network.frequencyMhz) !== null,
  );
  if (networks24Ghz.length === 0) return null;

  const currentChannel =
    currentFrequencyMhz !== null && getWifiBand(currentFrequencyMhz) === '2.4 GHz'
      ? getWifiChannel(currentFrequencyMhz)
      : null;
  const otherNetworks = networks24Ghz.filter((network) => network.bssid !== connectedBssid);
  const channels = candidateChannels24Ghz.map((channel) => ({
    channel,
    overlappingNetworkCount: otherNetworks.filter((network) => {
      const networkChannel = getWifiChannel(network.frequencyMhz);
      return networkChannel !== null && Math.abs(networkChannel - channel) < 5;
    }).length,
  }));
  const recommendedChannel = [...channels].sort(
    (left, right) =>
      left.overlappingNetworkCount - right.overlappingNetworkCount || left.channel - right.channel,
  )[0]?.channel;

  if (recommendedChannel === undefined) return null;
  return { band: '2.4 GHz', currentChannel, recommendedChannel, channels };
}

/** Recalcula campos derivados a partir de la captura guardada recibida de la API. */
export function applyLocalWifiAnalysis(cache: WifiChannelCache): WifiChannelCache {
  const networks = cache.networks.map((network) => ({
    ...network,
    channel: getWifiChannel(network.frequencyMhz),
    band: getWifiBand(network.frequencyMhz),
  }));
  const currentFrequencyMhz = cache.currentConnection?.frequencyMhz ?? null;
  const currentConnection = cache.currentConnection
    ? {
        ...cache.currentConnection,
        band: currentFrequencyMhz === null ? null : getWifiBand(currentFrequencyMhz),
        channel: currentFrequencyMhz === null ? null : getWifiChannel(currentFrequencyMhz),
      }
    : null;

  return {
    ...cache,
    networks,
    currentConnection,
    channelAnalysis: calculateLocalChannelAnalysis(
      networks,
      currentConnection?.bssid ?? null,
      currentFrequencyMhz,
    ),
  };
}

/** Conserva la captura local más reciente si el backend aún no tiene esa captura. */
export function preferNewestWifiCache(
  localCache: WifiChannelCache | null,
  remoteCache: WifiChannelCache,
): WifiChannelCache {
  if (!localCache?.savedAt) return remoteCache;
  if (!remoteCache.savedAt) return localCache;

  const localTime = Date.parse(localCache.savedAt);
  const remoteTime = Date.parse(remoteCache.savedAt);
  return Number.isFinite(localTime) && (!Number.isFinite(remoteTime) || localTime >= remoteTime)
    ? localCache
    : remoteCache;
}

export function createLocalWifiChannelCache(
  scan: WifiChannelScan,
  savedAt: string | null = null,
): WifiChannelCache {
  const networks = scan.networks.map((network) => ({
    ...network,
    channel: getWifiChannel(network.frequencyMhz),
    band: getWifiBand(network.frequencyMhz),
  }));
  const currentConnection =
    scan.currentFrequencyMhz !== null || scan.currentBssid !== null
      ? {
          bssid: scan.currentBssid,
          frequencyMhz: scan.currentFrequencyMhz,
          band:
            scan.currentFrequencyMhz === null ? null : getWifiBand(scan.currentFrequencyMhz),
          channel:
            scan.currentFrequencyMhz === null ? null : getWifiChannel(scan.currentFrequencyMhz),
        }
      : null;

  return {
    ok: true,
    demo: false,
    status: networks.length > 0 ? 'completed' : 'empty',
    savedAt,
    source: 'android-wifi-scan',
    connected: scan.connected,
    currentConnection,
    networkCount: networks.length,
    networks,
    channelAnalysis: calculateLocalChannelAnalysis(
      networks,
      scan.currentBssid,
      scan.currentFrequencyMhz,
    ),
  };
}
