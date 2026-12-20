import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { api, isApiError } from '@/api';
import type { AscendantResult } from '@/api/astroTypes';
import { SignGlyph } from '@/features/astro/SignGlyph';
import { writeDeviceRising } from '@/features/astro/rising';
import { DateFields, isoOf, numbersOf, partsOf, type DateParts } from '@/features/DateFields';
import { haptics } from '@/lib/haptics';
import { parseDate } from '@/lib/astro';
import { COMMON_ZONES, deviceTimeZone, isValidTimeZone, searchPlace, type Place } from '@/lib/geocode';
import { useAuth } from '@/state/auth';
import { useBirth } from '@/state/birth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Field } from '@/ui/Field';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { fonts, space } from '@/ui/theme';

type Errors = Partial<Record<'date' | 'time' | 'place' | 'timeZone' | 'form', string>>;

/**
 * Rising sign calculator: date, time and place of birth + the place's time zone → ascendant,
 * sun and moon sign (GET /api/app/v1/astro/ascendant, the website's computation). The place
 * is looked up on the device (OpenStreetMap, src/lib/geocode.ts). The result can be saved to the
 * astro profile: signed in in the account (PATCH /api/me/astro, birth data + rising sign, as the
 * website's calculator does), otherwise on this device.
 */
export default function AscendantScreen() {
  const { birth } = useBirth();
  const current = birthKey(birth);
  // Re-initialised when the birth data arrives (the account's profile loads after the screen), but
  // not by the form's own save: that remount wiped the result and the "saved" notice.
  const [seed, setSeed] = useState(current);
  const [ownSave, setOwnSave] = useState<string | null>(null);
  if (current !== seed && current !== ownSave) setSeed(current);
  return <AscendantScreenForm key={seed} onSaving={setOwnSave} />;
}

const birthKey = (b: { date: string | null; time: string | null; place: string | null }) => [b.date, b.time, b.place].join('|');

