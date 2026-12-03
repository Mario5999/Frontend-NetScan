# NetScan · Frontend

Aplicación académica desarrollada con Expo, React Native y Expo Router. La app consume la API REST de NetScan para crear cuentas, iniciar sesión, consultar el perfil y sincronizar mediciones e historial. Las preferencias de tema y notificaciones se guardan en el dispositivo.

- [Backend NetScan](https://github.com/Mario5999/Backend-NetScan)
- [Esquema y migraciones PostgreSQL](https://github.com/Mario5999/BD-NetScan)
- [Estado HTTP del backend](https://backend-net-scan.vercel.app/)

## Ejecutar en local

1. Instala las dependencias con `npm ci`.
2. Configura `EXPO_PUBLIC_API_URL` con la URL del backend accesible desde el dispositivo. Para usar una API local desde un teléfono Android, indica la IP privada del equipo en la misma red y establece `EXPO_PUBLIC_ALLOW_LOCAL_HTTP=true`. El perfil EAS `preview` apunta al backend HTTPS.
3. Usa `npx expo run:android` para compilar con los módulos nativos. Cuando tengas una compilación de desarrollo, inicia Metro con `npx expo start --dev-client`.

El teléfono Android obtiene las mediciones Wi-Fi según los permisos y las capacidades del dispositivo. La app calcula el resultado y lo sincroniza con la API, que lo asocia a la cuenta. Las funciones nativas no están disponibles de la misma forma en web. Las alertas siguen siendo de demostración.

## Comprobaciones

Ejecuta `npx expo lint` y `npx tsc --noEmit`. Para comprobar la integración completa, usa una cuenta de prueba y una red autorizada. Confirma que la medición sincronizada aparezca en el historial.

## Licencia

El archivo [LICENSE](LICENSE) conserva la licencia MIT y la atribución a Expo incluidas con la plantilla. La licencia del código propio del proyecto se confirma por separado.
