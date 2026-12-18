import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { api } from '@/api';
import type { DailyCardState } from '@/api/accountTypes';
import { localDay, type DailyCard } from '@/lib/daily';
import { useAuth } from '@/state/auth';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';

import { chooseDailyCard, streakOf, type DailyChoice } from './logic';

const CACHE = 'today.dailyCard.v1';

/**
 * Today's card, the same as on the website when signed in: GET /api/journal/daily-card has the
 * card already drawn this (Zurich) day; turning the card over records it there (the first draw
 * wins, wherever it happened) and in the device journal. Signed out or offline, the device card.
 * The last server answer is kept per account so the streak shows offline too.
 */
export function useDailyCard() {
  const { settings } = useSettings();
  const { status, user } = useAuth();
  const { dailyCards, logDaily } = useJournal();
  const signedIn = status === 'signedIn' && !!user;
  const userId = signedIn ? user!.id : '';
  // The last answer with the account it belongs to (another sign-in never sees it).
  const [stored, setStored] = useState<{ userId: string; state: DailyCardState } | null>(null);
  const server = stored && stored.userId === userId ? stored.state : null;
  const [loading, setLoading] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const store = useCallback(
    async (next: DailyCardState) => {
      if (!alive.current || !next) return;
      setStored({ userId, state: next });
      if (userId) await AsyncStorage.setItem(CACHE, JSON.stringify({ userId, state: next })).catch(() => undefined);
    },
    [userId],
  );

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      await store(await api.dailyCard());
    } catch {
      // Offline: the cached answer (if any) stays.
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [userId, store]);

  useEffect(() => {
    if (!userId) return;
    AsyncStorage.getItem(CACHE)
      .then((raw) => {
        const cached = raw ? (JSON.parse(raw) as { userId: string; state: DailyCardState }) : null;
        if (cached?.userId === userId && alive.current) setStored((prev) => (prev?.userId === userId ? prev : cached));
      })
      .catch(() => undefined)
      .finally(() => void refresh());
  }, [userId, refresh]);

  const today = localDay();
  const logged = dailyCards.find((d) => d.day === today) ?? null;
  const choice: DailyChoice = useMemo(
    () => chooseDailyCard({ signedIn, userKey: userId || settings.installId, today, logged, server }),
    [signedIn, userId, settings.installId, today, logged, server],
  );

  // A card drawn on the website today goes into the device journal too (recurring cards, insights).
  useEffect(() => {
    if (choice.source === 'server' && !logged) void logDaily(choice.card, { record: false });
  }, [choice, logged, logDaily]);

  /** Turns the card over: records it on the server when signed in (its answer wins), else on the device. */
  const reveal = useCallback(async () => {
    const card: DailyCard = choice.card;
    if (!signedIn) {
      await logDaily(card);
      return;
    }
    setRevealing(true);
    try {
      const res = await api.recordDaily(card.cardId, card.reversed);
      const stored = { day: today, cardId: res.card.cardId, reversed: res.card.reversed };
      await store({ streak: res.streak, day: res.day, today: res.card });
      await logDaily(stored, { record: false });
    } catch {
      await logDaily(card);
    } finally {
      if (alive.current) setRevealing(false);
    }
  }, [choice.card, signedIn, today, logDaily, store]);

  return { ...choice, streak: signedIn ? streakOf(server) : null, drawnToday: server?.streak.drawnToday ?? false, loading, revealing, refresh, reveal };
}
