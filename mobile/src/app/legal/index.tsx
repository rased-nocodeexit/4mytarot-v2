import { router, Stack, type Href } from 'expo-router';

import { LEGAL_MENU, legalTitleKey } from '@/features/library/legal';
import type { IconName } from '@/ui/Icon';
import { useSettings } from '@/state/settings';
import { NavRow, RowGroup } from '@/ui/NavRow';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';

const ICONS: Record<string, IconName> = {
  privacy: 'shield-checkmark-outline',
  terms: 'document-text-outline',
  imprint: 'business-outline',
  disclaimer: 'information-circle-outline',
  'ads-disclaimer': 'megaphone-outline',
  'affiliate-terms': 'people-circle-outline',
  'delete-account': 'trash-outline',
};

/** Legal: privacy, terms, imprint, disclaimer, account deletion, and the contact form. */
export default function LegalIndex() {
  const { t } = useSettings();
  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t('library.legal.title') }} />
      <PageTitle title={t('library.legal.title')} lead={t('library.legal.lead')} />
      <RowGroup>
        {LEGAL_MENU.map((page) => (
          <NavRow key={page} grouped icon={ICONS[page]} title={t(legalTitleKey(page))} onPress={() => router.push(`/legal/${page}` as Href)} />
        ))}
      </RowGroup>
      <RowGroup>
        <NavRow grouped icon="mail-outline" title={t('library.contact.title')} text={t('library.contact.subtitle')} onPress={() => router.push('/contact' as Href)} />
      </RowGroup>
    </Screen>
  );
}
