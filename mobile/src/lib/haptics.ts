import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Haptic feedback for the card ritual; silent where the platform has none (web). */
const enabled = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptics = {
  /** A card is shuffled or lifted. */
  light: () => enabled && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined),
  /** A card is chosen. */
  select: () => enabled && Haptics.selectionAsync().catch(() => undefined),
  /** A card is turned over. */
  flip: () => enabled && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined),
  success: () => enabled && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined),
};
