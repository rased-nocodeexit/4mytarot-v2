import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { api } from '@/api';
import { EAS_PROJECT_ID } from '@/config';
import type { Lang } from '@/content/types';

import { DAILY_CARD_URL, parseTime } from './links';

/**
 * The daily-card reminder: a local notification repeating every day at the chosen time
 * (works offline, needs no account), plus the push registration with the server when signed
 * in. Web (preview only) has no notifications.
 */
const REMINDER_ID = 'daily-card-reminder';
const CHANNEL_ID = 'daily-card';
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

let lastPushToken: string | null = null;

export function configureNotifications() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

/** Android 13+ asks for permission only once a channel exists. */
async function prepareChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Daily card',
    importance: AndroidImportance.DEFAULT,
  });
}

export type PermissionState = 'granted' | 'undetermined' | 'denied' | 'unsupported';

/** The permission as it is now, without asking. */
export async function permissionState(): Promise<PermissionState> {
  if (!supported) return 'unsupported';
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return 'granted';
  return current.canAskAgain ? 'undetermined' : 'denied';
}

/**
 * Asks for permission. Only call this when the user turns the reminder on (onboarding or
 * settings), never at start-up. True when notifications may be shown.
 */
export async function ensurePermission(): Promise<boolean> {
  if (!supported) return false;
  await prepareChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function cancelDailyReminder(): Promise<void> {
  if (!supported) return;
  await Notifications.cancelScheduledNotificationAsync(REMINDER_ID).catch(() => undefined);
}

export async function scheduleDailyReminder(time: string, texts: { title: string; body: string }): Promise<boolean> {
  const t = parseTime(time);
  if (!supported || !t) return false;
  // Never asks here (this runs on every start): the user granted it when turning the reminder on.
  await prepareChannel();
  if ((await permissionState()) !== 'granted') return false;
  await cancelDailyReminder();
  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: { title: texts.title, body: texts.body, data: { url: DAILY_CARD_URL } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: t.hour, minute: t.minute, channelId: CHANNEL_ID },
  });
  return true;
}

/**
 * Tells the server about this device (push token, language, time zone, reminder time).
 * Needs a real device, permission and an EAS project id; skipped otherwise. True when the
 * server now knows the device: it then sends the daily-card push itself (cron), so the app
 * drops its local reminder to avoid a second notification.
 */
export async function registerPush(lang: Lang, dailyCardTime: string | null): Promise<boolean> {
  if (!supported || !Device.isDevice || !EAS_PROJECT_ID) return false;
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return false;
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: EAS_PROJECT_ID });
  lastPushToken = token;
  await api.registerPush({
    expoPushToken: token,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
    locale: lang,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    dailyCardTime,
  });
  return true;
}

/** On sign-out: the server stops sending to this device for that account. */
export async function unregisterPush(): Promise<void> {
  let token = lastPushToken;
  lastPushToken = null;
  if (!token && supported && Device.isDevice && EAS_PROJECT_ID) {
    const permission = await Notifications.getPermissionsAsync().catch(() => null);
    if (permission?.granted) token = (await Notifications.getExpoPushTokenAsync({ projectId: EAS_PROJECT_ID }).catch(() => null))?.data ?? null;
  }
  if (token) await api.unregisterPush(token).catch(() => undefined);
}