function AscendantScreenForm({ onSaving }: { onSaving: (key: string) => void }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const { status, refreshMe } = useAuth();
  const { birth, save: saveBirth } = useBirth();
  const device = deviceTimeZone();
  const [date, setDate] = useState<DateParts>(() => partsOf(birth.date));
  const [time, setTime] = useState(birth.time ?? '');
  const [placeText, setPlaceText] = useState(birth.place ?? '');
  const [place, setPlace] = useState<Place | null>(null);
  const [zone, setZone] = useState(device ?? 'Europe/Zurich');
  const [otherZone, setOtherZone] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<'place' | 'calc' | 'save' | null>(null);
  const [result, setResult] = useState<{ data: AscendantResult; date: string; time: string; place: string } | null>(null);
  const [saved, setSaved] = useState<'account' | 'device' | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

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
      if (hit) haptics.select();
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
    setSaved(null);
    setSaveError(null);
    if (Object.keys(next).length) {
      haptics.warning();
      return;
    }
    const where = place ?? (await findPlace());
    if (!where) return;
    setBusy('calc');
    try {
      const data = await api.ascendant({ date: iso, time: time.trim(), tz, lat: where.lat, lon: where.lon, lang });
      haptics.success();
      setResult({ data, date: iso, time: time.trim(), place: placeText.trim() });
    } catch (e) {
      const server = isApiError(e) ? e.serverCode : null;
      const offline = isApiError(e) && (e.code === 'offline' || e.code === 'network' || e.code === 'timeout');
      haptics.error();
      setErrors({
        form: server === 'not_computable' ? t('ascendant.errors.notComputable') : offline ? t('ascendant.errors.offline') : t('ascendant.errors.failed'),
      });
    } finally {
      setBusy(null);
    }
  };

  /** Saves birth data and rising sign: in the account when signed in, else on this device. */
  const saveToProfile = async () => {
    if (!result) return;
    setBusy('save');
    setSaveError(null);
    const nextBirth = { date: result.date, time: result.time, place: result.place || null };
    onSaving(birthKey(nextBirth));
    try {
      if (status === 'signedIn') {
        await api.updateAstro({ birth: nextBirth, signs: { rising: result.data.ascendant.sign } });
        await refreshMe();
        setSaved('account');
      } else {
        await saveBirth(nextBirth);
        await writeDeviceRising({ sign: result.data.ascendant.sign, ...nextBirth });
        setSaved('device');
      }
      haptics.success();
    } catch (e) {
      setSaveError(t(`errors.${isApiError(e) ? e.code : 'unknown'}`));
    } finally {
      setBusy(null);
    }
  };

  const form = (
    <View style={styles.stack}>
      <Panel>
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
      </Panel>
      <Panel>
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
        <Button
          kind="secondary"
          small
          icon={place ? 'checkmark-circle' : 'search'}
          label={busy === 'place' ? t('ascendant.searching') : t('ascendant.search')}
          busy={busy === 'place'}
          onPress={() => void findPlace()}
        />
        <View style={styles.block}>
          <AppText variant="small" style={styles.label}>
            {t('ascendant.timeZone')}
          </AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bar} contentContainerStyle={styles.chips}>
            {zones.map((z) => (
              <Chip
                key={z}
                small
                label={z.replace(/_/g, ' ')}
                selected={!otherZone.trim() && z === zone}
                onPress={() => {
                  setZone(z);
                  setOtherZone('');
                }}
              />
            ))}
          </ScrollView>
          <Field
            label={t('ascendant.otherZone')}
            value={otherZone}
            onChangeText={setOtherZone}
            autoCapitalize="none"
            autoCorrect={false}
            hint={t('ascendant.timeZoneHint')}
            error={errors.timeZone}
          />
        </View>
      </Panel>
      <AppText variant="caption">{t('ascendant.privacy')}</AppText>
      {errors.form ? <Notice tone="error" text={errors.form} /> : null}
      <Button
        icon="sparkles"
        label={busy === 'calc' ? t('ascendant.calculating') : t('ascendant.submit')}
        busy={busy === 'calc'}
        onPress={() => void calculate()}
      />
    </View>
  );

  const output = result ? (
    <Appear>
      <Panel tone="feature" elevated>
        <AppText variant="eyebrow" accessibilityRole="header">
          {t('ascendant.result')}
        </AppText>
        <View style={styles.resultRow}>
          <SignGlyph sign={result.data.ascendant.sign} size={72} solid />
          <View style={styles.flex}>
            <AppText variant="display">{result.data.ascendant.name ?? t(`signNames.${result.data.ascendant.sign}`)}</AppText>
            <AppText variant="small" muted>
              {t('ascendant.degree', {
                degree: result.data.ascendant.degree.toFixed(1),
                sign: result.data.ascendant.name ?? t(`signNames.${result.data.ascendant.sign}`),
              })}
            </AppText>
          </View>
        </View>
        {result.data.ascendant.text ? <AppText>{result.data.ascendant.text}</AppText> : null}
        <View style={styles.trio}>
          <Trio label={t('ascendant.sun')} value={result.data.sun.name ?? t(`signNames.${result.data.sun.sign}`)} glyph="☉" />
          <Trio label={t('ascendant.moon')} value={result.data.moon.name ?? t(`signNames.${result.data.moon.sign}`)} glyph="☽" />
        </View>
        {result.data.moon.note ? <Notice text={result.data.moon.note} /> : null}
        {result.data.zoneMismatch && result.data.zoneMismatchNote ? <Notice tone="error" text={result.data.zoneMismatchNote} /> : null}
        <AppText variant="caption">{t('ascendant.utc', { date: result.data.utc.date, time: result.data.utc.time, offset: result.data.utc.offset })}</AppText>
        {saved ? (
          <>
            <Notice tone="success" text={saved === 'account' ? t('cosmos.ascendant.savedAccount') : t('cosmos.ascendant.savedDevice')} />
            <Button
              kind="secondary"
              small
              trailingIcon="arrow-forward"
              label={t('cosmos.ascendant.openProfile')}
              onPress={() => router.push('/astro' as Href)}
            />
          </>
        ) : (
          <Button icon="bookmark-outline" label={t('cosmos.ascendant.save')} busy={busy === 'save'} onPress={() => void saveToProfile()} />
        )}
        {saveError ? <Notice tone="error" text={saveError} /> : null}
      </Panel>
    </Appear>
  ) : null;

  return (
    <Screen underHeader wide={tablet}>
      <AppText muted>{t('ascendant.intro')}</AppText>
      {tablet ? (
        <View style={styles.columns}>
          <View style={styles.flex}>{form}</View>
          <View style={styles.flex}>{output}</View>
        </View>
      ) : (
        <>
          {form}
          {output}
        </>
      )}
    </Screen>
  );
}

function Trio({ label, value, glyph }: { label: string; value: string; glyph: string }) {
  const styles = useStyles();
  return (
    <View style={styles.trioCell} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText style={styles.trioGlyph} importantForAccessibility="no">
        {glyph}
      </AppText>
      <View style={styles.flex}>
        <AppText variant="caption">{label}</AppText>
        <AppText variant="bodyStrong">{value}</AppText>
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  stack: { gap: space.lg },
  columns: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  flex: { flex: 1, gap: 2 },
  block: { gap: space.sm },
  label: { fontFamily: fonts.bodyMedium },
  bar: { marginHorizontal: -space.lg, flexGrow: 0 },
  chips: { gap: space.sm, paddingHorizontal: space.lg },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  trio: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  trioCell: {
    flex: 1,
    minWidth: 130,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: 12,
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.line,
  },
  trioGlyph: { fontSize: 22, lineHeight: 26, color: c.accent },
}));
