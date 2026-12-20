import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Share, View } from 'react-native';

import type { PartnerCommission, PartnerGate, PartnerReferral, PartnerStatement } from '@/api/partnerTypes';
import type { Lang } from '@/content/types';
import { haptics } from '@/lib/haptics';
import { chartHeights, commissionStatusKey, commissionTone, commissionTypeKey, formatDate, formatEur, formatMonth, statementStatusKey } from '@/lib/partner';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { Icon, type IconName } from '@/ui/Icon';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, radius, space } from '@/ui/theme';

import { copyText } from './clipboard';

/** Opens the system share sheet with a text (code, link, post, HTML). */
export async function shareString(text: string, title: string): Promise<void> {
  haptics.select();
  await Share.share({ message: text, title }, { dialogTitle: title, subject: title }).catch(() => undefined);
}

/** "Copy" that turns into "Copied!" for two seconds. */
function useCopy() {
  const { t } = useSettings();
  const dialog = useDialog();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const copy = async (text: string) => {
    if (!(await copyText(text, t('partner.promote.copied')))) return;
    dialog.toast(t('partner.promote.copied'));
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return { copied, copy, label: copied ? t('partner.promote.copied') : t('partner.promote.copy') };
}

/** A value to hand on (code, link): shown large, with Copy and Share (website CopyField). */
export function CopyField({ label, value, hint, emphasis, icon, shareText }: { label: string; value: string; hint?: string; emphasis?: boolean; icon?: IconName; shareText?: string }) {
  const { t } = useSettings();
  const styles = useStyles();
  const { copied, copy, label: copyLabel } = useCopy();
  return (
    <Panel tone={emphasis ? 'feature' : 'raised'}>
      <View style={styles.fieldHead}>
        {icon ? <Icon name={icon} size={18} /> : null}
        <AppText variant="eyebrow">{label}</AppText>
      </View>
      <AppText selectable style={emphasis ? styles.code : styles.link} accessibilityLabel={`${label}: ${value}`}>
        {value}
      </AppText>
      {hint ? (
        <AppText variant="small" muted>
          {hint}
        </AppText>
      ) : null}
      <View style={styles.actions}>
        <Button
          small
          kind={copied ? 'secondary' : 'primary'}
          icon={copied ? 'checkmark' : 'copy-outline'}
          label={copyLabel}
          accessibilityLabel={`${t('partner.promote.copy')}: ${label}`}
          onPress={() => void copy(value)}
          style={styles.flex}
        />
        <Button small kind="secondary" icon="share-outline" label={t('partner.app.share')} accessibilityLabel={`${t('partner.app.share')}: ${label}`} onPress={() => void shareString(shareText ?? value, label)} style={styles.flex} />
      </View>
    </Panel>
  );
}

/** A ready-made text (post, HTML embed) with Copy and Share. */
export function Snippet({ title, description, value, code }: { title: string; description?: string; value: string; code?: boolean }) {
  const { t } = useSettings();
  const styles = useStyles();
  const { copied, copy, label } = useCopy();
  return (
    <View style={styles.snippet}>
      <AppText variant="bodyStrong">{title}</AppText>
      {description ? (
        <AppText variant="small" muted>
          {description}
        </AppText>
      ) : null}
      <View style={styles.snippetBox}>
        <AppText selectable variant="small" style={code ? styles.mono : undefined}>
          {value}
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button small kind="secondary" icon={copied ? 'checkmark' : 'copy-outline'} label={label} accessibilityLabel={`${t('partner.promote.copy')}: ${title}`} onPress={() => void copy(value)} style={styles.flex} />
        <Button small kind="ghost" icon="share-outline" label={t('partner.app.share')} accessibilityLabel={`${t('partner.app.share')}: ${title}`} onPress={() => void shareString(value, title)} style={styles.flex} />
      </View>
    </View>
  );
}

/** A number with its label (website StatCard). */
export function StatTile({ label, value, hint, icon, tone = 'plain' }: { label: string; value: string; hint?: string; icon: IconName; tone?: 'plain' | 'gold' | 'success' }) {
  const styles = useStyles();
  return (
    <View style={[styles.stat, tone === 'gold' && styles.statGold, tone === 'success' && styles.statSuccess]} accessible accessibilityLabel={`${label}: ${value}${hint ? `. ${hint}` : ''}`}>
      <View style={styles.statHead}>
        <Icon name={icon} size={16} />
        <AppText variant="small" muted numberOfLines={2} style={styles.flex}>
          {label}
        </AppText>
      </View>
      <AppText variant="number" style={styles.statValue} adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </AppText>
      {hint ? <AppText variant="caption">{hint}</AppText> : null}
    </View>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <View style={styles.grid}>{children}</View>;
}

/** Commission per month as columns (single series, the accent hue); read out as one line per month. */
export function MonthlyChart({ monthly, lang, label }: { monthly: { month: string; value: number }[]; lang: Lang; label: string }) {
  const styles = useStyles();
  const heights = chartHeights(monthly.map((m) => m.value));
  return (
    <View style={styles.chart}>
      {monthly.map((m, i) => (
        <View key={m.month} style={styles.column} accessible accessibilityLabel={`${formatMonth(m.month, lang, true)}: ${label} ${formatEur(m.value, lang)}`}>
          <View style={styles.columnTrack}>{heights[i] > 0 ? <View style={[styles.columnFill, { height: `${heights[i] * 100}%` }]} /> : null}</View>
          <AppText style={styles.columnLabel} maxFontSizeMultiplier={1.2} numberOfLines={1}>
            {formatMonth(m.month, lang)}
          </AppText>
        </View>
      ))}
    </View>
  );
}

/** The website's PartnerGate: why the numbers are not shown yet. */
export function GatePanel({ gate }: { gate: PartnerGate }) {
  const { t } = useSettings();
  const styles = useStyles();
  const icon: IconName = gate === 'rejected' ? 'close-circle-outline' : gate === 'noCode' ? 'pricetag-outline' : 'hourglass-outline';
  return (
    <Panel tone="feature" style={styles.gate}>
      <View style={styles.disc}>
        <Icon name={icon} size={28} />
      </View>
      <AppText variant="heading" center>
        {t(`partner.gate.${gate}Title`)}
      </AppText>
      <AppText muted center>
        {t(`partner.gate.${gate}Body`)}
      </AppText>
    </Panel>
  );
}

export function PausedNotice({ paused }: { paused: boolean }) {
  const { t } = useSettings();
  return paused ? <Notice title={t('partner.gate.pausedTitle')} text={t('partner.gate.pausedBody')} /> : null;
}

/** One line of a list inside a panel: left texts, right amount and badge. */
function Line({ title, meta, amount, badge, children }: { title: string; meta?: string; amount?: string; badge?: ReactNode; children?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.line}>
      <View style={styles.lineRow}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {title}
          </AppText>
          {meta ? (
            <AppText variant="small" muted numberOfLines={2}>
              {meta}
            </AppText>
          ) : null}
        </View>
        {amount ? <AppText style={styles.amount}>{amount}</AppText> : null}
      </View>
      {badge ? <View style={styles.badges}>{badge}</View> : null}
      {children}
    </View>
  );
}

export function CommissionLine({ c, lang, full }: { c: PartnerCommission; lang: Lang; full?: boolean }) {
  const { t } = useSettings();
  const typeKey = commissionTypeKey(c.type);
  const statusKey = commissionStatusKey(c.status);
  const meta = [formatDate(c.paymentDate, lang), c.customer, full && c.gross ? `${t('partner.commissions.colGross')} ${formatEur(c.gross, lang)}` : null].filter(Boolean).join(' · ');
  return (
    <Line
      title={typeKey ? t(typeKey) : c.type}
      meta={meta}
      amount={formatEur(c.commission, lang)}
      badge={
        <>
          <Badge label={statusKey ? t(statusKey) : c.status} tone={commissionTone(c.status)} />
          {full && c.status === 'pending' ? <Badge label={t('partner.app.releasedOn', { date: formatDate(c.releaseDate, lang) })} tone="neutral" icon="time-outline" /> : null}
        </>
      }
    />
  );
}

export function ReferralLine({ r, lang }: { r: PartnerReferral; lang: Lang }) {
  const { t } = useSettings();
  return (
    <Line
      title={r.customer}
      meta={[formatDate(r.createdAt, lang), r.discountCode].filter(Boolean).join(' · ')}
      badge={<Badge label={r.converted ? t('partner.referrals.converted') : t('partner.referrals.pending')} tone={r.converted ? 'success' : 'neutral'} icon={r.converted ? 'checkmark-circle-outline' : undefined} />}
    />
  );
}

export function StatementLine({ s, lang, busy, onOpen, onShare }: { s: PartnerStatement; lang: Lang; busy: 'open' | 'share' | null; onOpen: () => void; onShare: () => void }) {
  const { t } = useSettings();
  const styles = useStyles();
  return (
    <Line
      title={formatMonth(s.period, lang, true)}
      meta={`${t('partner.statements.colNumber')} ${s.creditNoteNumber} · ${
        s.payoutDate
          ? t('partner.app.statementLine', { count: s.conversionCount, date: formatDate(s.payoutDate, lang) })
          : `${t('partner.statements.colConversions')}: ${s.conversionCount}`
      }`}
      amount={formatEur(s.total, lang)}
      badge={<Badge label={t(statementStatusKey(s.status))} tone={s.status === 'paid' ? 'success' : 'neutral'} />}
    >
      {s.pdfPath ? (
        <View style={styles.actions}>
          <Button small kind="secondary" icon="document-text-outline" label={t('partner.app.pdfOpen')} accessibilityLabel={`${t('partner.app.pdfOpen')} ${s.creditNoteNumber}`} busy={busy === 'open'} onPress={onOpen} style={styles.flex} />
          {Platform.OS !== 'web' ? (
            <Button small kind="ghost" icon="share-outline" label={t('partner.app.share')} accessibilityLabel={`${t('partner.app.share')} ${s.creditNoteNumber}`} busy={busy === 'share'} onPress={onShare} style={styles.flex} />
          ) : null}
        </View>
      ) : (
        <AppText variant="caption">{t('partner.app.pdfPending')}</AppText>
      )}
    </Line>
  );
}

/** Lines separated by hairlines inside one panel. */
export function LineList({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const items = (Array.isArray(children) ? children.flat() : [children]).filter(Boolean);
  return (
    <View>
      {items.map((child, i) => (
        <View key={i} style={i > 0 ? styles.divided : undefined}>
          {child}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1, flexBasis: 120 },
  fieldHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  code: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: 1.5, color: c.accent },
  link: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: c.ink },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  snippet: { gap: space.sm },
  snippetBox: { borderRadius: radius.control, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceSunken, padding: space.md },
  mono: { fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }), fontSize: 12, lineHeight: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  stat: {
    flexGrow: 1,
    flexBasis: 150,
    gap: space.xs,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    padding: space.lg,
  },
  statGold: { backgroundColor: c.accentSoft, borderColor: c.lineStrong },
  statSuccess: { backgroundColor: c.successSoft, borderColor: c.successLine },
  statHead: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  statValue: { fontSize: 28, lineHeight: 34 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 168, paddingTop: space.sm },
  column: { flex: 1, height: '100%', gap: 4 },
  columnTrack: { flex: 1, justifyContent: 'flex-end', borderRadius: radius.xs, backgroundColor: c.surfaceSunken, overflow: 'hidden' },
  columnFill: { backgroundColor: c.accent, borderTopLeftRadius: radius.xs, borderTopRightRadius: radius.xs },
  columnLabel: { fontSize: 10, lineHeight: 13, textAlign: 'center', color: c.inkMuted, fontFamily: fonts.bodyMedium },
  gate: { alignItems: 'center', paddingVertical: space.xxl, gap: space.md },
  disc: { width: 64, height: 64, borderRadius: 32, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  line: { gap: space.sm, paddingVertical: space.md },
  lineRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  amount: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, fontVariant: ['tabular-nums'] },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs + 2 },
  divided: { borderTopWidth: 1, borderTopColor: c.line },
}));
