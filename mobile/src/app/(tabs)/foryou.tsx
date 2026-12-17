import { TabHeader } from '@/features/TabHeader';
import { useT } from '@/state/settings';
import { Screen } from '@/ui/Screen';

/** For you: the premium personal hub (built in milestone 4, see forYou). */
export default function ForYou() {
  const t = useT();
  return (
    <Screen>
      <TabHeader title={t('tabs.forYou')} />
    </Screen>
  );
}
