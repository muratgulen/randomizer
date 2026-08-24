import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type HapticLevel = 'light' | 'medium' | 'heavy';

class HapticManagerImpl {
  private enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  trigger(level: HapticLevel) {
    if (!this.enabled || Platform.OS === 'web') return;
    const style =
      level === 'light'
        ? Haptics.ImpactFeedbackStyle.Light
        : level === 'heavy'
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Medium;
    Haptics.impactAsync(style).catch(() => {});
  }

  success() {
    if (!this.enabled || Platform.OS === 'web') return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
}

export const HapticManager = new HapticManagerImpl();
