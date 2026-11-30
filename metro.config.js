const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

module.exports = (async () => {
  const config = await getDefaultConfig(__dirname);
  // Polyfills for Node core modules used by react-native-tcp
  config.resolver.extraNodeModules = {
    stream: require.resolve('stream-browserify'),
    buffer: require.resolve('buffer/'),
    process: require.resolve('process/browser'),
    util: require.resolve('util/'),
    events: require.resolve('events/'),
    crypto: require.resolve('crypto-browserify'),
    path: require.resolve('path-browserify'),
  };
  // Keep default extensions and add .cjs/.mjs just in case
  config.resolver.sourceExts = [...config.resolver.sourceExts, 'cjs', 'mjs'];
  return config;
})();
