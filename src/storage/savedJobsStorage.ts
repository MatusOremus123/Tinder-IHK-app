import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@tinder-ihk/saved-jobs';
const STORAGE_VERSION = 1;

type SavedJobsPayload = {
  version: typeof STORAGE_VERSION;
  ids: string[];
};

function sanitizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return [
    ...new Set(value.filter((id): id is string => typeof id === 'string')),
  ];
}

export async function loadSavedJobIds(): Promise<string[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('version' in parsed) ||
      parsed.version !== STORAGE_VERSION ||
      !('ids' in parsed)
    ) {
      return [];
    }

    return sanitizeIds(parsed.ids);
  } catch {
    return [];
  }
}

export async function saveSavedJobIds(ids: string[]): Promise<void> {
  const payload: SavedJobsPayload = {
    version: STORAGE_VERSION,
    ids: sanitizeIds(ids),
  };

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
