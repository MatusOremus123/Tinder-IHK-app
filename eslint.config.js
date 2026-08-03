// https://docs.expo.dev/guides/using-eslint/
const {defineConfig} = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'node_modules/*', '.expo/*'],
  },
  {
    // Jest config/setup files run in Node with Jest globals available.
    files: ['jest.setup.js', 'jest.config.js', '**/__tests__/**'],
    languageOptions: {
      globals: {jest: 'readonly'},
    },
  },
]);
