import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'isangha-mock-session-v1';

export type MockSessionSnapshot = {
  onboardingDone: boolean;
  soulSyncAnswers: Record<string, string>;
  useDemoDataset: boolean;
};

const defaultSnapshot: MockSessionSnapshot = {
  onboardingDone: false,
  soulSyncAnswers: {},
  useDemoDataset: false,
};

export async function loadMockSession(): Promise<MockSessionSnapshot> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return defaultSnapshot;
    const parsed = JSON.parse(raw) as MockSessionSnapshot;
    return { ...defaultSnapshot, ...parsed };
  } catch {
    return defaultSnapshot;
  }
}

export async function saveMockSession(snapshot: MockSessionSnapshot): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(snapshot));
}

export async function clearMockSession(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}