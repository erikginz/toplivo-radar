import type { Filters, Station } from '../types'
import { haversineKm, MOSCOW_CENTER } from '../lib/geo'

export interface StationWithMeta extends Station {
  distanceKm: number | null
}

/**
 * Фильтрация + сортировка станций согласно текущим фильтрам.
 * Возвращает станции с посчитанным расстоянием от пользователя.
 */
export function selectStations(
  stations: Station[],
  filters: Filters,
  userLocation: { lat: number; lng: number } | null,
): StationWithMeta[] {
  const origin = userLocation ?? MOSCOW_CENTER
  const q = filters.search.trim().toLowerCase()

  const result: StationWithMeta[] = stations
    .filter((s) => {
      const fuel = s.fuels[filters.fuel]

      if (filters.onlyAvailable && fuel.status === 'out') return false

      if (
        filters.maxQueue != null &&
        fuel.status !== 'out' &&
        fuel.queueMinutes > filters.maxQueue
      )
        return false

      if (filters.brand !== 'all' && s.brand !== filters.brand) return false

      if (q) {
        const hay = `${s.name} ${s.brand} ${s.address} ${s.district}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    .map((s) => ({
      ...s,
      distanceKm: haversineKm(origin, { lat: s.lat, lng: s.lng }),
    }))

  result.sort((a, b) => {
    switch (filters.sort) {
      case 'price':
        return a.fuels[filters.fuel].price - b.fuels[filters.fuel].price
      case 'freshness':
        return b.fuels[filters.fuel].updatedAt - a.fuels[filters.fuel].updatedAt
      case 'distance':
      default:
        return (a.distanceKm ?? 0) - (b.distanceKm ?? 0)
    }
  })

  return result
}
