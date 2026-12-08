import 'server-only'
import { cacheLife } from 'next/cache'
import { yearSky, type YearSky } from './transits'

/** A year's sky never changes: computed once (~0.3 s), then cached for as long as Next allows. */
export async function getYearSky(year: number): Promise<YearSky> {
  'use cache'
  cacheLife('max')
  return yearSky(year)
}
