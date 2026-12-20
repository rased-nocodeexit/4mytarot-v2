import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { facets, filterReadings, NO_FILTER, topicId, topicKey, type JournalFilter } from '@/features/journal/filters';
import { ReadingRow } from '@/features/ReadingRow';
import { TabHeader } from '@/features/TabHeader';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { NavRow } from '@/ui/NavRow';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { ScreenList } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { EmptyState, ErrorState, SkeletonList } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { fonts, HIT, radius, space } from '@/ui/theme';

/**
 * Journal: saved readings (account and device) with search and topic / spread filters, the
 * recurring cards, the monthly insights and the offer to move device readings into the account.
 */
export default function Journal() {
  const t = useT();
  const styles = useStyles();
  const { colors } = useTheme();
  const { tablet } = useLayout();
  const { status } = useAuth();
  const { content, card, spread } = useContent();
  const { readings, recurring, accountState, accountError, refresh, uploadOffer, uploadLocal, dismissUpload } = useJournal();
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ uploaded: number; failed: number } | null>(null);
  const [filter, setFilter] = useState<JournalFilter>(NO_FILTER);
  const [refreshing, setRefreshing] = useState(false);

  const labels = useMemo(() => content.reading?.topics ?? [], [content.reading]);
  const topicLabel = useCallback(
    (key: string) => {
      const id = topicId(key, labels);
      return id ? t(`topics.${id}`) : key.split(' – ')[0];
    },
    [labels, t],
  );
  const spreadName = useCallback((id: string) => spread(id)?.name ?? id, [spread]);

  const topics = useMemo(() => facets(readings.map((r) => topicKey(r, labels))), [readings, labels]);
  const layouts = useMemo(() => facets(readings.map((r) => r.layout)), [readings]);
  const shown = useMemo(
    () => filterReadings(readings, filter, { labels, spreadName, cardName: (id) => card(id)?.name ?? '' }),
    [readings, filter, labels, spreadName, card],
  );
  const filtered = filter.topic !== null || filter.layout !== null || filter.query.trim() !== '';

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

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const recurringPanel = (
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
                <View>
                  <CardImage cardKey={info.key} width={64} />
                  <View style={styles.countBadge}>
                    <AppText style={styles.countText} maxFontSizeMultiplier={1.3}>
                      {t('journal.times', { count: r.count })}
                    </AppText>
                  </View>
                </View>
                <AppText variant="caption" center numberOfLines={2}>
                  {info.name}
                </AppText>
              </View>
            );
          })}
        </ScrollView>
      )}
    </Panel>
  );

  const listTop = (
    <View style={styles.list}>
      <SectionHeader title={t('journal.readings')} text={readings.length ? t('profile.journal.count', { count: shown.length }) : undefined} />

      {readings.length > 0 ? (
        <>
          <View style={styles.search}>
            <Icon name="search" size={18} color={colors.inkMuted} />
            <TextInput
              value={filter.query}
              onChangeText={(query) => setFilter((f) => ({ ...f, query }))}
              placeholder={t('profile.journal.search')}
              placeholderTextColor={colors.inkFaint}
              accessibilityLabel={t('profile.journal.search')}
              accessibilityHint={t('profile.journal.searchHint')}
              selectionColor={colors.accent}
              keyboardAppearance={colors.scheme}
              returnKeyType="search"
              style={styles.searchInput}
            />
            {filter.query ? (
              <Pressable accessibilityRole="button" accessibilityLabel={t('ui.close')} hitSlop={10} onPress={() => setFilter((f) => ({ ...f, query: '' }))} style={({ pressed }) => pressed && { opacity: 0.6 }}>
                <Icon name="close-circle" size={18} color={colors.inkMuted} />
              </Pressable>
            ) : null}
          </View>
          {topics.length > 1 ? (
            <FacetRow
              label={t('profile.journal.topic')}
              all={t('profile.journal.all')}
              items={topics.map((f) => ({ value: f.value, label: topicLabel(f.value) }))}
              value={filter.topic}
              onChange={(topic) => setFilter((f) => ({ ...f, topic }))}
            />
          ) : null}
          {layouts.length > 1 ? (
            <FacetRow
              label={t('profile.journal.layout')}
              all={t('profile.journal.all')}
              items={layouts.map((f) => ({ value: f.value, label: spreadName(f.value) }))}
              value={filter.layout}
              onChange={(layout) => setFilter((f) => ({ ...f, layout }))}
            />
          ) : null}
        </>
      ) : null}

      {accountState === 'error' && readings.length > 0 ? (
        <Notice tone="error" text={`${t('journal.loadError')} ${accountError ? t(`errors.${accountError}`) : ''}`} />
      ) : null}
    </View>
  );

  // Shown instead of the rows when there are none to show.
  const empty =
    accountState === 'error' && readings.length === 0 ? (
      <ErrorState code={accountError} onRetry={refresh} compact />
    ) : accountState === 'loading' && readings.length === 0 ? (
      <SkeletonList count={3} lines={2} />
    ) : readings.length === 0 ? (
      <EmptyState icon="book-outline" title={t('profile.journal.emptyTitle')} text={t('journal.empty')} action={t('profile.journal.startReading')} onAction={() => router.navigate('/draw')} />
    ) : filtered ? (
      <EmptyState
        icon="funnel-outline"
        title={t('profile.journal.noMatchTitle')}
        text={t('profile.journal.noMatch')}
        action={t('profile.journal.clearFilters')}
        onAction={() => setFilter(NO_FILTER)}
      />
    ) : null;

  const insightsRow = <NavRow icon="stats-chart-outline" title={t('profile.journal.insights')} text={t('profile.journal.insightsText')} onPress={() => router.push('/insights')} />;

  // The readings are a virtualized list (hundreds of entries cost what a screenful costs);
  // everything above them scrolls with it. Tablets: insights and recurring cards side by side,
  // the readings in two columns.
  return (
    <ScreenList
      wide
      onRefresh={status === 'signedIn' ? onRefresh : undefined}
      refreshing={refreshing}
      data={shown}
      columns={tablet ? 2 : 1}
      rowGap={space.md}
      keyExtractor={(r) => r.id}
      renderItem={(r, i) => {
        const row = (
          <ReadingRow reading={r} topicLabel={topicLabel(topicKey(r, labels))} onPress={() => router.push({ pathname: '/reading/[id]', params: { id: r.id } })} />
        );
        // Only the first screenful makes an entrance; rows mounted while scrolling just appear.
        return i < 8 ? <Appear index={i}>{row}</Appear> : row;
      }}
      empty={empty}
      top={
        <>
          <TabHeader title={t('journal.title')} lead={t('journal.intro')} />

          {status !== 'signedIn' && (
            <Panel tone="accent">
              <View style={styles.inline}>
                <Icon name="phone-portrait-outline" size={20} />
                <AppText variant="small" style={styles.flex}>
                  {t('journal.signedOutHint')}
                </AppText>
              </View>
              <Button kind="secondary" small label={t('settings.signInPrompt')} onPress={() => router.push('/account')} />
            </Panel>
          )}

          {uploadOffer > 0 && (
            <Panel tone="feature">
              <AppText variant="bodyStrong">{t('journal.uploadTitle')}</AppText>
              <AppText variant="small">{t('journal.uploadText', { count: uploadOffer })}</AppText>
              <Button label={t('journal.uploadButton')} icon="cloud-upload-outline" busy={uploading} onPress={upload} />
              {!uploading && <Button kind="ghost" label={t('journal.uploadKeep')} onPress={dismissUpload} />}
            </Panel>
          )}
          {uploadResult && uploadResult.uploaded > 0 && <Notice tone="success" text={t('journal.uploadDone', { count: uploadResult.uploaded })} />}
          {uploadResult && uploadResult.failed > 0 && <Notice tone="error" text={t('journal.uploadFailed', { count: uploadResult.failed })} />}

          {tablet ? (
            <View style={styles.columns}>
              <View style={styles.side}>{insightsRow}</View>
              <View style={styles.main}>{recurringPanel}</View>
            </View>
          ) : (
            <>
              {insightsRow}
              {recurringPanel}
            </>
          )}
          {listTop}
        </>
      }
    />
  );
}

