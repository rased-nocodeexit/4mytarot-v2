import { router, Stack, type Href } from 'expo-router';
import type { ReactNode } from 'react';

import type { PartnerArea } from '@/api/partnerTypes';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { PageTitle } from '@/ui/SectionHeader';
import { ErrorState, SkeletonCard } from '@/ui/states';

import { GatePanel, PausedNotice } from './ui';
import { usePartnerArea } from './usePartnerArea';

/**
 * Frame of the partner area's sub-screens: title, loading and error states, the website's gate
 * (pending, rejected, no code yet) and the paused notice. Not a partner (or signed out) → back
 * to the partner home, which explains the programme.
 */
export function PartnerScreen({
  title,
  lead,
  children,
  allowGated,
}: {
  title: string;
  lead?: string;
  children: (data: PartnerArea) => ReactNode;
  /** Show the content also while gated (the profile). */
  allowGated?: boolean;
}) {
  const { t } = useSettings();
  const area = usePartnerArea();
  const data = area.data?.isPartner ? area.data : null;
  return (
    <Screen underHeader onRefresh={data ? area.reload : undefined} refreshing={area.refreshing}>
      <Stack.Screen options={{ title }} />
      <PageTitle title={title} lead={lead} />
      {area.status === 'loading' ? (
        <>
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </>
      ) : area.status === 'error' ? (
        <ErrorState code={area.error} onRetry={area.reload} />
      ) : !data ? (
        <Button label={t('partner.app.settingsRow')} icon="arrow-back" onPress={() => router.replace('/partner' as Href)} />
      ) : data.gate && !allowGated ? (
        <GatePanel gate={data.gate} />
      ) : (
        <>
          <PausedNotice paused={data.paused} />
          {children(data)}
        </>
      )}
    </Screen>
  );
}
