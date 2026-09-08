import { Platform } from 'react-native';
import type * as AnalyticsModuleType from '@react-native-firebase/analytics';

type EventParams = Record<string, string | number | boolean>;

let mod: typeof AnalyticsModuleType | null = null;
let instance: ReturnType<typeof AnalyticsModuleType.getAnalytics> | null = null;
let unavailable = false;

function ensureAnalytics() {
  if (unavailable || Platform.OS === 'web') return null;
  if (mod && instance) return { mod, instance };
  try {
    // Lazy require: keeps the native module out of the web bundle graph and
    // avoids crashing before the dev client / EAS build actually has it.
    const { getApp } = require('@react-native-firebase/app');
    mod = require('@react-native-firebase/analytics');
    instance = mod!.getAnalytics(getApp());
    return { mod: mod!, instance };
  } catch {
    unavailable = true;
    return null;
  }
}

export const Analytics = {
  logEvent(name: string, params?: EventParams) {
    const ref = ensureAnalytics();
    if (!ref) return;
    try {
      Promise.resolve(ref.mod.logEvent(ref.instance, name, params)).catch(() => {});
    } catch {
      // analytics failures should never break the app
    }
  },
  logScreenView(screenName: string) {
    const ref = ensureAnalytics();
    if (!ref) return;
    try {
      Promise.resolve(
        ref.mod.logScreenView(ref.instance, { screen_name: screenName, screen_class: screenName })
      ).catch(() => {});
    } catch {
      // analytics failures should never break the app
    }
  },
};
