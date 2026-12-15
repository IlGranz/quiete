// Tests import from 'quiete', the package's public entry (package.json "main"), so they keep
// working when the entry file is split into one file per component.
const path = require('path');
const pkg = require('./package.json');

const preset = require('jest-expo/jest-preset');

module.exports = {
  preset: 'jest-expo',
  roots: ['<rootDir>/test'],
  testMatch: ['**/*.test.tsx', '**/*.test.ts'],
  resolver: 'react-native-reanimated/jest/resolver',
  // The preset's list, with Skia and the worklets package also compiled (they ship ES modules).
  transformIgnorePatterns: preset.transformIgnorePatterns.map((p) =>
    p.endsWith('standard-navigation))') ? p.replace('standard-navigation))', 'standard-navigation|@shopify/react-native-skia|react-native-worklets))') : p),
  setupFiles: ['<rootDir>/test/setup.ts'],
  moduleNameMapper: {
    '^quiete$': path.join('<rootDir>', pkg.main),
  },
};
