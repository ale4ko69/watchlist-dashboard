module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/test/setup.cjs'],
  transformIgnorePatterns: ['/node_modules/(?!(react-router|@remix-run)/)'],
};
