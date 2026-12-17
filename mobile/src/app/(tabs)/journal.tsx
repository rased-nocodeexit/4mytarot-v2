import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ReadingRow } from '@/features/ReadingRow';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

/** Journal: saved readings (account and device), their notes and moods, and the recurring cards. */
export default function Journal() {
  const t = useT();
  const { status } = useAuth();
  const { card } = useContent();
  const { readings, recurring, accountState, accountError, refresh, uploadOffer, uploadLocal, dismissUpload } = useJournal();
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ uploaded: number; failed: number } | null>(null);

  const upload = async () => {
    setUploading(true);
    setUploadResult(await uploadLocal());
    setUploading(false);
  };

  // Readings saved on the website meanwhile show up when the tab opens.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  return (
    <Screen>
      <View style={styles.head}>
        <AppText variant="display">{t('journal.title')}</AppText>
        <AppText muted>{t('journal.intro')}</AppText>
      </View>

      {status !== 'signedIn' && (
        <Panel tone="accent">
          <AppText variant="small">{t('journal.signedOutHint')}</AppText>
          <Button kind="secondary" label={t('settings.signInPrompt')} onPress={() => router.push('/account')} />
        </Panel>
      )}

      {uploadOffer > 0 && (
        <Panel tone="accent">
          <AppText variant="bodyStrong">{t('journal.uploadTitle')}</AppText>
          <AppText variant="small">{t('journal.uploadText', { count: uploadOffer })}</AppText>
          <Button label={t('journal.uploadButton')} busy={uploading} onPress={upload} />
          {!uploading && <Button kind="ghost" label={t('journal.uploadKeep')} onPress={dismissUpload} />}
        </Panel>
      )}
      {uploadResult && uploadResult.uploaded > 0 && <Notice tone="success" text={t('journal.uploadDone', { count: uploadResult.uploaded })} />}
      {uploadResult && uploadResult.failed > 0 && <Notice tone="error" text={t('journal.uploadFailed', { count: uploadResult.failed })} />}

      <Panel>
        <AppText variant="heading">{t('journal.recurringTitle')}</AppText>
        <AppText variant="small" muted>
          {t('journal.recurringText')}
        </AppText>
        {recurring.length === 0 ? (
          <AppText variant="small">{t('journal.recurringEmpty')}</AppText>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.recurring}>
            {recurring.map((r) => {
              const info = card(r.cardId);
              if (!info) return null;
              return (
                <View key={r.cardId} style={styles.recurringItem} accessible accessibilityLabel={`${info.name}, ${t('journal.times', { count: r.count })}`}>
                  <CardImage cardKey={info.key} width={64} />
                  <AppText variant="caption" center numberOfLines={2} style={styles.recurringName}>
                    {info.name}
                  </AppText>
                  <AppText variant="bodyStrong" accent center>
                    {t('journal.times', { count: r.count })}
                  </AppText>
                </View>
              );
            })}
          </ScrollView>
        )}
      </Panel>

      <AppText variant="eyebrow">{t('journal.readings')}</AppText>
      {accountState === 'error' && (
        <>
          <Notice tone="error" text={`${t('journal.loadError')} ${accountError ? t(`errors.${accountError}`) : ''}`} />
          <Button kind="secondary" label={t('common.retry')} onPress={refresh} />
        </>
      )}
      {accountState === 'loading' && readings.length === 0 && <AppText muted>{t('common.loading')}</AppText>}
      {readings.length === 0 && accountState !== 'loading' ? (
        <Panel>
          <AppText>{t('journal.empty')}</AppText>
          <Button label={t('today.layReading')} onPress={() => router.navigate('/draw')} />
        </Panel>
      ) : (
        readings.map((r) => <ReadingRow key={r.id} reading={r} onPress={() => router.push({ pathname: '/reading/[id]', params: { id: r.id } })} />)
      )}
    </Screen>
  );
}


const styles = StyleSheet.create({
  head: { gap: space.sm },
  recurring: { gap: space.md, paddingVertical: space.xs },
  recurringItem: { width: 84, alignItems: 'center', gap: 4 },
  recurringName: { minHeight: 34 },
});
