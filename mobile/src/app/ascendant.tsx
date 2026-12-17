import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { api, isApiError } from '@/api';
import type { AscendantResult } from '@/api/astroTypes';
import { DateFields, isoOf, numbersOf, partsOf, type DateParts } from '@/features/DateFields';
import { parseDate, SIGN_GLYPHS } from '@/lib/astro';
import { COMMON_ZONES, deviceTimeZone, isValidTimeZone, searchPlace, type Place } from '@/lib/geocode';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { colors, space } from '@/ui/theme';

type Errors = Partial<Record<'date' | 'time' | 'place' | 'timeZone' | 'form', string>>;

/**
 * Rising sign calculator: date, time and place of birth + the place's time zone → ascendant,
 * sun and moon sign (GET /api/app/v1/astro/ascendant, the website's computation). The place
 * is looked up on the device (OpenStreetMap, src/lib/geocode.ts). Needs a connection; nothing
 * is stored unless the user saves the data in "Your birth data".
 */
export default function AscendantScreen() {
  const { birth } = useBirth();
  // Re-initialised when the birth data arrives (the account's profile loads after the screen).
  return <AscendantScreenForm key={[birth.date, birth.time, birth.place].join('|')} />;
}

function AscendantScreenForm() {
  const { lang, t } = useSettings();
  const { birth } = useBirth();
  const device = deviceTimeZone();
  const [date, setDate] = useState<DateParts>(() => partsOf(birth.date));
  const [time, setTime] = useState(birth.time ?? '');
  const [placeText, setPlaceText] = useState(birth.place ?? '');
  const [place, setPlace] = useState<Place | null>(null);
  const [zone, setZone] = useState(device ?? 'Europe/Zurich');
  const [otherZone, setOtherZone] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<'place' | 'calc' | null>(null);
  const [result, setResult] = useState<AscendantResult | null>(null);

  const zones = useMemo(() => [...new Set([device, ...COMMON_ZONES].filter((z): z is string => !!z))], [device]);
  const tz = otherZone.trim() || zone;

  const findPlace = async (): Promise<Place | null> => {
    if (placeText.trim().length < 2) {
      setErrors((e) => ({ ...e, place: t('ascendant.errors.place') }));
      return null;
    }
    setBusy('place');
    try {
      const hit = await searchPlace(placeText, lang);
      setPlace(hit);
      setErrors((e) => ({ ...e, place: hit ? undefined : t('ascendant.errors.geocoding') }));
      return hit;
    } catch {
      setErrors((e) => ({ ...e, place: t('ascendant.errors.offline') }));
      return null;
    } finally {
      setBusy(null);
    }
  };

  const calculate = async () => {
    const { day, month, year } = numbersOf(date);
    const iso = isoOf(day, month, year);
    const next: Errors = {};
    if (!parseDate(iso) || year < 1800 || year > 2200) next.date = t('ascendant.errors.date');
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time.trim())) next.time = t('ascendant.errors.time');
    if (!isValidTimeZone(tz)) next.timeZone = t('ascendant.errors.timeZone');
    setErrors(next);
    setResult(null);
    if (Object.keys(next).length) return;
    const where = place ?? (await findPlace());
    if (!where) return;
    setBusy('calc');
    try {
      setResult(await api.ascendant({ date: iso, time: time.trim(), tz, lat: where.lat, lon: where.lon, lang }));
    } catch (e) {
      const server = isApiError(e) ? e.serverCode : null;
      const offline = isApiError(e) && (e.code === 'offline' || e.code === 'network' || e.code === 'timeout');
      setErrors({ form: server === 'not_computable' ? t('ascendant.errors.notComputable') : offline ? t('ascendant.errors.offline') : t('ascendant.errors.failed') });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen underHeader>
      <AppText muted>{t('ascendant.intro')}</AppText>

      <DateFields
        label={t('ascendant.date')}
        value={date}
        onChange={setDate}
        labels={{ day: t('birth.day'), month: t('birth.month'), year: t('birth.year') }}
        error={errors.date}
      />
      <Field
        label={t('ascendant.time')}
        hint={t('ascendant.timeHint')}
        value={time}
        onChangeText={(v) => setTime(v.replace(/[^\d:]/g, '').slice(0, 5))}
        placeholder={t('birth.timePlaceholder')}
        keyboardType="numbers-and-punctuation"
        error={errors.time}
      />
      <Field
        label={t('ascendant.place')}
        hint={place ? t('ascendant.placeFound', { name: place.name }) : t('ascendant.placeHint')}
        value={placeText}
        onChangeText={(v) => {
          setPlaceText(v);
          setPlace(null);
        }}
        autoCorrect={false}
        error={errors.place}
        returnKeyType="search"
        onSubmitEditing={() => void findPlace()}
      />
      <Button kind="secondary" label={busy === 'place' ? t('ascendant.searching') : t('ascendant.search')} busy={busy === 'place'} onPress={() => void findPlace()} />

      <View style={styles.block}>
        <AppText variant="small" style={styles.label}>
          {t('ascendant.timeZone')}
        </AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.chips}>
          {zones.map((z) => (
            <Chip
              key={z}
              label={z.replace(/_/g, ' ')}
              selected={!otherZone.trim() && z === zone}
              onPress={() => {
                setZone(z);
                setOtherZone('');
              }}
            />
          ))}
        </ScrollView>
        <Field label={t('ascendant.otherZone')} value={otherZone} onChangeText={setOtherZone} autoCapitalize="none" autoCorrect={false} hint={t('ascendant.timeZoneHint')} error={errors.timeZone} />
      </View>

      <AppText variant="caption">{t('ascendant.privacy')}</AppText>
      {errors.form && <Notice tone="error" text={errors.form} />}
      <Button label={busy === 'calc' ? t('ascendant.calculating') : t('ascendant.submit')} busy={busy === 'calc'} onPress={() => void calculate()} />

      {result && (
        <Panel tone="accent">
          <AppText variant="eyebrow" accessibilityRole="header">
            {t('ascendant.result')}
          </AppText>
          <View style={styles.resultRow}>
            <AppText style={styles.glyph} importantForAccessibility="no">
              {SIGN_GLYPHS[result.ascendant.sign]}
            </AppText>
            <AppText variant="title">{result.ascendant.name ?? t(`signNames.${result.ascendant.sign}`)}</AppText>
          </View>
          <AppText variant="small" muted>
            {t('ascendant.degree', { degree: result.ascendant.degree.toFixed(1), sign: result.ascendant.name ?? t(`signNames.${result.ascendant.sign}`) })}
          </AppText>
          {result.ascendant.text ? <AppText>{result.ascendant.text}</AppText> : null}
          <View style={styles.facts}>
            <AppText>
              {t('ascendant.sun')}: {result.sun.name ?? t(`signNames.${result.sun.sign}`)}
            </AppText>
            <AppText>
              {t('ascendant.moon')}: {result.moon.name ?? t(`signNames.${result.moon.sign}`)}
            </AppText>
          </View>
          {result.moon.note ? <Notice text={result.moon.note} /> : null}
          {result.zoneMismatch && result.zoneMismatchNote ? <Notice tone="error" text={result.zoneMismatchNote} /> : null}
          <AppText variant="caption">{t('ascendant.utc', { date: result.utc.date, time: result.utc.time, offset: result.utc.offset })}</AppText>
        </Panel>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: space.sm },
  label: { fontWeight: '500' },
  bar: { marginHorizontal: -space.xl, flexGrow: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.xl },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  glyph: { fontSize: 36, lineHeight: 42, color: colors.accent },
  facts: { gap: space.xs },
});
