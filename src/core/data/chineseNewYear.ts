/**
 * Chinese New Year (first day of the first lunar month) for 1930–2031, in Beijing time
 * (UTC+8, the standard since 1929). Fixed list as published by the Hong Kong Observatory and
 * the Purple Mountain Observatory; chineseNewYear.test.ts recomputes every date from the new
 * moons (astronomy-engine) so a typo cannot slip in.
 *
 * The animal and element of a year follow from the year number (chineseZodiacSigns), but
 * someone born in January or early February belongs to the previous year's animal: that is
 * what the dates are for.
 *
 * Pure module.
 */
import { getChineseZodiacByYear, getYearElement, getYearYinYang, type ChineseElement } from './chineseZodiacSigns'

export const CHINESE_NEW_YEAR_FIRST = 1930
export const CHINESE_NEW_YEAR_LAST = 2031

/** Year → ISO date (YYYY-MM-DD) of its Chinese New Year. */
export const CHINESE_NEW_YEAR: Readonly<Record<number, string>> = {
  1930: '1930-01-30', 1931: '1931-02-17', 1932: '1932-02-06', 1933: '1933-01-26', 1934: '1934-02-14',
  1935: '1935-02-04', 1936: '1936-01-24', 1937: '1937-02-11', 1938: '1938-01-31', 1939: '1939-02-19',
  1940: '1940-02-08', 1941: '1941-01-27', 1942: '1942-02-15', 1943: '1943-02-05', 1944: '1944-01-25',
  1945: '1945-02-13', 1946: '1946-02-02', 1947: '1947-01-22', 1948: '1948-02-10', 1949: '1949-01-29',
  1950: '1950-02-17', 1951: '1951-02-06', 1952: '1952-01-27', 1953: '1953-02-14', 1954: '1954-02-03',
  1955: '1955-01-24', 1956: '1956-02-12', 1957: '1957-01-31', 1958: '1958-02-18', 1959: '1959-02-08',
  1960: '1960-01-28', 1961: '1961-02-15', 1962: '1962-02-05', 1963: '1963-01-25', 1964: '1964-02-13',
  1965: '1965-02-02', 1966: '1966-01-21', 1967: '1967-02-09', 1968: '1968-01-30', 1969: '1969-02-17',
  1970: '1970-02-06', 1971: '1971-01-27', 1972: '1972-02-15', 1973: '1973-02-03', 1974: '1974-01-23',
  1975: '1975-02-11', 1976: '1976-01-31', 1977: '1977-02-18', 1978: '1978-02-07', 1979: '1979-01-28',
  1980: '1980-02-16', 1981: '1981-02-05', 1982: '1982-01-25', 1983: '1983-02-13', 1984: '1984-02-02',
  1985: '1985-02-20', 1986: '1986-02-09', 1987: '1987-01-29', 1988: '1988-02-17', 1989: '1989-02-06',
  1990: '1990-01-27', 1991: '1991-02-15', 1992: '1992-02-04', 1993: '1993-01-23', 1994: '1994-02-10',
  1995: '1995-01-31', 1996: '1996-02-19', 1997: '1997-02-07', 1998: '1998-01-28', 1999: '1999-02-16',
  2000: '2000-02-05', 2001: '2001-01-24', 2002: '2002-02-12', 2003: '2003-02-01', 2004: '2004-01-22',
  2005: '2005-02-09', 2006: '2006-01-29', 2007: '2007-02-18', 2008: '2008-02-07', 2009: '2009-01-26',
  2010: '2010-02-14', 2011: '2011-02-03', 2012: '2012-01-23', 2013: '2013-02-10', 2014: '2014-01-31',
  2015: '2015-02-19', 2016: '2016-02-08', 2017: '2017-01-28', 2018: '2018-02-16', 2019: '2019-02-05',
  2020: '2020-01-25', 2021: '2021-02-12', 2022: '2022-02-01', 2023: '2023-01-22', 2024: '2024-02-10',
  2025: '2025-01-29', 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13',
  2030: '2030-02-03', 2031: '2031-01-23',
  // The end of 2031's year (the table's last row needs the next New Year).
  2032: '2032-02-11',
}

export interface ChineseYearRow {
  year: number
  /** Animal key (rat … pig). */
  sign: string
  element: ChineseElement
  yinYang: 'yin' | 'yang'
  /** ISO date of the New Year that starts it. */
  start: string
  /** ISO date of its last day (the day before the next New Year). */
  end: string
}

function dayBefore(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}

/** One Chinese year (animal, element, polarity, first and last day), or null outside 1930–2031. */
export function chineseYearRow(year: number): ChineseYearRow | null {
  const start = CHINESE_NEW_YEAR[year]
  const next = CHINESE_NEW_YEAR[year + 1]
  if (year < CHINESE_NEW_YEAR_FIRST || year > CHINESE_NEW_YEAR_LAST || !start || !next) return null
  return {
    year,
    sign: getChineseZodiacByYear(year).key,
    element: getYearElement(year),
    yinYang: getYearYinYang(year),
    start,
    end: dayBefore(next),
  }
}

/** Every Chinese year from 1930 to 2031, oldest first. */
export function chineseYearTable(): ChineseYearRow[] {
  const rows: ChineseYearRow[] = []
  for (let y = CHINESE_NEW_YEAR_FIRST; y <= CHINESE_NEW_YEAR_LAST; y++) rows.push(chineseYearRow(y)!)
  return rows
}

/**
 * The animal of a birth date (ISO YYYY-MM-DD): a date before that year's New Year belongs to
 * the previous year. Null outside the table.
 */
export function chineseYearOfDate(iso: string): ChineseYearRow | null {
  const year = Number(iso.slice(0, 4))
  const start = CHINESE_NEW_YEAR[year]
  if (!start) return null
  return chineseYearRow(iso < start ? year - 1 : year)
}

const MONTHS_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

/** "28. Januar 1979" (or "28. Januar" without the year). */
export function formatDateDe(iso: string, withYear = true): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d}. ${MONTHS_DE[m - 1]}${withYear ? ` ${y}` : ''}`
}

/**
 * Localized "6 de febrero de 2027" / "February 6, 2027" (Intl, UTC: the ISO day as written).
 * French and Italian write the first of a month as an ordinal ("1er février", "1° febbraio").
 */
export function chineseDateFormatter(intl: string): (iso: string, withYear?: boolean) => string {
  const long = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  const short = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const lang = intl.slice(0, 2)
  return (iso, withYear = true) => {
    const text = (withYear ? long : short).format(new Date(`${iso}T12:00:00Z`))
    if (lang === 'fr') return text.replace(/^1 /, '1er ')
    if (lang === 'it') return text.replace(/^1 /, '1° ')
    return text
  }
}
