import { horoscopeGet } from '@/features/personal/horoscopeRoute'

/** GET ?sign=&locale= → { horoscope: v1 weekly_horoscopes row | null, isNew } (premium). */
export const GET = (request: Request) => horoscopeGet(request, 'weeklyHoroscope')
