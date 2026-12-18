import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, type ColorValue } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { useTheme } from '@/ui/ThemeProvider';
import { fonts } from '@/ui/theme';

type IconName = keyof typeof Ionicons.glyphMap;

type IconProps = { focused: boolean; color: ColorValue; size: number };

function TabIcon({ focused, color, size, active, inactive }: IconProps & { active: IconName; inactive: IconName }) {
  return <Ionicons name={focused ? active : inactive} size={size - 1} color={color as string} />;
}

const icon = (active: IconName, inactive: IconName) =>
  function Icon(props: IconProps) {
    return <TabIcon {...props} active={active} inactive={inactive} />;
  };

/**
 * Five tabs: Today (daily card, moon, sign) · Draw (readings, spreads, quick tools) · For you
 * (the personal premium hub and insights) · Explore (astrology, compatibility, tools, lexicon,
 * articles) · Journal. Account and settings open from the avatar at the top of every tab.
 */
export default function TabsLayout() {
  const t = useT();
  const { colors, scheme } = useTheme();
  const ios = Platform.OS === 'ios';
  return (
    <Tabs
      screenListeners={{ tabPress: () => void haptics.select() }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarStyle: {
          backgroundColor: ios ? 'transparent' : colors.surfaceFloat,
          borderTopColor: colors.line,
          borderTopWidth: StyleSheet.hairlineWidth,
          ...(ios ? { position: 'absolute' as const } : {}),
          ...(Platform.OS === 'web' ? { height: 64, paddingBottom: 8 } : {}),
        },
        tabBarBackground: ios ? () => <BlurView tint={scheme === 'dark' ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} intensity={90} style={StyleSheet.absoluteFill} /> : undefined,
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 10.5, letterSpacing: -0.1 },
        tabBarAllowFontScaling: false,
        sceneStyle: { backgroundColor: colors.surface },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.today'), tabBarIcon: icon('sunny', 'sunny-outline') }} />
      <Tabs.Screen name="draw" options={{ title: t('tabs.draw'), tabBarIcon: icon('layers', 'layers-outline') }} />
      <Tabs.Screen name="foryou" options={{ title: t('tabs.forYou'), tabBarIcon: icon('sparkles', 'sparkles-outline') }} />
      <Tabs.Screen name="explore" options={{ title: t('tabs.explore'), tabBarIcon: icon('compass', 'compass-outline') }} />
      <Tabs.Screen name="journal" options={{ title: t('tabs.journal'), tabBarIcon: icon('book', 'book-outline') }} />
    </Tabs>
  );
}
