export default {
  testEnvironment: 'node',
  transform: { "^.+\\.(js|mjs|cjs|ts)$": "@swc/jest" },
  transformIgnorePatterns: ['node_modules/(?!(uuid)/)'],
  setupFilesAfterEnv: ['./tests/setup.js'],
};