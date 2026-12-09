import { readFileSync } from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import { describe, expect, it } from 'vitest';
import { PDF_FONT_FACES, registerPdfFont, type PdfFontFiles, type PdfFontStyle } from './pdfFont';

const TURKISH = 'Şükran, İstanbul’da ılık bir ağustos günü: ş ğ ı İ Ş Ğ ç ö ü Ç Ö Ü';
const OTHERS = 'Größe – „Œuvre“ … àéèêëîïôùûç ñ ¿¡ €';

function fontFiles(): PdfFontFiles {
  const dir = path.join(process.cwd(), 'public', 'fonts');
  const styles = Object.keys(PDF_FONT_FACES) as PdfFontStyle[];
  return Object.fromEntries(
    styles.map((s) => [s, readFileSync(path.join(dir, PDF_FONT_FACES[s])).toString('binary')]),
  ) as PdfFontFiles;
}

describe('PDF Unicode font', () => {
  it('maps the generators\' helvetica family to Noto Sans with glyphs for Turkish', () => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    registerPdfFont(pdf, fontFiles());

    for (const style of ['normal', 'bold', 'italic'] as const) {
      pdf.setFont('helvetica', style);
      const font = pdf.getFont() as unknown as {
        postScriptName: string;
        metadata: { characterToGlyph: (code: number) => number };
      };
      expect(font.postScriptName).toBe(PDF_FONT_FACES[style]);
      for (const ch of TURKISH + OTHERS) {
        if (ch === ' ') continue;
        expect(font.metadata.characterToGlyph(ch.charCodeAt(0)), `${style} ${ch}`).toBeGreaterThan(0);
      }
    }
  });

  it('writes Turkish text that extracts back as Unicode (ToUnicode CMap)', () => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    registerPdfFont(pdf, fontFiles());
    pdf.setFont('helvetica', 'bold');
    pdf.text(TURKISH, 15, 20);
    pdf.setFont('helvetica', 'normal');
    pdf.text(TURKISH, 15, 30);
    const out = pdf.output();

    expect(out).toContain('/FontFile2');
    for (const code of ['015F', '011F', '0131', '0130', '015E', '011E']) {
      expect(out, `U+${code}`).toMatch(new RegExp(`<[0-9a-f]{4}><${code.toLowerCase()}>`, 'i'));
    }
  });
});
