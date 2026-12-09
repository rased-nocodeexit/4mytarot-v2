/**
 * Server-side commission credit-note PDF (port of v1 common/creditNotePdf.ts, jsPDF,
 * text/vector only). Contents per spec: partner details, settlement period, line items,
 * commission amounts, total, credit-note number and the mandatory tax notice.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { jsPDF } from 'jspdf'
import { PDF_FONT_FACES, registerPdfFont, type PdfFontFiles, type PdfFontStyle } from '@core/utils/pdfFont'

export interface CreditNotePartner {
  firstName: string
  lastName: string
  company?: string | null
  address?: string | null
  country?: string | null
  email: string
  iban?: string | null
  paypalEmail?: string | null
  discountCode?: string | null
}

export interface CreditNoteItem {
  type: string
  paymentDate: Date
  /** EUR cents */
  gross: number
  /** EUR cents */
  commission: number
}

export interface CreditNoteStatement {
  period: string
  creditNoteNumber: string
  /** EUR cents */
  total: number
  conversionCount: number
  /** Issue date printed on the note (defaults to today). */
  issuedAt?: Date
}

const GOLD: [number, number, number] = [212, 175, 55]
const DARK: [number, number, number] = [38, 34, 55]
const MUTED: [number, number, number] = [120, 120, 130]

export function eurDe(cents: number): string {
  const n = cents / 100
  const s = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(n))
  return `${n < 0 ? '-' : ''}${s} €`
}

export const TYPE_LABEL: Record<string, string> = {
  trial: 'Testabo / Trial',
  monthly: 'Monatsabo / Monthly',
  annual: 'Jahresabo / Annual',
  upgrade: 'Upgrade → Jahr / Annual',
  refund_adjustment: 'Rückerstattung / Refund',
}

export const TAX_NOTICE_DE =
  'Der Empfänger ist allein verantwortlich für die Versteuerung der erhaltenen Provisionen ' +
  'gemäß den gesetzlichen Bestimmungen seines Wohn- oder Geschäftssitzes.'
export const TAX_NOTICE_EN =
  'The recipient is solely responsible for the taxation of the commissions received in ' +
  'accordance with the legal provisions of their place of residence or business.'

let serverFontFiles: PdfFontFiles | null | undefined

/**
 * Noto Sans from public/fonts (shipped next to server.js in the image), so partner names and
 * addresses with ş ğ ı İ, → etc. print correctly. Falls back to the built-in Helvetica if missing.
 */
function loadServerFontFiles(): PdfFontFiles | null {
  if (serverFontFiles !== undefined) return serverFontFiles
  try {
    const dir = path.join(process.cwd(), 'public', 'fonts')
    const styles = Object.keys(PDF_FONT_FACES) as PdfFontStyle[]
    serverFontFiles = Object.fromEntries(
      styles.map((style) => [style, readFileSync(path.join(dir, PDF_FONT_FACES[style])).toString('binary')]),
    ) as PdfFontFiles
  } catch {
    serverFontFiles = null
  }
  return serverFontFiles
}

export function buildCreditNotePdf(partner: CreditNotePartner, statement: CreditNoteStatement, items: CreditNoteItem[]): Buffer {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const fontFiles = loadServerFontFiles()
  if (fontFiles) registerPdfFont(doc, fontFiles)
  const W = 210
  const margin = 18
  let y = 20
  const issued = statement.issuedAt ?? new Date()

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(...GOLD)
  doc.text('4mytarot.com', margin, y)
  doc.setFontSize(13)
  doc.setTextColor(...DARK)
  doc.text('Provisions-Gutschrift / Commission Credit Note', margin, y + 8)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(...MUTED)
  doc.text(`Gutschrift-Nr.: ${statement.creditNoteNumber}`, W - margin, y, { align: 'right' })
  doc.text(`Datum: ${issued.toLocaleDateString('de-DE', { timeZone: 'Europe/Zurich' })}`, W - margin, y + 5, { align: 'right' })
  doc.text(`Zeitraum / Period: ${statement.period}`, W - margin, y + 10, { align: 'right' })

  y += 20
  doc.setDrawColor(...GOLD)
  doc.setLineWidth(0.5)
  doc.line(margin, y, W - margin, y)
  y += 10

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(...DARK)
  doc.text('Partner', margin, y)
  y += 5
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(60, 60, 70)
  const lines = [
    `${partner.firstName} ${partner.lastName}`,
    partner.company || '',
    partner.address || '',
    partner.country || '',
    partner.email,
    partner.discountCode ? `Code: ${partner.discountCode}` : '',
    partner.iban ? `IBAN: ${partner.iban}` : partner.paypalEmail ? `PayPal: ${partner.paypalEmail}` : '',
  ].filter(Boolean)
  for (const line of lines) {
    doc.text(line, margin, y)
    y += 5
  }
  y += 6

  const cols = { date: margin, type: margin + 34, gross: W - margin - 40, comm: W - margin }
  doc.setFillColor(...DARK)
  doc.rect(margin, y - 5, W - margin * 2, 8, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(255, 255, 255)
  doc.text('Datum', cols.date + 2, y)
  doc.text('Typ / Type', cols.type, y)
  doc.text('Brutto', cols.gross, y, { align: 'right' })
  doc.text('Provision', cols.comm, y, { align: 'right' })
  y += 8

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(50, 50, 60)
  for (const item of items) {
    if (y > 250) {
      doc.addPage()
      y = 25
    }
    doc.text(item.paymentDate.toLocaleDateString('de-DE', { timeZone: 'Europe/Zurich' }), cols.date + 2, y)
    doc.text(TYPE_LABEL[item.type] || item.type, cols.type, y)
    doc.text(eurDe(item.gross), cols.gross, y, { align: 'right' })
    doc.text(eurDe(item.commission), cols.comm, y, { align: 'right' })
    y += 6
    doc.setDrawColor(230, 230, 235)
    doc.setLineWidth(0.1)
    doc.line(margin, y - 2, W - margin, y - 2)
  }

  y += 4
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...DARK)
  doc.text('Gesamt / Total', cols.gross - 20, y, { align: 'right' })
  doc.setTextColor(...GOLD)
  doc.text(eurDe(statement.total), cols.comm, y, { align: 'right' })
  y += 14

  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8)
  doc.setTextColor(...MUTED)
  for (const l of doc.splitTextToSize(TAX_NOTICE_DE, W - margin * 2) as string[]) {
    doc.text(l, margin, y)
    y += 4
  }
  y += 2
  for (const l of doc.splitTextToSize(TAX_NOTICE_EN, W - margin * 2) as string[]) {
    doc.text(l, margin, y)
    y += 4
  }

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...MUTED)
  doc.text('4mytarot.com · Provisions-Gutschrift', W / 2, 288, { align: 'center' })

  return Buffer.from(doc.output('arraybuffer') as ArrayBuffer)
}
