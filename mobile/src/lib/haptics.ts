import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Haptic feedback on key actions; silent where the platform has none (web). */
const enabled = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptics = {
  /** A card is shuffled or lifted. */
  light: () => enabled && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined),
  /** A card, chip, tab or option is chosen. */
  select: () => enabled && Haptics.selectionAsync().catch(() => undefined),
  /** A tappable card or row opens something (very light). */
  tap: () => enabled && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined),
  /** A card is turned over. */
  flip: () => enabled && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined),
  success: () => enabled && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined),
  warning: () => enabled && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined),
  error: () => enabled && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined),
};
