import type { ReactNode } from 'react';
import { Platform, Pressable, Switch, View, StyleSheet } from 'react-native';

import { haptics } from '@/lib/haptics';
import { Icon, type IconName } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/** A settings group: a small caption above a framed card whose rows are separated by hairlines. */
export function SettingsGroup({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  const styles = useStyles();
  const items = (Array.isArray(children) ? children.flat() : [children]).filter(Boolean);
  return (
    <View style={styles.group}>
      {title ? (
        <AppText variant="eyebrow" accessibilityRole="header" style={styles.groupTitle}>
          {title}
        </AppText>
      ) : null}
      <View style={styles.card}>
        {items.map((child, i) => (
          <View key={i}>
            {i > 0 ? <View style={styles.divider} /> : null}
            {child}
          </View>
        ))}
      </View>
      {footer ? (
        <AppText variant="caption" style={styles.footer}>
          {footer}
        </AppText>
      ) : null}
    </View>
  );
}

/** A tappable row: icon, title, optional detail, value on the right and a chevron (or an external icon). */
export function SettingsRow({
  icon,
  title,
  text,
  value,
  onPress,
  tone,
  external,
  right,
}: {
  icon?: IconName;
  title: string;
  text?: string;
  value?: string;
  onPress?: () => void;
  tone?: 'danger' | 'accent';
  external?: boolean;
  right?: ReactNode;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const color = tone === 'danger' ? colors.danger : tone === 'accent' ? colors.accent : colors.ink;
  const body = (
    <>
      {icon ? (
        <View style={[styles.icon, tone === 'danger' && styles.iconDanger]}>
          <Icon name={icon} size={18} color={tone === 'danger' ? colors.danger : colors.accent} />
        </View>
      ) : null}
      <View style={styles.body}>
        <AppText variant="bodyStrong" style={{ color }}>
          {title}
        </AppText>
        {text ? (
          <AppText variant="small" muted>
            {text}
          </AppText>
        ) : null}
      </View>
      {value ? (
        <AppText variant="small" muted numberOfLines={1} style={styles.value}>
          {value}
        </AppText>
      ) : null}
      {right}
      {onPress ? <Icon name={external ? 'open-outline' : 'chevron-forward'} size={external ? 16 : 18} color={colors.inkMuted} /> : null}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable
      accessibilityRole={external ? 'link' : 'button'}
      accessibilityLabel={[title, value, text].filter(Boolean).join('. ')}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  );
}

/** A row with a switch; the whole row toggles it. */
export function SwitchRow({ icon, title, text, value, onChange, disabled }: { icon?: IconName; title: string; text?: string; value: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const toggle = (on: boolean) => {
    haptics.select();
    onChange(on);
  };
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={text}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => toggle(!value)}
      style={[styles.row, disabled && styles.disabled]}
    >
      {icon ? (
        <View style={styles.icon}>
          <Icon name={icon} size={18} />
        </View>
      ) : null}
      <View style={styles.body}>
        <AppText variant="bodyStrong">{title}</AppText>
        {text ? (
          <AppText variant="small" muted>
            {text}
          </AppText>
        ) : null}
      </View>
      <Switch
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        value={value}
        disabled={disabled}
        onValueChange={toggle}
        trackColor={{ false: colors.surfaceSunken, true: colors.accent }}
        thumbColor={Platform.OS === 'android' ? (value ? colors.accentInk : colors.inkMuted) : undefined}
        ios_backgroundColor={colors.surfaceSunken}
        {...(Platform.OS === 'web' ? ({ activeThumbColor: colors.accentInk } as object) : {})}
      />
    </Pressable>
  );
}

/** One option of a single choice (radio): title, detail, check mark when selected. */
export function ChoiceRow({ title, text, selected, onPress }: { title: string; text?: string; selected: boolean; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={title}
      accessibilityState={{ checked: selected }}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.body}>
        <AppText variant="bodyStrong">{title}</AppText>
        {text ? (
          <AppText variant="small" muted>
            {text}
          </AppText>
        ) : null}
      </View>
      <Icon name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? colors.accent : colors.inkFaint} />
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  group: { gap: space.sm },
  groupTitle: { marginLeft: space.xs },
  card: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: c.lineStrong, marginLeft: space.lg },
  footer: { marginHorizontal: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT + 12, paddingVertical: space.md, paddingHorizontal: space.lg },
  pressed: { backgroundColor: c.surfaceSunken },
  disabled: { opacity: 0.5 },
  icon: { width: 32, height: 32, borderRadius: 10, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  iconDanger: { backgroundColor: c.dangerSoft },
  body: { flex: 1, gap: 2 },
  value: { maxWidth: '40%', textAlign: 'right' },
}));
