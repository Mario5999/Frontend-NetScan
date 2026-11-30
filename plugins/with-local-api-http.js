const { withAndroidManifest } = require('@expo/config-plugins');

function isPrivateIpv4(hostname) {
  const parts = hostname.split('.').map(Number);
  if (
    parts.length !== 4 ||
    parts.some((part, index) => !/^\d+$/.test(hostname.split('.')[index]) || part > 255)
  ) {
    return false;
  }

  const [first, second] = parts;
  return (
    first === 10 ||
    first === 127 ||
    (first === 192 && second === 168) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 169 && second === 254)
  );
}

module.exports = function withLocalApiHttp(config) {
  return withAndroidManifest(config, (modConfig) => {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;
    const allowLocalHttp = process.env.EXPO_PUBLIC_ALLOW_LOCAL_HTTP === 'true';

    // EAS preview builds use NODE_ENV=production too. The explicit flag and
    // private IPv4 check keep this opt-in limited to local development APIs.
    if (allowLocalHttp && apiUrl) {
      const url = new URL(apiUrl);
      if (url.protocol === 'http:' && isPrivateIpv4(url.hostname)) {
        modConfig.modResults.manifest.application[0].$[
          'android:usesCleartextTraffic'
        ] = 'true';
      }
    }

    return modConfig;
  });
};
