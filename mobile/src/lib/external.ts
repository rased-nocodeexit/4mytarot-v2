import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

/**
 * Opens a genuinely external page (another website, a mail address) outside the app. Pages the
 * app has natively (legal texts, articles, signs …) must never come here: route them with
 * hrefForTarget / their screen instead.
 */
export function openExternal(url: string): Promise<unknown> {
  if (!/^https?:/i.test(url)) return Linking.openURL(url).catch(() => undefined);
  return WebBrowser.openBrowserAsync(url).catch(() => Linking.openURL(url).catch(() => undefined));
}
