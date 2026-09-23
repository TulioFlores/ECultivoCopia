const { withGradleProperties } = require('expo/config-plugins');

module.exports = config => withGradleProperties(config, config => {
  const values = {
    'org.gradle.jvmargs': '-Xmx3072m -XX:MaxMetaspaceSize=1536m',
    'org.gradle.workers.max': '2',
    'org.gradle.parallel': 'false',
  };
  config.modResults = config.modResults.filter(item => item.type !== 'property' || !(item.key in values));
  for (const [key, value] of Object.entries(values)) config.modResults.push({ type: 'property', key, value });
  return config;
});
