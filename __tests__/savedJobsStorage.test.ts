import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadSavedJobIds,
  saveSavedJobIds,
} from '../src/storage/savedJobsStorage';

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('loads an empty list when no portfolio is stored', async () => {
  await expect(loadSavedJobIds()).resolves.toEqual([]);
});

test('stores unique string identifiers in a versioned payload', async () => {
  await saveSavedJobIds(['construction', 'construction', 'media-design']);

  expect(await AsyncStorage.getItem('@tinder-ihk/saved-jobs')).toBe(
    JSON.stringify({version: 1, ids: ['construction', 'media-design']}),
  );
  await expect(loadSavedJobIds()).resolves.toEqual([
    'construction',
    'media-design',
  ]);
});

test('recovers from malformed or unsupported payloads', async () => {
  await AsyncStorage.setItem('@tinder-ihk/saved-jobs', '{broken');
  await expect(loadSavedJobIds()).resolves.toEqual([]);

  await AsyncStorage.setItem(
    '@tinder-ihk/saved-jobs',
    JSON.stringify({version: 2, ids: ['construction']}),
  );
  await expect(loadSavedJobIds()).resolves.toEqual([]);
});

test('ignores non-string values in an otherwise valid payload', async () => {
  await AsyncStorage.setItem(
    '@tinder-ihk/saved-jobs',
    JSON.stringify({version: 1, ids: ['construction', 42, null]}),
  );

  await expect(loadSavedJobIds()).resolves.toEqual(['construction']);
});
