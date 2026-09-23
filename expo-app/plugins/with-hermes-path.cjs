const { withAppBuildGradle } = require('expo/config-plugins');

// React Native resuelve el compilador desde hermes-compiler automáticamente.
module.exports = config => withAppBuildGradle(config, config => {
  config.modResults.contents = config.modResults.contents.replace(
    /^.*hermesCommand\s*=.*\/sdks\/hermesc\/.*\r?\n/gm, ''
  );
  return config;
});
