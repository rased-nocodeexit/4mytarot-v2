import * as Clipboard from 'expo-clipboard';
import { AccessibilityInfo } from 'react-native';

import { haptics } from '@/lib/haptics';

/** Copies a text (code, link, post, HTML) and confirms it by haptics and to screen readers. */
export async function copyText(text: string, announce: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    haptics.success();
    AccessibilityInfo.announceForAccessibility(announce);
    return true;
  } catch {
    haptics.error();
    return false;
  }
}
