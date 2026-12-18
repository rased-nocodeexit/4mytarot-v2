import NetInfo from '@react-native-community/netinfo';

import type { Horoscope } from '@/api/astroTypes';
import { createApiClient } from '@/api/client';
import { API_BASE } from '@/config';
import type { Lang } from '@/content/types';
import type { Sign } from '@/lib/astro';

/**
 * Public, token-free requests the shared client does not offer yet: the yearly horoscope of a
 * chosen year (`?period=year&year=YYYY`, answered 404 when that year is not written).
 */
const client = createApiClient({
  baseUrl: API_BASE,
  fetch: (...args) => fetch(...args),
  getToken: async () => null,
  isOnline: async () => {
    const state = await NetInfo.fetch();
    return state.isConnected !== false && state.isInternetReachable !== false;
  },
});

export const yearlyHoroscope = (lang: Lang, sign: Sign, year: number) =>
  client.request<Horoscope>(`/api/app/v1/horoscope/${lang}/${encodeURIComponent(sign)}?period=year&year=${year}`, { auth: false });
