import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * AsyncStorage that never throws.
 *
 * On Expo Go / web / a missing native module, reads and writes degrade to an
 * in-memory store for the lifetime of the app instead of crashing or leaving
 * callers waiting forever.
 */

const memory = new Map<string, string>();
let nativeUnavailable = false;

async function tryNative(): Promise<boolean> {
  if (nativeUnavailable) return false;
  try {
    // Touching the module is enough to surface a null native binding.
    if (!AsyncStorage || typeof AsyncStorage.getItem !== 'function') {
      nativeUnavailable = true;
      return false;
    }
    return true;
  } catch {
    nativeUnavailable = true;
    return false;
  }
}

export async function safeGetItem(key: string): Promise<string | null> {
  if (await tryNative()) {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value != null) memory.set(key, value);
      return value;
    } catch {
      nativeUnavailable = true;
    }
  }
  return memory.get(key) ?? null;
}

export async function safeSetItem(key: string, value: string): Promise<void> {
  memory.set(key, value);
  if (!(await tryNative())) return;
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    nativeUnavailable = true;
  }
}

export async function safeRemoveItem(key: string): Promise<void> {
  memory.delete(key);
  if (!(await tryNative())) return;
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    nativeUnavailable = true;
  }
}
