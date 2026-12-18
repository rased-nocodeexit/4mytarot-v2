import { View } from 'react-native';

import { useT } from '@/state/settings';
import { Field } from '@/ui/Field';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, space } from '@/ui/theme';

export interface PersonDraft {
  name: string;
  day: string;
  month: string;
  year: string;
  time: string;
}

export const emptyPerson: PersonDraft = { name: '', day: '', month: '', year: '', time: '' };

/** "YYYY-MM-DD" (and "HH:MM") → the draft fields. */
export function personFrom(name: string | null | undefined, iso: string | null | undefined, time: string | null | undefined): PersonDraft {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  return { name: name ?? '', day: m ? String(Number(m[3])) : '', month: m ? String(Number(m[2])) : '', year: m ? m[1] : '', time: time?.slice(0, 5) ?? '' };
}

const digits = (v: string, max: number) => v.replace(/\D/g, '').slice(0, max);

/** One person of the East-West analysis: name (optional), date of birth, time of birth (optional). */
export function PersonFields({
  value,
  onChange,
  labels,
  dateError,
  timeError,
}: {
  value: PersonDraft;
  onChange: (next: PersonDraft) => void;
  labels: { name: string; namePlaceholder: string; date: string; time: string; timeHint: string };
  dateError?: string | null;
  timeError?: string | null;
}) {
  const t = useT();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <Field label={labels.name} placeholder={labels.namePlaceholder} value={value.name} onChangeText={(name) => onChange({ ...value, name })} maxLength={80} autoCapitalize="words" textContentType="givenName" />
      <View style={styles.group} accessibilityRole="none">
        <AppText variant="small" style={styles.label}>
          {labels.date}
        </AppText>
        <View style={styles.row}>
          <View style={styles.small}>
            <Field label={t('compat.day')} value={value.day} onChangeText={(v) => onChange({ ...value, day: digits(v, 2) })} keyboardType="number-pad" maxLength={2} placeholder="DD" />
          </View>
          <View style={styles.small}>
            <Field label={t('compat.month')} value={value.month} onChangeText={(v) => onChange({ ...value, month: digits(v, 2) })} keyboardType="number-pad" maxLength={2} placeholder="MM" />
          </View>
          <View style={styles.large}>
            <Field label={t('compat.year')} value={value.year} onChangeText={(v) => onChange({ ...value, year: digits(v, 4) })} keyboardType="number-pad" maxLength={4} placeholder="YYYY" />
          </View>
        </View>
        {dateError ? (
          <AppText variant="small" style={styles.error} accessibilityLiveRegion="polite">
            {dateError}
          </AppText>
        ) : null}
      </View>
      <Field
        label={labels.time}
        hint={labels.timeHint}
        error={timeError}
        placeholder={t('compat.timePlaceholder')}
        value={value.time}
        onChangeText={(v) => onChange({ ...value, time: v.replace(/[^\d:.]/g, '').slice(0, 5) })}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
      />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.md },
  group: { gap: space.xs + 2 },
  label: { fontFamily: fonts.bodyMedium, color: c.ink },
  row: { flexDirection: 'row', gap: space.sm },
  small: { flex: 1 },
  large: { flex: 1.4 },
  error: { color: c.danger },
}));
