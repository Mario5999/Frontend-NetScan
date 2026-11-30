import { apiRequest } from './api';
import type { DetectedWifiNetwork, WifiChannelScan } from './wifi-scan';
import {
  applyLocalWifiAnalysis,
  createLocalWifiChannelCache,
  type LocalChannelAnalysis,
  type WifiAnalysisResult,
  type WifiMeasurement,
} from './wifi-analysis';

export type WifiChannelCache = {
  ok: boolean;
  demo: false;
  status: 'completed' | 'empty';
  savedAt: string | null;
  source: 'android-wifi-scan' | null;
  connected: boolean;
  currentConnection: {
    bssid: string | null;
    frequencyMhz: number | null;
    band: string | null;
    channel: number | null;
  } | null;
  networkCount: number;
  networks: DetectedWifiNetwork[];
  channelAnalysis: {
    band: '2.4 GHz';
    currentChannel: number | null;
    recommendedChannel: number;
    channels: { channel: number; overlappingNetworkCount: number }[];
  } | null;
  localAnalysis?: WifiAnalysisResult | null;
};

export type WifiScanHistory = {
  ok: boolean;
  demo: false;
  savedScanCount: number;
  savedAnalysisCount?: number;
  scans: {
    id: string;
    savedAt: string;
    status: 'completed' | 'partial' | 'failed' | 'legacy';
    wifiStatus: string;
    deviceStatus: string;
    errors: Record<string, string | null>;
    connected: boolean;
    networkCount: number;
    currentChannel: number | null;
    recommendedChannel: number | null;
    deviceCount: number;
    devices: LanDeviceRecord[];
  }[];
};

export type WifiMeasurementCache = {
  ok: boolean;
  demo: false;
  status: 'completed' | 'disconnected' | 'empty';
  savedAt: string | null;
  source: 'android-wifi-measurement' | null;
  connected: boolean;
  measurement: WifiMeasurement | null;
  localAnalysis: WifiAnalysisResult | null;
};

export type AccountProfile = {
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  photoUri: string | null;
};

export type LoginResponse = {
  ok: true;
  demo: false;
  authenticated: boolean;
  token?: string;
  expiresAt?: string;
  profile?: AccountProfile;
};

export type RegisterResponse = {
  ok: true;
  demo: false;
  created: boolean;
  profile?: AccountProfile;
};

export type ProfileResponse = {
  ok: true;
  demo: false;
  profile: AccountProfile;
};

export type UpdateProfileResponse = {
  ok: true;
  demo: false;
  updated: boolean;
  profile: AccountProfile;
};

export function getInicio() {
  return apiRequest<WifiChannelCache>('/api/vistas/inicio').then(applyLocalWifiAnalysis);
}

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>(
    '/api/vistas/inicio-sesion',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    'none',
  );
}

export function register(data: {
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
  password: string;
  confirmation: string;
  termsAccepted: boolean;
}): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>(
    '/api/vistas/registro',
    {
      method: 'POST',
      body: JSON.stringify(data),
    },
    'none',
  );
}

export function closeSession() {
  return apiRequest<{ ok: true; demo: false; closed: boolean }>(
    '/api/vistas/inicio-sesion/cerrar',
    { method: 'POST', body: '{}' },
  );
}

export function getHistorial() {
  return apiRequest<WifiScanHistory>('/api/vistas/historial-escaneos');
}

export function getAlertas() {
  return apiRequest<{
    ok: true;
    demo?: boolean;
    alerts: {
      id: string;
      icon?: 'warning' | 'chart' | 'signal';
      title: string;
      description: string;
      date: string;
      severity: string;
      tone?: 'warning' | 'info' | 'blue';
      read: boolean;
    }[];
  }>('/api/vistas/alertas');
}

export function markAlertasRead() {
  return apiRequest<{ ok: true; demo?: boolean }>('/api/vistas/alertas/leidas', {
    method: 'POST',
    body: '{}',
  });
}

export function getPerfil() {
  return apiRequest<ProfileResponse>('/api/vistas/perfil');
}

export function updatePerfil(name: string, photoUri: string | null) {
  return apiRequest<UpdateProfileResponse>('/api/vistas/perfil', {
    method: 'PATCH',
    body: JSON.stringify({ name, photoUri }),
  });
}

