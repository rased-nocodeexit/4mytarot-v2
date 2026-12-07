'use client'

import { Copy, Download, Filter, Link2 } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { LOCALES, type Locale } from '@/routes/locales'
import { Button, Checkbox, Select } from '../ui/controls'
import { StatGrid } from '../ui/recipes'
import { EmptyState, Panel, PanelBody, PanelHeader, PageHeader, StatCard } from '../ui/server'
import { PanelTitle } from './blocks'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { generateUrlExport } from './url-export-actions'

/** Port of v1 AdminUrlExport: URL list with lastmod, language filter, copy, .txt download. */
export function UrlExportManager() {
  const { t } = useI18n()
  const [lang, setLang] = useState<Locale | 'all'>('all')
  const [includeNoindex, setIncludeNoindex] = useState(false)
  const [output, setOutput] = useState('')
  const [scope, setScope] = useState<Locale | 'all'>('all')
  const gen = useAdminAction(generateUrlExport, { refresh: false })

  async function generate() {
    const r = await gen.run({ lang, includeNoindex })
    if (r.ok) {
      setOutput(r.data.text)
      setScope(lang)
      toast.success(t('admin.urlExport.generatedTitle'), t('admin.urlExport.generatedDescription').replace('{count}', String(r.data.count)))
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(output)
      toast.success(t('admin.urlExport.copiedToast'))
    } catch {
      toast.error(t('admin.urlExport.copyFailed'))
    }
  }

  function download() {
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `4mytarot-urls-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(t('admin.urlExport.downloadStarted'))
  }

  const urlCount = output ? output.split('\n').filter((l) => l.startsWith('http')).length : 0

  return (
    <>
      <PageHeader
        title={t('admin.nav.urlExport')}
        description={t('admin.urlExport.description')}
        actions={
          <>
            <Button variant="primary" onClick={generate} loading={gen.pending}>
              {!gen.pending ? <Download aria-hidden /> : null}
              {t('admin.urlExport.exportButton')}
            </Button>
            {output ? (
              <>
                <Button variant="outline" onClick={copy}>
                  <Copy aria-hidden />
                  {t('admin.urlExport.copyToClipboard')}
                </Button>
                <Button variant="outline" onClick={download}>
                  <Download aria-hidden />
                  {t('admin.urlExport.downloadTxt')}
                </Button>
              </>
            ) : null}
          </>
        }
      />
      <div className="flex flex-col gap-6">
        <Panel>
          <PanelBody className="flex flex-wrap items-center gap-x-6 gap-y-3 py-3.5">
            <label className="flex w-full items-center gap-3 sm:w-auto">
              <span className="flex shrink-0 items-center gap-1.5 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">
                <Filter className="size-3.5" aria-hidden />
                {t('admin.common.language')}
              </span>
              <Select className="w-full sm:w-44" value={lang} onChange={(e) => setLang(e.target.value as Locale | 'all')}>
                <option value="all">{t('admin.urlExport.allLanguages')}</option>
                {LOCALES.map((l) => (
                  <option key={l} value={l}>
                    {l.toUpperCase()}
                  </option>
                ))}
              </Select>
            </label>
            <Checkbox
              checked={includeNoindex}
              onChange={(e) => setIncludeNoindex(e.target.checked)}
              label={t('adminv2.urlExport.includeNoindex')}
            />
          </PanelBody>
        </Panel>
        {output ? (
          <>
            <StatGrid className="sm:grid-cols-2">
              <StatCard label={t('admin.urlExport.exportedUrls')} value={urlCount.toLocaleString('de-DE')} icon={<Link2 />} hint={t('admin.urlExport.exportedUrlsHint')} />
              <StatCard
                label={t('admin.urlExport.languageScope')}
                value={scope === 'all' ? LOCALES.length : 1}
                icon={<Download />}
                hint={scope === 'all' ? t('admin.urlExport.allLanguages') : t('admin.urlExport.onlyLanguage').replace('{lang}', scope.toUpperCase())}
              />
            </StatGrid>
            <Panel>
              <PanelHeader
                title={<PanelTitle icon={<Link2 />}>{t('admin.urlExport.urlListTitle')}</PanelTitle>}
                description={t('admin.urlExport.urlListDescription')}
                actions={
                  <Button variant="outline" size="sm" onClick={copy}>
                    <Copy aria-hidden />
                    {t('admin.urlExport.copyToClipboard')}
                  </Button>
                }
              />
              <PanelBody>
                <pre
                  tabIndex={0}
                  aria-label={t('admin.urlExport.urlListTitle')}
                  className="max-h-[600px] overflow-auto rounded-2xl bg-surface-sunken/70 p-4 font-mono text-xs leading-relaxed text-ink ring-1 ring-line ring-inset"
                >
                  {output}
                </pre>
              </PanelBody>
            </Panel>
          </>
        ) : (
          <Panel>
            <EmptyState icon={<Link2 />} title={t('admin.urlExport.emptyTitle')} description={t('admin.urlExport.emptyDescription')} />
          </Panel>
        )}
      </div>
    </>
  )
}
