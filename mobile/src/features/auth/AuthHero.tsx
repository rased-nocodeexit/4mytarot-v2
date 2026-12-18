import { View } from 'react-native';

import { Icon, type IconName } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

/** The top of the account screens: an icon in a gold disc and the intro line. */
export function AuthHero({ icon, text, title }: { icon: IconName; text?: string; title?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.hero}>
      <View style={styles.disc}>
        <Icon name={icon} size={30} />
      </View>
      {title ? (
        <AppText variant="title" center>
          {title}
        </AppText>
      ) : null}
      {text ? (
        <AppText muted center style={styles.text}>
          {text}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  hero: { alignItems: 'center', gap: space.md, paddingVertical: space.md },
  disc: { width: 68, height: 68, borderRadius: 34, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  text: { maxWidth: 440 },
}));
