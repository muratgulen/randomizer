import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'tr' | 'en';

export interface AppSettings {
  soundEnabled: boolean;
  hapticEnabled: boolean;
  language: Language;
  lastDiceCount: number;
  lastCoinCount: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  hapticEnabled: true,
  language: 'tr',
  lastDiceCount: 1,
  lastCoinCount: 1,
};

const SETTINGS_KEY = '@randomizer/settings';

export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
