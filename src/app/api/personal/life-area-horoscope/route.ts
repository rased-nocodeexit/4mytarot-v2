import { horoscopeGet } from '@/features/personal/horoscopeRoute'

/** GET ?area=&sign=&locale= → { horoscope: v1 life_area_horoscopes row | null, isNew } (premium). */
export const GET = (request: Request) => horoscopeGet(request, 'lifeAreaHoroscope')
