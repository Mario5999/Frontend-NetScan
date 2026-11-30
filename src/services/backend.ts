import { apiRequest } from './api';

export function getInicio() {
  return apiRequest<any>('/api/vistas/inicio');
}

export function login(email: string, password: string) {
  return apiRequest<any>('/api/vistas/inicio-sesion', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function register(data: {
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
  password: string;
  confirmation: string;
  termsAccepted: boolean;
}) {
  return apiRequest<any>('/api/vistas/registro', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function getHistorial() {
  return apiRequest<any>('/api/vistas/historial-escaneos');
}

export function getAlertas() {
  return apiRequest<any>('/api/vistas/alertas');
}

export function markAlertasRead() {
  return apiRequest<any>('/api/vistas/alertas/leidas', { method: 'POST', body: '{}' });
}

export function getPerfil() {
  return apiRequest<any>('/api/vistas/perfil');
}

export function updatePerfil(name: string, photoUri: string | null) {
  return apiRequest<any>('/api/vistas/perfil', {
    method: 'PATCH',
    body: JSON.stringify({ name, photoUri }),
  });
}

export function updatePreferencias(darkMode: boolean, notifications: boolean) {
  return apiRequest<any>('/api/vistas/perfil/preferencias', {
    method: 'PATCH',
    body: JSON.stringify({ darkMode, notifications }),
  });
}

export function solicitarRecuperacion(email: string) {
  return apiRequest<any>('/api/vistas/recuperar-contrasena/solicitar', {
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

export function getRedDispositivos(q = '', estado?: 'Conocido' | 'Desconocido') {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (estado) params.set('estado', estado);
  const query = params.toString();
  return apiRequest<any>(`/api/vistas/red/dispositivos${query ? `?${query}` : ''}`);
}

export function getRedDetalles() {
  return apiRequest<any>('/api/vistas/red/detalles');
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

export function deleteCuenta() {
  return apiRequest<any>('/api/vistas/perfil/cuenta', { method: 'DELETE' });
}
