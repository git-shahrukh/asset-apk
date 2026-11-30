import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// expo-secure-store only works on phones. In the browser (pressing `w` in Expo) it falls back
// to localStorage, which is NOT encrypted — fine for development, never for real users.
const isWeb = Platform.OS === 'web';

export const storage = {
  get: (key: string): Promise<string | null> =>
    isWeb ? Promise.resolve(localStorage.getItem(key)) : SecureStore.getItemAsync(key),
  set: (key: string, value: string): Promise<void> =>
    isWeb ? Promise.resolve(localStorage.setItem(key, value)) : SecureStore.setItemAsync(key, value),
  remove: (key: string): Promise<void> =>
    isWeb ? Promise.resolve(localStorage.removeItem(key)) : SecureStore.deleteItemAsync(key),
};
