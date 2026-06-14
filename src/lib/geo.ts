/** Центр Москвы — фолбэк при отсутствии геолокации */
export const MOSCOW_CENTER = { lat: 55.7558, lng: 37.6173 }

/** Расстояние между двумя точками по формуле гаверсинусов, км */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} м`
  if (km < 10) return `${km.toFixed(1)} км`
  return `${Math.round(km)} км`
}
