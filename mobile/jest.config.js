/** Unit tests (pure logic: daily card, draw, content, API errors, i18n). */
module.exports = {
  preset: 'jest-expo',
  roots: ['<rootDir>/src'],
  // The website's node_modules one level up must not leak into the tests.
  modulePaths: ['<rootDir>/node_modules'],
  moduleNameMapper: {
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  setupFiles: ['<rootDir>/jest.setup.js'],
};
