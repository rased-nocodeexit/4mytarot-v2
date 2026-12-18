import { useState } from 'react';
import { View } from 'react-native';

import { api, isApiError, type ApiErrorCode } from '@/api';
import type { ReadingInterpretationBody } from '@/api/readingTypes';
import type { PersonalInterpretationDto } from '@/api/types';
import { AiConsentNotice } from '@/features/AiConsentNotice';
import { interpretationGate } from '@/lib/aiConsent';
import { haptics } from '@/lib/haptics';
import { useAiConsent } from '@/state/aiConsent';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Skeleton } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

export type PersonalState =
  | { state: 'idle' }
  | { state: 'consent' }
  | { state: 'declined' }
  | { state: 'loading' }
  | { state: 'ok'; id: string; interpretation: PersonalInterpretationDto }
  | { state: 'fallback' }
  | { state: 'safety' }
  | { state: 'error'; code: ApiErrorCode };

/**
 * The personal AI interpretation of a reading (POST /api/app/v1/reading/interpretation; works
 * signed out as well). Nothing is sent before the consent notice was agreed to.
 */
export function usePersonal(body: () => ReadingInterpretationBody) {
  const { status } = useAuth();
  const { consent, setConsent } = useAiConsent();
  const [personal, setPersonal] = useState<PersonalState>({ state: 'idle' });
  const [agreedHere, setAgreedHere] = useState(false);

  const request = async () => {
    setPersonal({ state: 'loading' });
    try {
      const res = await api.readingInterpretation(body());
      if (res.status === 'ok') {
        haptics.success();
        setPersonal({ state: 'ok', id: res.id, interpretation: res.interpretation });
      } else if (res.status === 'safety') setPersonal({ state: 'safety' });
      else setPersonal({ state: 'fallback' });
    } catch (e) {
      setPersonal({ state: 'error', code: isApiError(e) ? e.code : 'unknown' });
    }
  };

  const ask = () => {
    if (interpretationGate(status === 'signedIn', consent, agreedHere) === 'request') void request();
    else setPersonal({ state: 'consent' });
  };

  const agree = async () => {
    setAgreedHere(true);
    if (status === 'signedIn') await setConsent(true);
    void request();
  };

  const decline = async () => {
    setPersonal({ state: 'declined' });
    if (status === 'signedIn') await setConsent(false);
  };

  return { personal, ask, agree, decline, request, reset: () => setPersonal({ state: 'idle' }) };
}

export function PersonalPanel({ ctl }: { ctl: ReturnType<typeof usePersonal> }) {
  const t = useT();
  const styles = useStyles();
  const { personal } = ctl;
  return (
    <Panel tone="feature">
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon name="sparkles" size={18} />
        </View>
        <AppText variant="heading" style={styles.flex}>
          {t('draw.personalTitle')}
        </AppText>
      </View>
      {personal.state === 'idle' && (
        <>
          <AppText variant="small" muted>
            {t('draw.personalText')}
          </AppText>
          <Button icon="sparkles-outline" label={t('draw.personalButton')} onPress={ctl.ask} />
        </>
      )}
      {personal.state === 'consent' && <AiConsentNotice onAgree={() => void ctl.agree()} onDecline={() => void ctl.decline()} />}
      {personal.state === 'declined' && (
        <>
          <AppText variant="small">{t('consent.declined')}</AppText>
          <Button kind="secondary" label={t('draw.personalButton')} onPress={ctl.ask} />
        </>
      )}
      {personal.state === 'loading' && (
        <View style={styles.loading} accessibilityRole="progressbar" accessibilityLabel={t('draw.personalLoading')}>
          <AppText variant="small" muted>
            {t('draw.personalLoading')}
          </AppText>
          <Skeleton height={12} />
          <Skeleton width="92%" height={12} />
          <Skeleton width="78%" height={12} />
        </View>
      )}
      {personal.state === 'ok' && (
        <>
          <AppText variant="eyebrow">{t('draw.synthesis')}</AppText>
          <AppText>{personal.interpretation.synthesis}</AppText>
          <AppText variant="eyebrow">{t('draw.closing')}</AppText>
          <AppText italic>{personal.interpretation.closing}</AppText>
        </>
      )}
      {personal.state === 'fallback' && <Notice text={t('draw.personalFallback')} />}
      {personal.state === 'safety' && <Notice tone="error" text={t('draw.personalSafety')} />}
      {personal.state === 'error' && (
        <>
          <Notice tone="error" text={t(`errors.${personal.code}`)} />
          <Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={() => void ctl.request()} />
        </>
      )}
    </Panel>
  );
}

/** The personal text of one position, shown inside its card section. */
export function PersonalCardText({ entry }: { entry: { text: string; reflection: string } | null }) {
  const t = useT();
  const styles = useStyles();
  if (!entry) return null;
  return (
    <View style={styles.cardText}>
      <AppText variant="eyebrow">{t('readingFlow.forYou')}</AppText>
      <AppText>{entry.text}</AppText>
      <AppText variant="small" muted italic>
        {t('draw.reflectionQuestion')}: {entry.reflection}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  icon: { width: 34, height: 34, borderRadius: 10, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  loading: { gap: space.sm },
  cardText: { gap: space.xs, padding: space.md, borderRadius: 12, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong },
}));
