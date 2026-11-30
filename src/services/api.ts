import { clearAuthToken, getAuthToken } from './auth-session';

export type ApiErrorPayload = {
  code?: string;
  message?: string;
};

export class ApiError extends Error {
  code: string;

  constructor(message: string, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export function getApiBaseUrl() {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!configuredUrl) {
    throw new ApiError(
      'Configura EXPO_PUBLIC_API_URL con la dirección de tu backend.',
      'API_URL_NOT_CONFIGURED',
    );
  }

  const isValidHttpUrl = /^https?:\/\//i.test(configuredUrl);
  if (!isValidHttpUrl) {
    throw new ApiError('EXPO_PUBLIC_API_URL no contiene una dirección válida.', 'INVALID_API_URL');
  }

  return configuredUrl.replace(/\/+$/, '');
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  auth: 'none' | 'optional' = 'optional',
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const token = auth === 'none' ? null : await getAuthToken();
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = payload?.error as ApiErrorPayload | undefined;
    if (response.status === 401 && error?.code === 'AUTH_REQUIRED') {
      await clearAuthToken();
    }
    throw new ApiError(
      error?.message || `La API respondió con estado ${response.status}.`,
      error?.code || 'API_ERROR',
    );
  }

  return payload as T;
}

