import { View } from 'react-native';

import { Field } from '@/ui/Field';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, space } from '@/ui/theme';

export interface DateParts {
  day: string;
  month: string;
  year: string;
}

export const emptyDate: DateParts = { day: '', month: '', year: '' };

/** "YYYY-MM-DD" → the three fields. */
export const partsOf = (iso: string | null | undefined): DateParts => {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  return m ? { day: String(Number(m[3])), month: String(Number(m[2])), year: m[1] } : emptyDate;
};

/** The fields → numbers (NaN when empty or not a number). */
export const numbersOf = (p: DateParts) => ({ day: Number.parseInt(p.day, 10), month: Number.parseInt(p.month, 10), year: Number.parseInt(p.year, 10) });

export const isoOf = (day: number, month: number, year: number) => `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const digits = (v: string, max: number) => v.replace(/\D/g, '').slice(0, max);

/**
 * Day, month and (optionally) year as three number fields: quick to type with the number pad,
 * readable by screen readers, no native date picker needed (works the same on the web preview).
 */
export function DateFields({
  label,
  value,
  onChange,
  labels,
  withYear = true,
  error,
}: {
  label: string;
  value: DateParts;
  onChange: (next: DateParts) => void;
  labels: { day: string; month: string; year: string };
  withYear?: boolean;
  error?: string | null;
}) {
  const styles = useStyles();
  return (
    <View style={styles.wrap} accessibilityRole="none">
      <AppText variant="small" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.row}>
        <View style={styles.small}>
          <Field label={labels.day} value={value.day} onChangeText={(v) => onChange({ ...value, day: digits(v, 2) })} keyboardType="number-pad" maxLength={2} placeholder="DD" />
        </View>
        <View style={styles.small}>
          <Field label={labels.month} value={value.month} onChangeText={(v) => onChange({ ...value, month: digits(v, 2) })} keyboardType="number-pad" maxLength={2} placeholder="MM" />
        </View>
        {withYear && (
          <View style={styles.large}>
            <Field label={labels.year} value={value.year} onChangeText={(v) => onChange({ ...value, year: digits(v, 4) })} keyboardType="number-pad" maxLength={4} placeholder="YYYY" />
          </View>
        )}
      </View>
      {error ? (
        <AppText variant="small" style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.xs + 2 },
  label: { fontFamily: fonts.bodyMedium, color: c.ink },
  row: { flexDirection: 'row', gap: space.sm },
  small: { flex: 1 },
  large: { flex: 1.4 },
  error: { color: c.danger },
}));
