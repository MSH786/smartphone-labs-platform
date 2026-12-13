import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 3000;

/**
 * Where the API lives.
 * 1. EXPO_PUBLIC_API_URL, if set (see .env.example).
 * 2. Otherwise the LAN IP of the machine running `expo start` (so a phone with Expo Go just works).
 * 3. Otherwise 10.0.2.2 on the Android emulator, localhost elsewhere.
 */
export function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv;

  const hostUri = Constants.expoConfig?.hostUri; // e.g. "192.168.1.50:8081"
  const host = hostUri?.split(':')[0];
  if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:${API_PORT}`;

  return Platform.OS === 'android' ? `http://10.0.2.2:${API_PORT}` : `http://localhost:${API_PORT}`;
}

export const API_URL = resolveApiUrl();
