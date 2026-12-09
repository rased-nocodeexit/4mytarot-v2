import { describe, expect, it } from 'vitest';
import { fileSlug, pdfFileName } from './pdfUtils';

describe('PDF file names', () => {
  it('names the file in the site language', () => {
    expect(pdfFileName('de', 'annualReading', '2027')).toBe('jahreslegung-2027.pdf');
    expect(pdfFileName('en', 'annualReading', '2027')).toBe('annual-reading-2027.pdf');
    expect(pdfFileName('fr', 'annualReading', '2027')).toBe('tirage-annuel-2027.pdf');
    expect(pdfFileName('tr', 'weeklyImpulse', '2026-12-07')).toBe('haftalik-ilham-2026-12-07.pdf');
    expect(pdfFileName('xx', 'tarotReading', '2026-12-09')).toBe('tarot-legung-2026-12-09.pdf');
  });

  it('keeps user-supplied parts ASCII-safe', () => {
    expect(fileSlug('Çağrı & Zoë')).toBe('cagri-zoe');
    expect(fileSlug('İstanbul Şükrü')).toBe('istanbul-sukru');
    expect(fileSlug('Jürgen Groß', 'de')).toBe('juergen-gross');
    expect(pdfFileName('tr', 'compatibility', 'Ayşe', 'Oğuz', '2026-12-09')).toBe('uyum-ayse-oguz-2026-12-09.pdf');
    expect(pdfFileName('fr', 'lifeAreaHoroscope', 'Amour & relations', 'Bélier', '2026-12-09')).toBe(
      'horoscope-amour-relations-belier-2026-12-09.pdf',
    );
  });
});
