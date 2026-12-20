import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import type { PromoteTarget } from '@/api/partnerTypes';
import { LANGS, type Lang } from '@/content/types';
import { PartnerScreen } from '@/features/partner/PartnerScreen';
import { CopyField, Snippet } from '@/features/partner/ui';
import { LANGUAGE_NAMES } from '@/i18n/translate';
import { PROMOTE_TARGET_KEYS } from '@/lib/partner';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Icon, type IconName } from '@/ui/Icon';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Segmented } from '@/ui/Segmented';
import { SectionHeader } from '@/ui/SectionHeader';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const TERMS: { icon: IconName; title: 'partner.promote.termsRate' | 'partner.promote.termsWindow' | 'partner.promote.termsPayout'; body: 'partner.promote.termsRateBody' | 'partner.promote.termsWindowBody' | 'partner.promote.termsPayoutBody' }[] = [
  { icon: 'pie-chart-outline', title: 'partner.promote.termsRate', body: 'partner.promote.termsRateBody' },
  { icon: 'trending-up-outline', title: 'partner.promote.termsWindow', body: 'partner.promote.termsWindowBody' },
  { icon: 'calendar-outline', title: 'partner.promote.termsPayout', body: 'partner.promote.termsPayoutBody' },
];

/**
 * Link & code (website partner promote): code and personal link, the share kit (social posts and
 * HTML embeds, in the app language, copy or share), the link builder and the programme terms.
 * The builder offers only pages that sell nothing (no pricing or premium page from inside the app).
 */
export default function PartnerPromote() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const [tab, setTab] = useState<'social' | 'website'>('social');
  const [target, setTarget] = useState<PromoteTarget>('home');
  const [linkLang, setLinkLang] = useState<Lang>(lang);

  return (
    <PartnerScreen title={t('partner.promote.title')} lead={t('partner.promote.subtitle')}>
      {(data) => {
        if (!data.promote || !data.code || !data.link) return null;
        const promote = data.promote;
        const built = promote.links.find((l) => l.target === target && l.lang === linkLang)?.url ?? data.link;
        const targets = [...new Set(promote.links.map((l) => l.target))];
        return (
          <>
            <CopyField emphasis icon="pricetag-outline" label={t('partner.promote.yourCode')} value={data.code} hint={t('partner.promote.codeHint')} />
            <CopyField icon="link-outline" label={t('partner.promote.yourLink')} value={data.link} hint={t('partner.promote.linkHint')} shareText={promote.posts.short} />
            <Notice text={promote.discountNote} />

            <Panel>
              <SectionHeader title={t('partner.share.title')} text={t('partner.share.subtitle')} />
              <Segmented
                label={t('partner.share.title')}
                value={tab}
                onChange={setTab}
                options={[
                  { value: 'social', label: t('partner.share.tabSocial') },
                  { value: 'website', label: t('partner.share.tabWebsite') },
                ]}
              />
              {tab === 'social' ? (
                <View style={styles.snippets}>
                  <Snippet title={t('partner.share.postShortTitle')} description={t('partner.share.postShortDescription')} value={promote.posts.short} />
                  <Snippet title={t('partner.share.postLongTitle')} description={t('partner.share.postLongDescription')} value={promote.posts.long} />
                  <Snippet title={t('partner.share.postBioTitle')} description={t('partner.share.postBioDescription')} value={promote.posts.bio} />
                </View>
              ) : (
                <View style={styles.snippets}>
                  <AppText variant="small" muted>
                    {t('partner.share.seoNote')}
                  </AppText>
                  <Snippet code title={t('partner.share.linkTitle')} description={t('partner.share.linkDescription')} value={promote.embeds.textLink} />
                  <Snippet code title={t('partner.share.buttonTitle')} description={t('partner.share.buttonDescription')} value={promote.embeds.button} />
                  <Snippet code title={t('partner.share.bannerTitle')} description={t('partner.share.bannerDescription')} value={promote.embeds.banner} />
                  <AppText variant="caption">{t('partner.app.embedHint')}</AppText>
                </View>
              )}
            </Panel>

            <Panel>
              <SectionHeader title={t('partner.promote.builderTitle')} text={t('partner.promote.builderDescription')} />
              <AppText variant="smallStrong">{t('partner.promote.builderTarget')}</AppText>
              <View style={styles.wrap}>
                {targets.map((key) => (
                  <Chip key={key} small label={t(PROMOTE_TARGET_KEYS[key])} selected={target === key} onPress={() => setTarget(key)} />
                ))}
              </View>
              <AppText variant="smallStrong">{t('partner.promote.builderLanguage')}</AppText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                {LANGS.map((l) => (
                  <Chip key={l} small label={LANGUAGE_NAMES[l]} selected={linkLang === l} onPress={() => setLinkLang(l)} />
                ))}
              </ScrollView>
            </Panel>
            <CopyField icon="link-outline" label={t('partner.promote.builderResult')} value={built} />

            <SectionHeader title={t('partner.promote.termsTitle')} />
            {TERMS.map((term) => (
              <Panel key={term.title} dense>
                <View style={styles.term}>
                  <Icon name={term.icon} size={20} />
                  <View style={styles.termText}>
                    <AppText variant="bodyStrong">{t(term.title)}</AppText>
                    <AppText variant="small" muted>
                      {t(term.body)}
                    </AppText>
                  </View>
                </View>
              </Panel>
            ))}
            <Button kind="ghost" icon="document-text-outline" label={t('partner.promote.readTerms')} onPress={() => router.push('/legal/affiliate-terms' as Href)} />
          </>
        );
      }}
    </PartnerScreen>
  );
}

const useStyles = makeStyles(() => ({
  snippets: { gap: space.xl },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  row: { gap: space.sm },
  term: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  termText: { flex: 1, gap: 2 },
}));
