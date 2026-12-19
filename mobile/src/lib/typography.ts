/**
 * French puts a space before ? ! : ; and inside « »; texts from the server or the AI often use
 * a normal space there, so a lone "?" could wrap onto the next line. It becomes a no-break
 * space (U+00A0, which every font has); other languages are left alone.
 */
export function frenchSpacing(text: string, lang: string): string {
  if (lang !== 'fr') return text;
  return text.replace(/ ([?!:;»])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
}
