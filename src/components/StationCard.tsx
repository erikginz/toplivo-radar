import { Clock, Heart, MapPin, Megaphone, Navigation, X } from 'lucide-react'
import { useStore } from '../store/useStore'
import { FUEL_TYPES } from '../types'
import {
  STATUS_BADGE,
  STATUS_LABEL,
  formatPrice,
  formatRelativeTime,
} from '../lib/format'
import { haversineKm, MOSCOW_CENTER, formatDistance } from '../lib/geo'
import { StatusDot } from './ui'

export function StationCard({ onReport }: { onReport: (stationId: string) => void }) {
  const selectedStationId = useStore((s) => s.selectedStationId)
  const station = useStore((s) =>
    s.stations.find((st) => st.id === s.selectedStationId),
  )
  const userLocation = useStore((s) => s.userLocation)
  const favorites = useStore((s) => s.favorites)
  const toggleFavorite = useStore((s) => s.toggleFavorite)
  const selectStation = useStore((s) => s.selectStation)
  const setRoute = useStore((s) => s.setRoute)
  const routeStationId = useStore((s) => s.routeStationId)
  const now = useStore((s) => s.now)

  if (!selectedStationId || !station) return null

  const isFav = favorites.includes(station.id)
  const dist = haversineKm(userLocation ?? MOSCOW_CENTER, {
    lat: station.lat,
    lng: station.lng,
  })
  const freshest = Math.max(...FUEL_TYPES.map((f) => station.fuels[f].updatedAt))
  const routeActive = routeStationId === station.id

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[1100] flex justify-center px-2 pb-2 sm:pb-3">
      <div className="pointer-events-auto w-full max-w-3xl animate-slide-up rounded-t-3xl border border-ash bg-canvas shadow-card sm:rounded-3xl">
        <div className="flex justify-center pt-2.5">
          <div className="h-1 w-10 rounded-full bg-ash" />
        </div>

        <div className="max-h-[58vh] overflow-y-auto scroll-thin px-5 pb-4 pt-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-display text-[20px] font-medium text-ink">
                  {station.name}
                </h2>
                {station.userReported && (
                  <span className="shrink-0 rounded-full border border-ash bg-sand px-2 py-0.5 text-[10px] font-medium text-driftwood">
                    обновлено пользователем
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-[13px] text-driftwood">
                <MapPin size={12} />
                <span className="truncate">{station.address}</span>
                <span className="text-fog">•</span>
                <span>{formatDistance(dist)}</span>
              </div>
            </div>
            <button
              onClick={() => selectStation(null)}
              className="shrink-0 rounded-full p-1.5 text-fog hover:text-ink"
              aria-label="Закрыть"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-fog">
            <Clock size={11} />
            обновлено {formatRelativeTime(freshest, now)}
          </div>

          {/* Таблица топлива */}
          <div className="mt-3 overflow-hidden rounded-2xl border border-ash bg-sand">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-fog">
                  <th className="py-2.5 pl-3 pr-1 font-medium">Топл.</th>
                  <th className="px-1 py-2.5 font-medium">Статус</th>
                  <th className="px-1 py-2.5 text-right font-medium">Цена</th>
                  <th className="px-1 py-2.5 text-right font-medium">Лимит</th>
                  <th className="py-2.5 pl-1 pr-3 text-right font-medium">Очередь</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ash">
                {FUEL_TYPES.map((f) => {
                  const info = station.fuels[f]
                  return (
                    <tr key={f} className="text-ink">
                      <td className="py-2.5 pl-3 pr-1 font-medium">{f}</td>
                      <td className="px-1 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE[info.status]}`}
                        >
                          <StatusDot status={info.status} size={6} />
                          {STATUS_LABEL[info.status]}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-1 py-2.5 text-right tabular-nums">
                        {info.status === 'out' ? '—' : formatPrice(info.price)}
                      </td>
                      <td className="whitespace-nowrap px-1 py-2.5 text-right tabular-nums text-driftwood">
                        {info.limit ? `${info.limit} л` : '—'}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pl-1 pr-3 text-right tabular-nums text-driftwood">
                        {info.status === 'out'
                          ? '—'
                          : info.queueMinutes > 0
                            ? `~${info.queueMinutes}м`
                            : 'нет'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Кнопки */}
          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => onReport(station.id)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-[15px] font-medium text-white transition hover:opacity-90"
            >
              <Megaphone size={17} />
              Сообщить
            </button>
            <button
              onClick={() => setRoute(routeActive ? null : station.id)}
              className={[
                'flex items-center justify-center gap-2 rounded-full border px-4 py-3 text-[15px] font-medium transition',
                routeActive
                  ? 'border-ink bg-ink text-white'
                  : 'border-ash bg-canvas text-ink shadow-ring hover:bg-sand',
              ].join(' ')}
            >
              <Navigation size={17} />
              {routeActive ? 'Скрыть' : 'Маршрут'}
            </button>
            <button
              onClick={() => toggleFavorite(station.id)}
              className={[
                'grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full border transition',
                isFav
                  ? 'border-ink bg-sand text-ink'
                  : 'border-ash bg-canvas text-driftwood shadow-ring hover:bg-sand',
              ].join(' ')}
              aria-label="В избранное"
            >
              <Heart size={18} fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
