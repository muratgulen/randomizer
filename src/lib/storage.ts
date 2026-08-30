import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'tr' | 'en';
export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppSettings {
  soundEnabled: boolean;
  hapticEnabled: boolean;
  language: Language;
  themeMode: ThemeMode;
  lastDiceCount: number;
  lastCoinCount: number;
  lastWheelItems: string[];
  lastGlobeMin: number;
  lastGlobeMax: number;
  lastGlobeCount: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  hapticEnabled: true,
  language: 'tr',
  themeMode: 'system',
  lastDiceCount: 1,
  lastCoinCount: 1,
  lastWheelItems: ['', ''],
  lastGlobeMin: 1,
  lastGlobeMax: 49,
  lastGlobeCount: 6,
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
