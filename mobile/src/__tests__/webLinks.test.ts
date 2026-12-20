import { matchWebUrl, routeForResolved } from '@/lib/webLinks';

describe('website links → app screens', () => {
  it('opens claimed pages in every language, with or without the slash', () => {
    expect(matchWebUrl('https://4mytarot.com/de/')).toEqual({ kind: 'app', href: '/' });
    expect(matchWebUrl('https://4mytarot.com/en/daily-card/')).toEqual({ kind: 'app', href: '/' });
    expect(matchWebUrl('https://www.4mytarot.com/fr/lexique')).toEqual({ kind: 'app', href: '/lexicon' });
    expect(matchWebUrl('https://4mytarot.com/tr/sozluk/')).toEqual({ kind: 'app', href: '/lexicon' });
    expect(matchWebUrl('https://4mytarot.com/es/tarot-si-o-no/')).toEqual({ kind: 'app', href: '/tools/yes-no' });
    expect(matchWebUrl('https://4mytarot.com/it/lettura/?utm_source=mail')).toEqual({ kind: 'app', href: '/reading/new' });
    expect(matchWebUrl('https://4mytarot.com/de/mondkalender/')).toEqual({ kind: 'app', href: '/moon' });
    expect(matchWebUrl('https://4mytarot.com/en/zodiac-comparison/')).toEqual({ kind: 'app', href: '/compat/western' });
    expect(matchWebUrl('https://4mytarot.com/de/rauhnaechte/')).toEqual({ kind: 'app', href: '/rauhnaechte' });
    expect(matchWebUrl('https://4mytarot.com/fr/calcul-chemin-de-vie/')).toEqual({ kind: 'app', href: '/tools/life-path' });
  });

  it('opens the legal pages and the account deletion page natively', () => {
    expect(matchWebUrl('https://4mytarot.com/de/datenschutz/')).toEqual({ kind: 'app', href: '/legal/privacy' });
    expect(matchWebUrl('https://4mytarot.com/en/delete-account/')).toEqual({ kind: 'app', href: '/legal/delete-account' });
    expect(matchWebUrl('https://4mytarot.com/de/konto-loeschen/')).toEqual({ kind: 'app', href: '/legal/delete-account' });
    expect(matchWebUrl('https://4mytarot.com/es/eliminar-cuenta/')).toEqual({ kind: 'app', href: '/legal/delete-account' });
  });

  it('asks the server about pages below a claimed folder, with the folder as fallback', () => {
    expect(matchWebUrl('https://4mytarot.com/fr/lexique/quatre-d-epees-tarot-lexikon/')).toEqual({
      kind: 'resolve',
      url: 'https://4mytarot.com/fr/lexique/quatre-d-epees-tarot-lexikon/',
      fallback: '/lexicon',
    });
    expect(matchWebUrl('https://4mytarot.com/de/sternzeichen/loewe/')).toMatchObject({ kind: 'resolve', fallback: '/signs' });
    expect(matchWebUrl('https://4mytarot.com/de/horoskope/heute/widder/')).toMatchObject({ kind: 'resolve', fallback: '/horoscope/mine' });
    // The longest folder wins: card meanings under the guide.
    expect(matchWebUrl('https://4mytarot.com/de/ratgeber/kombinationen/liebe/')).toMatchObject({ kind: 'resolve', fallback: '/combinations' });
    expect(matchWebUrl('https://4mytarot.com/en/tarot-spreads/celtic-cross/')).toMatchObject({ kind: 'resolve', fallback: '/draw' });
  });

  it('leaves other pages to the browser and other URLs to the router', () => {
    expect(matchWebUrl('https://4mytarot.com/de/preise/')).toEqual({ kind: 'browser', url: 'https://4mytarot.com/de/preise/' });
    expect(matchWebUrl('https://4mytarot.com/de/partner/set-password/?token=abcdefghijklmnopqrstuvwxyz')).toMatchObject({ kind: 'browser' });
    expect(matchWebUrl('https://4mytarot.com/admin/')).toMatchObject({ kind: 'browser' });
    // Not a page folder: only exact pages, not "anything starting with".
    expect(matchWebUrl('https://4mytarot.com/de/legung/extra/')).toMatchObject({ kind: 'browser' });
    expect(matchWebUrl('https://example.com/de/lexikon/')).toEqual({ kind: 'none' });
    expect(matchWebUrl('fourmytarot://card/16')).toEqual({ kind: 'none' });
    expect(matchWebUrl('/card/16')).toEqual({ kind: 'none' });
  });

  it('turns the server answer into a route', () => {
    expect(routeForResolved({ url: 'u', lang: 'fr', app: { screen: 'lexicon', cardId: 53 } as never }, 'de')).toBe('/card/53');
    expect(routeForResolved({ url: 'u', lang: 'de', app: { screen: 'horoscope', sign: 'leo', period: 'week' } as never }, 'de')).toBe('/horoscope/leo?period=week');
    expect(routeForResolved({ url: 'u', lang: 'fr', app: { screen: 'article', kind: 'guide', slug: 'tarot-debutant' } as never }, 'de')).toBe('/articles/guide/tarot-debutant?lang=fr');
    expect(routeForResolved({ url: 'u', lang: 'de', app: { screen: 'article', kind: 'guide', slug: 'x' } as never }, 'de')).toBe('/articles/guide/x');
    expect(routeForResolved({ url: 'u', lang: 'de', app: { screen: 'astroProfile' } as never }, 'de')).toBe('/astro');
    expect(routeForResolved({ url: 'u', lang: 'de', app: null }, 'de')).toBeNull();
  });
});

describe('partner programme links', () => {
  it('open on the website while the partner area is off (store builds)', () => {
    expect(matchWebUrl('https://4mytarot.com/de/partner/')).toEqual({ kind: 'browser', url: 'https://4mytarot.com/de/partner/' });
  });
});
