module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/test/setup.cjs'],
  transformIgnorePatterns: ['/node_modules/(?!(react-router|@remix-run|@heroui|react-aria-components|react-aria|react-stately|@react-aria|@react-stately|@react-types|@internationalized)/)'],
  moduleNameMapper: { '\\.csv$': '<rootDir>/test/csv-mock.cjs' },
};
