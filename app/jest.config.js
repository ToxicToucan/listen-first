module.exports = {
  preset: 'jest-expo/ios',
  testMatch: ['<rootDir>/tests/**/*.test.{ts,tsx}'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // Voices and word lists are files for the phone.
    '^.+\\.(bin|txt)$': '<rootDir>/tests/a-file.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|htmlparser2|domhandler|domutils|dom-serializer|domelementtype|entities)/?)',
  ],
};
