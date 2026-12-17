import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { isApiError } from '@/api';
import { SignGlyph } from '@/features/astro/SignGlyph';
import { DateFields, emptyDate, isoOf, numbersOf, partsOf, type DateParts } from '@/features/DateFields';
import { haptics } from '@/lib/haptics';
import { moonSignOf, parseDate, sunSign } from '@/lib/astro';
import { useBirth } from '@/state/birth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/**
 * Birth data: date (for the sun sign), optional time and place (for the moon and rising sign).
 * Signed in it is saved in the account (shared with the website's astro profile), otherwise on
 * the device.
 */
export default function BirthScreen() {
  const { birth } = useBirth();
  // Re-initialised when the birth data arrives (the account's profile loads after the screen).
  return <BirthScreenForm key={[birth.date, birth.time, birth.place].join('|')} />;
}

function BirthScreenForm() {
  const t = useT();
  const styles = useStyles();
  const { birth, save, synced } = useBirth();
  const [date, setDate] = useState<DateParts>(() => partsOf(birth.date));
  const [time, setTime] = useState(birth.time ?? '');
  const [place, setPlace] = useState(birth.place ?? '');
  const [errors, setErrors] = useState<{ date?: string; time?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const { day, month, year } = numbersOf(date);
  const iso = date.day || date.month || date.year ? isoOf(day, month, year) : null;
  const preview = iso && parseDate(iso) ? sunSign(iso) : null;
  const moon = iso && parseDate(iso) ? moonSignOf(iso, /^\d{2}:\d{2}$/.test(time.trim()) ? time.trim() : null) : null;

  const submit = async (clear = false) => {
    const next: typeof errors = {};
    const thisYear = new Date().getFullYear();
    if (!clear && iso && (!parseDate(iso) || year < 1900 || year > thisYear)) next.date = t('birth.invalidDate');
    if (!clear && time.trim() && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time.trim())) next.time = t('birth.invalidTime');
    setErrors(next);
    setDone(false);
    if (Object.keys(next).length) {
      haptics.warning();
      return;
    }
    setBusy(true);
    try {
      await save(clear ? { date: null, time: null, place: null } : { date: iso, time: time.trim() || null, place: place.trim() || null });
      haptics.success();
      if (clear) {
        setDate(emptyDate);
        setTime('');
        setPlace('');
      }
      setDone(true);
      if (!clear && router.canGoBack()) router.back();
    } catch (e) {
      setErrors({ form: t(`errors.${isApiError(e) ? e.code : 'unknown'}`) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <AppText muted>{t('birth.intro')}</AppText>
      <Notice text={synced ? t('birth.synced') : t('birth.local')} />
      <Panel>
        <DateFields
          label={t('birth.date')}
          value={date}
          onChange={setDate}
          labels={{ day: t('birth.day'), month: t('birth.month'), year: t('birth.year') }}
          error={errors.date}
        />
        {preview ? (
          <Appear>
            <View
              style={styles.preview}
              accessible
              accessibilityLiveRegion="polite"
              accessibilityLabel={t('birth.yourSign', { sign: t(`signNames.${preview}`) })}
            >
              <SignGlyph sign={preview} size={40} solid />
              <View style={styles.flex}>
                <AppText variant="bodyStrong" accent>
                  {t('birth.yourSign', { sign: t(`signNames.${preview}`) })}
                </AppText>
                {moon ? (
                  <AppText variant="caption">
                    {t('cosmos.moonSigns.yours')}: {t(`signNames.${moon.sign}`)}
                    {moon.exact ? '' : ' ≈'}
                  </AppText>
                ) : null}
              </View>
            </View>
          </Appear>
        ) : null}
      </Panel>
      <Panel>
        <Field
          label={t('birth.time')}
          value={time}
          onChangeText={(v) => setTime(v.replace(/[^\d:]/g, '').slice(0, 5))}
          placeholder={t('birth.timePlaceholder')}
          keyboardType="numbers-and-punctuation"
          error={errors.time}
        />
        <Field label={t('birth.place')} value={place} onChangeText={setPlace} maxLength={200} placeholder={t('ascendant.placeHint')} />
      </Panel>
      {errors.form ? <Notice tone="error" text={errors.form} /> : null}
      {done ? <Notice tone="success" text={t('birth.saved')} /> : null}
      <Button label={t('birth.save')} busy={busy} onPress={() => void submit()} />
      {birth.date || birth.time || birth.place ? <Button kind="ghost" label={t('birth.clear')} onPress={() => void submit(true)} /> : null}
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: 14,
    backgroundColor: c.accentSoft,
    borderWidth: 1,
    borderColor: c.lineStrong,
  },
  flex: { flex: 1, gap: 2 },
}));
