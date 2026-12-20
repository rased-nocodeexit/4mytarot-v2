/**
 * Opens a credit-note PDF: downloaded with the bearer token (GET /api/partners/statements/{id}/pdf,
 * the website's own endpoint, ownership-checked by the server) into the app's cache folder, then
 * shown by the system: 'open' = the platform preview (Quick Look on iOS, the PDF viewer on
 * Android; falls back to the share sheet), 'share' = the share sheet (save to Files, print,
 * mail …). No WebView. The folder is emptied before each download, so at most one credit note
 * stays on the device, in the cache the system may clear.
 */
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { getToken } from '@/api';
import type { PartnerStatement } from '@/api/partnerTypes';
import { API_BASE } from '@/config';
import { statementFileName } from '@/lib/partner';

export async function openStatementPdf(statement: PartnerStatement, title: string, mode: 'open' | 'share' = 'open'): Promise<void> {
  if (!statement.pdfPath) throw new Error('no_pdf');
  const token = await getToken();
  if (!token) throw new Error('unauthorized');
  const url = `${API_BASE}${statement.pdfPath}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/pdf' };

  if (Platform.OS === 'web') {
    // Web preview only: the browser opens the PDF itself.
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`status_${res.status}`);
    const blob = await res.blob();
    window.open(URL.createObjectURL(blob), '_blank', 'noopener');
    return;
  }

  const dir = new Directory(Paths.cache, 'partner-statements');
  if (dir.exists) dir.delete();
  dir.create({ intermediates: true });
  // Rejects on a non-2xx answer (expo-file-system checks the status on iOS and Android).
  const file = await File.downloadFileAsync(url, new File(dir, statementFileName(statement)), { headers, idempotent: true });
  if (mode === 'open' && (await file.canPreview({ mimeType: 'application/pdf' }).catch(() => false))) {
    await file.preview({ title, mimeType: 'application/pdf' });
    return;
  }
  if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
  await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
}
