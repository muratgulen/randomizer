import { Platform } from 'react-native';

type EventParams = Record<string, string | number | boolean>;

let analyticsInstance: any = null;
let analyticsUnavailable = false;

function getInstance() {
  if (analyticsUnavailable || Platform.OS === 'web') return null;
  if (analyticsInstance) return analyticsInstance;
  try {
    // Lazy require: native module is absent until google-services.json is
    // configured and the app is rebuilt with a dev client / EAS build.
    analyticsInstance = require('@react-native-firebase/analytics').default();
    return analyticsInstance;
  } catch {
    analyticsUnavailable = true;
    return null;
  }
}

export const Analytics = {
  logEvent(name: string, params?: EventParams) {
    getInstance()?.logEvent(name, params).catch(() => {});
  },
  logScreenView(screenName: string) {
    getInstance()
      ?.logScreenView({ screen_name: screenName, screen_class: screenName })
      .catch(() => {});
  },
};
