import AsyncStorage from '@react-native-async-storage/async-storage';

import { AI_CONSENT_VERSION, aiConsentKey, interpretationGate, parseAiConsent, serializeAiConsent } from '@/lib/aiConsent';

describe('AI consent', () => {
  it('sends nothing before consent: the notice comes first, also after declining', () => {
    expect(interpretationGate(true, 'unknown')).toBe('ask');
    expect(interpretationGate(true, 'declined')).toBe('ask');
    expect(interpretationGate(true, 'granted')).toBe('request');
  });

  it('asks signed-out users to sign in, whatever is stored', () => {
    expect(interpretationGate(false, 'granted')).toBe('signIn');
    expect(interpretationGate(false, 'unknown')).toBe('signIn');
  });

  it('stores the decision per account', () => {
    expect(aiConsentKey('a')).not.toBe(aiConsentKey('b'));
    expect(parseAiConsent(serializeAiConsent(true))).toBe('granted');
    expect(parseAiConsent(serializeAiConsent(false))).toBe('declined');
  });

  it('treats missing, broken or outdated records as not asked', () => {
    expect(parseAiConsent(null)).toBe('unknown');
    expect(parseAiConsent('{')).toBe('unknown');
    expect(parseAiConsent(JSON.stringify({ granted: true }))).toBe('unknown');
    expect(parseAiConsent(JSON.stringify({ granted: true, version: AI_CONSENT_VERSION + 1, at: '' }))).toBe('unknown');
    expect(parseAiConsent(JSON.stringify({ granted: 'yes', version: AI_CONSENT_VERSION, at: '' }))).toBe('unknown');
  });

  it('round-trips through device storage, keyed by account', async () => {
    await AsyncStorage.setItem(aiConsentKey('u1'), serializeAiConsent(true, new Date('2026-12-17T10:00:00Z')));
    expect(parseAiConsent(await AsyncStorage.getItem(aiConsentKey('u1')))).toBe('granted');
    expect(parseAiConsent(await AsyncStorage.getItem(aiConsentKey('u2')))).toBe('unknown');
    expect(JSON.parse((await AsyncStorage.getItem(aiConsentKey('u1')))!).at).toBe('2026-12-17T10:00:00.000Z');
  });
});
