import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform, type ColorValue } from 'react-native';

import { useT } from '@/state/settings';
import { colors, fonts } from '@/ui/theme';

type IconName = keyof typeof Ionicons.glyphMap;

type IconProps = { focused: boolean; color: ColorValue; size: number };

function TabIcon({ focused, color, size, active, inactive }: IconProps & { active: IconName; inactive: IconName }) {
  return <Ionicons name={focused ? active : inactive} size={size} color={color as string} />;
}

const icon = (active: IconName, inactive: IconName) =>
  function Icon(props: IconProps) {
    return <TabIcon {...props} active={active} inactive={inactive} />;
  };

export default function TabsLayout() {
  const t = useT();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarStyle: { backgroundColor: colors.surfaceRaised, borderTopColor: colors.line },
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 10, letterSpacing: -0.1 },
        // The web preview has no safe-area inset under the bar; native sizes come from react-navigation.
        ...(Platform.OS === 'web' ? { tabBarStyle: { backgroundColor: colors.surfaceRaised, borderTopColor: colors.line, height: 64, paddingBottom: 8 } } : {}),
        sceneStyle: { backgroundColor: colors.surface },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.today'), tabBarIcon: icon('sunny', 'sunny-outline') }} />
      <Tabs.Screen name="draw" options={{ title: t('tabs.draw'), tabBarIcon: icon('layers', 'layers-outline') }} />
      <Tabs.Screen name="explore" options={{ title: t('tabs.explore'), tabBarIcon: icon('compass', 'compass-outline') }} />
      <Tabs.Screen name="journal" options={{ title: t('tabs.journal'), tabBarIcon: icon('book', 'book-outline') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings'), tabBarIcon: icon('settings', 'settings-outline') }} />
    </Tabs>
  );
}