export function solicitarRecuperacion(email: string) {
  return apiRequest<{ ok: true; registered: true }>('/api/vistas/recuperar-contrasena/solicitar', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function generarTokenRecuperacion(email: string) {
  return apiRequest<{
    ok: true;
    demo: true;
    token: string;
    expiresAt: string;
    expiresInSeconds: number;
  }>('/api/vistas/recuperar-contrasena/generar', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function validarToken(token: string) {
  return apiRequest<any>(`/api/vistas/recuperar-contrasena/validar/${encodeURIComponent(token)}`);
}

export function cambiarContrasena(token: string, password: string, confirmation: string) {
  return apiRequest<any>('/api/vistas/recuperar-contrasena/cambiar', {
    method: 'POST',
    body: JSON.stringify({ token, password, confirmation }),
  });
}

export function getRedDispositivos(q = '') {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  const query = params.toString();
  return apiRequest<{
    ok: boolean;
    demo: false;
    returnedCount: number;
    devices: LanDeviceRecord[];
  }>(`/api/vistas/red/dispositivos${query ? `?${query}` : ''}`);
}

export function getRedDetalles() {
  return apiRequest<WifiChannelCache>('/api/vistas/red/detalles').then(applyLocalWifiAnalysis);
}

export function getRedCanales() {
  return apiRequest<any>('/api/vistas/red/canales');
}

export function analizarRedCanales() {
  return apiRequest<any>('/api/vistas/red/canales/analizar', {
    method: 'POST',
    body: '{}',
  });
}

export function getWifiChannelCache() {
  return apiRequest<WifiChannelCache>('/api/vistas/red/canales').then(applyLocalWifiAnalysis);
}

export function saveWifiChannelScan(
  scan: WifiChannelScan,
  channelAnalysis: LocalChannelAnalysis | null,
  localAnalysis: WifiAnalysisResult,
  savedAt = new Date().toISOString(),
): Promise<void> {
  const request = {
    ...createLocalWifiChannelCache(scan, savedAt),
    channelAnalysis,
    localAnalysis,
  };
  return apiRequest<unknown>('/api/vistas/red/canales/analizar', {
    method: 'POST',
    body: JSON.stringify(request),
  }).then(() => undefined);
}

export function saveWifiMeasurement(
  measurement: WifiMeasurement,
  localAnalysis: WifiAnalysisResult,
): Promise<void> {
  return apiRequest<unknown>('/api/vistas/red/escaneo', {
    method: 'POST',
    body: JSON.stringify({ ...measurement, localAnalysis }),
  }).then(() => undefined);
}

export function getWifiMeasurementCache() {
  return apiRequest<WifiMeasurementCache>('/api/vistas/red/escaneo');
}

export type LanDeviceRecord = {
  ip: string;
  name: string;
  ports: number[];
  isGateway: boolean;
};

export type NetworkAnalysisPayload = {
  startedAt: string;
  completedAt: string;
  status: 'completed' | 'partial' | 'failed';
  wifiStatus: 'completed' | 'partial' | 'failed';
  wifiCapture: {
    source: 'android-wifi-scan' | 'android-wifi-measurement';
    connected: boolean;
    currentConnection: WifiChannelCache['currentConnection'];
    measurement: {
      connected: boolean;
      signalDbm?: number;
      frequencyMhz?: number;
    };
    networkCount: number;
    networks: DetectedWifiNetwork[];
    channelAnalysis: LocalChannelAnalysis | null;
    localAnalysis: WifiAnalysisResult;
  };
  deviceScan: {
    status: 'completed' | 'partial' | 'failed';
    devices: LanDeviceRecord[];
  };
  errors?: Record<string, string | null>;
};

export type NetworkAnalysisDetail = {
  id: string;
  startedAt: string;
  completedAt: string;
  status: 'completed' | 'partial' | 'failed';
  wifiStatus: string;
  deviceStatus: string;
  errors: Record<string, string | null>;
  wifiCapture: {
    source: 'android-wifi-scan' | 'android-wifi-measurement';
    connected: boolean;
    currentConnection: WifiChannelCache['currentConnection'];
    measurement: WifiMeasurement;
    networkCount: number;
    localAnalysis: WifiAnalysisResult | null;
    channelAnalysis: LocalChannelAnalysis | null;
    networks: DetectedWifiNetwork[];
  } | null;
  deviceScan: {
    deviceCount: number;
    devices: LanDeviceRecord[];
  };
};

export function getNetworkAnalysisDetail(analysisId: string) {
  return apiRequest<{ ok: true; demo: false; analysis: NetworkAnalysisDetail }>(
    `/api/vistas/historial-escaneos/${encodeURIComponent(analysisId)}`,
  );
}

export function saveNetworkAnalysis(analysis: NetworkAnalysisPayload, signal?: AbortSignal) {
  return apiRequest<{
    ok: true;
    demo: false;
    analysisId: string;
    status: NetworkAnalysisPayload['status'];
    savedAt: string;
  }>('/api/vistas/analisis', {
    method: 'POST',
    body: JSON.stringify(analysis),
    signal,
  });
}

export function saveLanDevices(devices: LanDeviceRecord[]): Promise<void> {
  return apiRequest<unknown>('/api/vistas/red/dispositivos', {
    method: 'POST',
    body: JSON.stringify({ devices }),
  }).then(() => undefined);
}

export function deleteCuenta() {
  return apiRequest<any>('/api/vistas/perfil/cuenta', { method: 'DELETE' });
}
