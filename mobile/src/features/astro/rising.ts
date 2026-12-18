import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { isSign, type Sign } from '@/lib/astro';

/**
 * The rising sign saved on this device while signed out (from the ascendant calculator). Signed
 * in, it is the account's `signs.rising` (PATCH /api/me/astro) instead. Tied to the birth data it
 * was calculated for, so a changed birth date does not keep an old ascendant.
 */
const KEY = 'astro.rising.v1';

export interface DeviceRising {
  sign: Sign;
  date: string;
  time: string;
  place: string | null;
}

export async function readDeviceRising(): Promise<DeviceRising | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as Partial<DeviceRising>) : null;
    return v && isSign(v.sign) && typeof v.date === 'string' && typeof v.time === 'string'
      ? { sign: v.sign, date: v.date, time: v.time, place: v.place ?? null }
      : null;
  } catch {
    return null;
  }
}

export async function writeDeviceRising(value: DeviceRising | null): Promise<void> {
  if (value) await AsyncStorage.setItem(KEY, JSON.stringify(value));
  else await AsyncStorage.removeItem(KEY);
}

/** The device's rising sign for the given birth date (null when none, or for another date). */
export function useDeviceRising(birthDate: string | null) {
  const [value, setValue] = useState<DeviceRising | null>(null);
  useEffect(() => {
    let alive = true;
    readDeviceRising().then((v) => alive && setValue(v));
    return () => {
      alive = false;
    };
  }, []);
  const save = useCallback(async (next: DeviceRising | null) => {
    await writeDeviceRising(next);
    setValue(next);
  }, []);
  return { rising: value && value.date === birthDate ? value.sign : null, save };
}
