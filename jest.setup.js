// Renders SafeAreaProvider's children synchronously in tests (the real one
// waits for native inset measurements that never arrive under the test renderer).
// The shipped mock is a default export whose members include the real named
// exports, so spread its `.default` into the module namespace for named imports.
jest.mock('react-native-safe-area-context', () => {
  const mock = require('react-native-safe-area-context/jest/mock').default;
  return {
    __esModule: true,
    ...mock,
  };
});

jest.mock(
  '@react-native-async-storage/async-storage',
  () =>
    require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
