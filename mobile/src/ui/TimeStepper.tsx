import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { colors, fonts, HIT, radius, space } from './theme';

const STEP = 15;

/**
 * Time of day in 15-minute steps: two large buttons and the time between them. Works with
 * screen readers as an adjustable control (swipe up / down) as well.
 */
export function TimeStepper({
  value,
  label,
  earlierLabel,
  laterLabel,
  onChange,
}: {
  value: string;
  label: string;
  earlierLabel: string;
  laterLabel: string;
  onChange: (deltaMinutes: number) => void;
}) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(e.nativeEvent.actionName === 'increment' ? STEP : -STEP)}
    >
      <StepButton icon="remove" label={earlierLabel} onPress={() => onChange(-STEP)} />
      <AppText style={styles.time}>{value}</AppText>
      <StepButton icon="add" label={laterLabel} onPress={() => onChange(STEP)} />
    </View>
  );
}

function StepButton({ icon, label, onPress }: { icon: 'add' | 'remove'; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={24} color={colors.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xl, paddingVertical: space.md },
  time: { fontFamily: fonts.display, fontSize: 48, lineHeight: 56, minWidth: 140, textAlign: 'center', color: colors.ink },
  step: {
    width: HIT + 8,
    height: HIT + 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
});
