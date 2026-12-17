import { View } from 'react-native';

import type { PersonalType } from '@/api/personalTypes';
import type { StringKey } from '@/i18n/types';
import { useT } from '@/state/settings';
import { Icon } from '@/ui/Icon';
import { Panel } from '@/ui/Panel';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

import { PREVIEW_SECTIONS } from './hub';

/**
 * An honest preview for members who cannot open a text yet: its real sections with the text
 * itself left out (shown as quiet lines), and a note that the content is written personally.
 */
export function StructurePreview({ type }: { type: PersonalType }) {
  const t = useT();
  const styles = useStyles();
  return (
    <Panel tone="sunken">
      <AppText variant="eyebrow">{t('forYou.previewTitle')}</AppText>
      <View style={styles.list}>
        {PREVIEW_SECTIONS[type].map((key, i) => (
          <View key={key} style={styles.row}>
            <View style={styles.dot}>
              <Icon name="checkmark" size={13} />
            </View>
            <View style={styles.body}>
              <AppText variant="smallStrong">{t(`forYou.web.${key}` as StringKey)}</AppText>
              <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.lines}>
                <View style={[styles.line, { width: `${92 - ((i * 13) % 30)}%` }]} />
                <View style={[styles.line, { width: `${64 - ((i * 7) % 20)}%` }]} />
              </View>
            </View>
          </View>
        ))}
      </View>
      <AppText variant="caption">{t('forYou.previewNote')}</AppText>
    </Panel>
  );
}

const useStyles = makeStyles((c) => ({
  list: { gap: space.md },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  body: { flex: 1, gap: space.xs + 2 },
  lines: { gap: 5 },
  line: { height: 7, borderRadius: radius.pill, backgroundColor: c.skeletonHighlight },
}));