/** One filter facet: "All" plus a chip per value, scrolling sideways. */
function FacetRow({
  label,
  all,
  items,
  value,
  onChange,
}: {
  label: string;
  all: string;
  items: { value: string; label: string }[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.facet} accessibilityLabel={label}>
      <AppText variant="caption">{label}</AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip small label={all} selected={value === null} onPress={() => onChange(null)} accessibilityLabel={`${label}: ${all}`} />
        {items.map((item) => (
          <Chip
            key={item.value}
            small
            label={item.label}
            selected={value === item.value}
            onPress={() => onChange(value === item.value ? null : item.value)}
            accessibilityLabel={`${label}: ${item.label}`}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  inline: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
  recurring: { gap: space.md, paddingVertical: space.xs, paddingRight: space.sm },
  recurringItem: { width: 76, alignItems: 'center', gap: space.xs + 2 },
  countBadge: {
    position: 'absolute',
    right: -6,
    top: -6,
    minWidth: 26,
    paddingHorizontal: 5,
    height: 22,
    borderRadius: 11,
    backgroundColor: c.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontFamily: fonts.bodySemiBold, fontSize: 11, lineHeight: 14, color: c.accentInk },
  list: { gap: space.md },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: HIT,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.line,
  },
  searchInput: { flex: 1, color: c.ink, fontFamily: fonts.body, fontSize: 16, paddingVertical: space.sm },
  facet: { gap: space.xs },
  chips: { gap: space.sm, paddingRight: space.sm },
  columns: { flexDirection: 'row', gap: space.xl, alignItems: 'flex-start' },
  side: { width: 320, gap: space.lg },
  main: { flex: 1 },
}));
