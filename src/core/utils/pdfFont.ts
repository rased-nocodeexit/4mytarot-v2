/**
 * Unicode font for the jsPDF documents.
 *
 * jsPDF's built-in Helvetica only covers WinAnsi, so Turkish ş ğ ı İ Ş Ğ (and anything else
 * outside Latin-1) came out as garbage. Noto Sans (SIL OFL 1.1, see public/fonts/NotoSans-OFL.txt)
 * covers Latin Extended-A and is embedded instead — jsPDF writes only the glyphs a document uses.
 *
 * The faces are registered under the family name 'helvetica', so every generator keeps its
 * `setFont('helvetica', 'normal' | 'bold' | 'italic')` calls unchanged. If the files cannot be
 * loaded, nothing is registered and the documents fall back to the built-in Helvetica.
 *
 * The TTFs (~430 KB each) are static files fetched only when a PDF is generated, so they never
 * land in a JS bundle; the browser caches them after the first download.
 */
import type jsPDF from 'jspdf';

/** jsPDF font style → file in public/fonts. */
export const PDF_FONT_FACES = {
    normal: 'NotoSans-Regular.ttf',
    bold: 'NotoSans-Bold.ttf',
    italic: 'NotoSans-Italic.ttf',
} as const;

export type PdfFontStyle = keyof typeof PDF_FONT_FACES;

/** TTF contents per style, as binary strings (what jsPDF's virtual file system takes). */
export type PdfFontFiles = Record<PdfFontStyle, string>;

/** The family name the generators already use. */
const FAMILY = 'helvetica';

export function bytesToBinaryString(bytes: Uint8Array): string {
    let out = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        out += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return out;
}

/** Register the Noto Sans faces on one document and select the regular face. */
export function registerPdfFont(pdf: jsPDF, files: PdfFontFiles): void {
    for (const style of Object.keys(PDF_FONT_FACES) as PdfFontStyle[]) {
        const fileName = PDF_FONT_FACES[style];
        pdf.addFileToVFS(fileName, files[style]);
        pdf.addFont(fileName, FAMILY, style);
    }
    pdf.setFont(FAMILY, 'normal');
}

let filesPromise: Promise<PdfFontFiles | null> | null = null;

async function fetchPdfFontFiles(): Promise<PdfFontFiles | null> {
    try {
        const styles = Object.keys(PDF_FONT_FACES) as PdfFontStyle[];
        const contents = await Promise.all(styles.map(async (style) => {
            const res = await fetch(`/fonts/${PDF_FONT_FACES[style]}`);
            if (!res.ok) throw new Error(`font ${res.status}`);
            return bytesToBinaryString(new Uint8Array(await res.arrayBuffer()));
        }));
        return Object.fromEntries(styles.map((s, i) => [s, contents[i]])) as PdfFontFiles;
    } catch {
        return null;
    }
}

/**
 * Browser: load (once per page view) and register the Unicode font on a new document.
 * Returns false when the font could not be loaded and the built-in Helvetica stays in use.
 */
export async function embedPdfFont(pdf: jsPDF): Promise<boolean> {
    filesPromise ??= fetchPdfFontFiles();
    const files = await filesPromise;
    if (!files) {
        filesPromise = null; // try again on the next download
        return false;
    }
    registerPdfFont(pdf, files);
    return true;
}
