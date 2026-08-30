import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppSettings, DEFAULT_SETTINGS, getSettings, saveSettings } from '../lib/storage';
import { SoundManager } from '../lib/SoundManager';
import { HapticManager } from '../lib/HapticManager';
import { translations, TranslationKey } from '../i18n/translations';

interface SettingsContextValue {
  settings: AppSettings;
  loaded: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticEnabled: (enabled: boolean) => void;
  setLanguage: (language: AppSettings['language']) => void;
  setThemeMode: (mode: AppSettings['themeMode']) => void;
  setLastDiceCount: (count: number) => void;
  setLastCoinCount: (count: number) => void;
  setLastWheelItems: (items: string[]) => void;
  setLastGlobeConfig: (config: { min: number; max: number; count: number }) => void;
  t: (key: TranslationKey) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getSettings().then((loadedSettings) => {
      setSettings(loadedSettings);
      SoundManager.setEnabled(loadedSettings.soundEnabled);
      HapticManager.setEnabled(loadedSettings.hapticEnabled);
      setLoaded(true);
    });
  }, []);

  function update(partial: Partial<AppSettings>) {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next).catch(() => {});
      return next;
    });
  }

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      loaded,
      setSoundEnabled: (enabled) => {
        SoundManager.setEnabled(enabled);
        update({ soundEnabled: enabled });
      },
      setHapticEnabled: (enabled) => {
        HapticManager.setEnabled(enabled);
        update({ hapticEnabled: enabled });
      },
      setLanguage: (language) => update({ language }),
      setThemeMode: (mode) => update({ themeMode: mode }),
      setLastDiceCount: (count) => update({ lastDiceCount: count }),
      setLastCoinCount: (count) => update({ lastCoinCount: count }),
      setLastWheelItems: (items) => update({ lastWheelItems: items }),
      setLastGlobeConfig: ({ min, max, count }) => update({ lastGlobeMin: min, lastGlobeMax: max, lastGlobeCount: count }),
      t: (key) => translations[settings.language][key] ?? translations.tr[key],
    }),
    [settings, loaded],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
