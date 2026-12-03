module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testMatch: [
    '<rootDir>/src/**/?(*.)+(spec|test).[tj]s?(x)',
    '<rootDir>/tests/**/?(*.)+(spec|test).[tj]s?(x)',
  ],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/jest.cssMock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg|nativewind|react-native-css-interop|@reduxjs/toolkit|immer|react-redux|redux)',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/index.ts',
    '!src/**/*.d.ts',
    '!src/**/*.test.{ts,tsx}',
  ],
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 70,
      functions: 80,
      lines: 85,
    },
  },
};
