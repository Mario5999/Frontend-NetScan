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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSignalQuality(
  value: unknown,
): value is WifiAnalysisResult['signal']['quality'] {
  return (
    value === 'excellent' ||
    value === 'good' ||
    value === 'fair' ||
    value === 'weak' ||
    value === 'unavailable'
  );
}

function isPrivateIpv4(hostname: string): boolean {
  const segments = hostname.split('.');
  if (
    segments.length !== 4 ||
    segments.some((segment) => !/^\d+$/.test(segment) || Number(segment) > 255)
  ) {
    return false;
  }

  const [first, second] = segments.map(Number);
  return (
    first === 10 ||
    first === 127 ||
    (first === 192 && second === 168) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 169 && second === 254)
  );
}

function parseResult(value: unknown): WifiAnalysisResult {
  if (!isRecord(value) || !isRecord(value.signal) || !isRecord(value.security)) {
    throw new Error('El backend devolvió un resultado de análisis inválido.');
  }

  const quality = value.signal.quality;
  if (
    typeof value.connected !== 'boolean' ||
    (value.signal.dbm !== null && typeof value.signal.dbm !== 'number') ||
    !isSignalQuality(quality) ||
    (value.frequencyMhz !== null && typeof value.frequencyMhz !== 'number') ||
    (value.band !== null && typeof value.band !== 'string') ||
    value.security.status !== 'not_assessed' ||
    typeof value.security.message !== 'string' ||
    !Array.isArray(value.recommendations) ||
    !value.recommendations.every((item) => typeof item === 'string')
  ) {
    throw new Error('El backend devolvió un resultado de análisis inválido.');
  }

  return {
    connected: value.connected,
    signal: {
      dbm: value.signal.dbm,
      quality,
    },
    frequencyMhz: value.frequencyMhz,
    band: value.band,
    security: {
      status: 'not_assessed',
      message: value.security.message,
    },
    recommendations: value.recommendations,
  };
}

export async function analyzeWifiMeasurement(
  measurement: WifiMeasurement,
): Promise<WifiAnalysisResult> {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!configuredUrl) {
    throw new Error('Configura EXPO_PUBLIC_API_URL con la dirección HTTPS de tu backend.');
  }

  let backendUrl: URL;
  try {
    backendUrl = new URL(configuredUrl);
  } catch {
    throw new Error('EXPO_PUBLIC_API_URL no contiene una dirección válida.');
  }
  const isLocalDevelopmentHttp =
    __DEV__ &&
    process.env.EXPO_PUBLIC_ALLOW_LOCAL_HTTP === 'true' &&
    backendUrl.protocol === 'http:' &&
    isPrivateIpv4(backendUrl.hostname);
  if (
    (backendUrl.protocol !== 'https:' && !isLocalDevelopmentHttp) ||
    backendUrl.username ||
    backendUrl.password ||
    backendUrl.search ||
    backendUrl.hash
  ) {
    throw new Error(
      'Usa HTTPS para el backend; HTTP solo se permite en desarrollo con una IP privada y EXPO_PUBLIC_ALLOW_LOCAL_HTTP=true.',
    );
  }

  const baseUrl = backendUrl.toString().replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/api/vistas/red/escaneo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(measurement),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error('El backend respondió con un formato que no es JSON.');
  }

  if (!response.ok) {
    const message =
      isRecord(payload) &&
      isRecord(payload.error) &&
      typeof payload.error.message === 'string'
        ? payload.error.message
        : 'No se pudo analizar la conexión Wi-Fi.';
    throw new Error(message);
  }

  if (!isRecord(payload) || payload.ok !== true) {
    throw new Error('El backend devolvió una respuesta de análisis inválida.');
  }

  return parseResult(payload.result);
}
