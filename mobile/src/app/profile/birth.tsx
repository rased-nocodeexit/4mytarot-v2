import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { isApiError } from '@/api';
import { SignGlyph } from '@/features/astro/SignGlyph';
import { SignChoice } from '@/features/astroProfile/SignChoice';
import { DateFields, emptyDate, isoOf, numbersOf, partsOf, type DateParts } from '@/features/DateFields';
import { haptics } from '@/lib/haptics';
import { moonSignOf, parseDate, sunSign, type Sign } from '@/lib/astro';
import { useBirth } from '@/state/birth';
import { useT, type ChosenSigns } from '@/state/settings';
import { Button } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { Field } from '@/ui/Field';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/**
 * Birth data: date (for the sun sign), optional time and place (for the moon and rising sign).
 * Signed in it is saved in the account (shared with the website's astro profile), otherwise on
 * the device. Like the website's astro profile, the signs can also be chosen by hand instead
 * (`?mode=manual`): for whoever has no birth data at hand; chosen signs win over calculated ones.
 */
export default function BirthScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const t = useT();
  const { birth, chosen, synced } = useBirth();
  const [birthSeed, onBirthSaving] = useSeedKey([birth.date, birth.time, birth.place].join('|'));
  const [signsSeed, onSignsSaving] = useSeedKey([chosen.sun, chosen.moon, chosen.rising].join('|'));
  // The website's rule: manual mode when signs were chosen without a birth date.
  const [mode, setMode] = useState<'auto' | 'manual'>(() => (params.mode === 'manual' || (!birth.date && (chosen.sun || chosen.moon)) ? 'manual' : 'auto'));
  return (
    <Screen underHeader>
      <Segmented
        label={t('forYou.web.astroProfile.title')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'auto', label: t('astroPlus.web.astroProfile.autoCalculate') },
          { value: 'manual', label: t('astroPlus.web.astroProfile.manualSelect') },
        ]}
      />
      <Notice text={synced ? t('birth.synced') : t('birth.local')} />
      {/* Re-initialised when the data arrive (the account's profile loads after the screen), not by their own save. */}
      {mode === 'auto' ? (
        <BirthScreenForm key={birthSeed} onSaving={onBirthSaving} />
      ) : (
        <ManualSignsForm key={signsSeed} onSaving={onSignsSaving} />
      )}
    </Screen>
  );
}

/**
 * A form's key: it follows data that arrive later, but not the form's own save (that remount
 * dropped the confirmation, e.g. after removing the chosen signs).
 */
function useSeedKey(current: string): [string, (own: string) => void] {
  const [seed, setSeed] = useState(current);
  const [own, setOwn] = useState<string | null>(null);
  if (current !== seed && current !== own) setSeed(current);
  return [seed, setOwn];
}

function BirthScreenForm({ onSaving }: { onSaving: (key: string) => void }) {
  const t = useT();
  const styles = useStyles();
  const { birth, chosen, save } = useBirth();
  const dialog = useDialog();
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
    if (clear) {
      const ok = await dialog.confirm({ icon: 'trash-outline', title: t('dialog.birth.title'), message: t('dialog.birth.text'), confirmLabel: t('dialog.birth.confirm'), destructive: true });
      if (!ok) return;
    }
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
      const nextBirth = clear ? { date: null, time: null, place: null } : { date: iso, time: time.trim() || null, place: place.trim() || null };
      onSaving([nextBirth.date, nextBirth.time, nextBirth.place].join('|'));
      await save(nextBirth);
      haptics.success();
      if (clear) {
        setDate(emptyDate);
        setTime('');
        setPlace('');
        dialog.toast(t('dialog.birth.done'));
      }
      // Removing is confirmed by the toast; the inline note is for saving.
      setDone(!clear);
      if (!clear && router.canGoBack()) router.back();
    } catch (e) {
      setErrors({ form: t(`errors.${isApiError(e) ? e.code : 'unknown'}`) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AppText muted>{t('birth.intro')}</AppText>
      {chosen.sun || chosen.moon ? <Notice text={t('astroPlus.signs.autoReplaces')} /> : null}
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
    </>
  );
}

/** The signs chosen by hand (the website's manual mode): saved as the account's overrides, or on the device. */
function ManualSignsForm({ onSaving }: { onSaving: (key: string) => void }) {
  const t = useT();
  const { chosen, saveSigns } = useBirth();
  const dialog = useDialog();
  const [signs, setSigns] = useState<ChosenSigns>(chosen);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const any = !!(chosen.sun || chosen.moon || chosen.rising);
  const set = (kind: keyof ChosenSigns) => (sign: Sign | null) => {
    setMessage(null);
    setSigns((prev) => ({ ...prev, [kind]: sign }));
  };

  const submit = async (clear = false) => {
    if (clear) {
      const ok = await dialog.confirm({ icon: 'trash-outline', title: t('dialog.birth.signsTitle'), message: t('dialog.birth.signsText'), confirmLabel: t('dialog.birth.confirm'), destructive: true });
      if (!ok) return;
    }
    const next = clear ? { sun: null, moon: null, rising: null } : signs;
    if (!clear && !next.sun) {
      haptics.warning();
      setMessage({ tone: 'error', text: t('astroPlus.signs.needSun') });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      onSaving([next.sun, next.moon, next.rising].join('|'));
      await saveSigns(next);
      haptics.success();
      if (clear) {
        setSigns(next);
        dialog.toast(t('dialog.birth.signsDone'));
      } else setMessage({ tone: 'success', text: `${t('astroPlus.web.astroProfile.saved')} – ${t('astroPlus.web.astroProfile.savedDescription')}` });
      if (!clear && router.canGoBack()) router.back();
    } catch (e) {
      setMessage({ tone: 'error', text: t(`errors.${isApiError(e) ? e.code : 'unknown'}`) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AppText muted>{t('astroPlus.signs.chooseText')}</AppText>
      <Panel>
        <SignChoice icon="sunny" label={t('forYou.web.astroChart.sunSign')} hint={t('forYou.web.astroProfile.sunSignHint')} value={signs.sun} onChange={set('sun')} />
      </Panel>
      <Panel>
        <SignChoice icon="moon" label={t('forYou.web.astroChart.moonSign')} hint={t('forYou.web.astroProfile.moonSignHint')} value={signs.moon} onChange={set('moon')} />
      </Panel>
      <Panel>
        <SignChoice icon="arrow-up-circle" label={t('forYou.web.astroChart.risingSign')} value={signs.rising} onChange={set('rising')} />
      </Panel>
      {message ? <Notice tone={message.tone} text={message.text} /> : null}
      <Button label={t('birth.save')} busy={busy} onPress={() => void submit()} />
      {any ? <Button kind="ghost" label={t('astroPlus.signs.clear')} onPress={() => void submit(true)} /> : null}
      <AppText variant="caption" center>
        {t('astroPlus.web.astroProfile.manualNote')}
      </AppText>
    </>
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
