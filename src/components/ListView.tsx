import { Heart, MapPin, Clock, Users, Fuel as FuelIcon } from 'lucide-react'
import { useMemo } from 'react'
import { useStore } from '../store/useStore'
import { selectStations } from '../store/selectors'
import {
  STATUS_BADGE,
  STATUS_LABEL,
  formatPrice,
  formatQueue,
  formatRelativeTime,
} from '../lib/format'
import { formatDistance } from '../lib/geo'
import { StatusDot } from './ui'

export function ListView() {
  const stations = useStore((s) => s.stations)
  const filters = useStore((s) => s.filters)
  const userLocation = useStore((s) => s.userLocation)
  const selectStation = useStore((s) => s.selectStation)
  const favorites = useStore((s) => s.favorites)
  const toggleFavorite = useStore((s) => s.toggleFavorite)
  const now = useStore((s) => s.now)

  const list = useMemo(
    () => selectStations(stations, filters, userLocation),
    [stations, filters, userLocation],
  )

  return (
    <div className="h-full overflow-y-auto scroll-thin bg-canvas">
      <div className="mx-auto max-w-3xl px-4 py-4">
        <div className="mb-3 px-1 text-[13px] text-driftwood">
          Найдено станций: <b className="font-medium text-ink">{list.length}</b> · топливо{' '}
          <b className="font-medium text-ink">{filters.fuel}</b>
        </div>

        {list.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-2.5">
            {list.map((st) => {
              const info = st.fuels[filters.fuel]
              const isFav = favorites.includes(st.id)
              return (
                <button
                  key={st.id}
                  onClick={() => selectStation(st.id)}
                  className="block w-full rounded-3xl border border-ash bg-sand p-4 text-left transition hover:bg-sand2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-display text-[17px] font-medium text-ink">
                          {st.name}
                        </h3>
                        {st.userReported && (
                          <span className="shrink-0 rounded-full border border-ash bg-canvas px-1.5 py-0.5 text-[9px] font-medium text-driftwood">
                            юзер
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-fog">
                        <MapPin size={11} />
                        <span className="truncate">{st.address}</span>
                      </div>
                    </div>
                    <span
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleFavorite(st.id)
                      }}
                      className={[
                        'shrink-0 cursor-pointer rounded-full p-1.5 transition',
                        isFav ? 'text-ink' : 'text-fog hover:text-ink',
                      ].join(' ')}
                    >
                      <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium ${STATUS_BADGE[info.status]}`}
                    >
                      <StatusDot status={info.status} size={7} />
                      {STATUS_LABEL[info.status]}
                    </span>
                    <Stat
                      icon={<FuelIcon size={13} />}
                      value={info.status === 'out' ? '—' : formatPrice(info.price)}
                    />
                    <Stat
                      icon={<Users size={13} />}
                      value={info.status === 'out' ? '—' : formatQueue(info.queueMinutes)}
                    />
                    {st.distanceKm != null && (
                      <Stat icon={<MapPin size={13} />} value={formatDistance(st.distanceKm)} />
                    )}
                    {info.limit && (
                      <span className="rounded-full border border-ash bg-canvas px-2 py-1 text-[11px] font-medium text-driftwood">
                        лимит {info.limit} л
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center gap-1 text-[10px] text-fog">
                    <Clock size={10} />
                    {formatRelativeTime(info.updatedAt, now)}
                    <span className="text-ash">·</span>
                    {st.brand} · {st.district}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-ink">
      <span className="text-fog">{icon}</span>
      <span className="tabular-nums font-medium">{value}</span>
    </span>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-ash bg-sand px-6 py-14 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-canvas text-fog">
        <FuelIcon size={22} />
      </div>
      <div className="font-display text-[17px] font-medium text-ink">
        Ничего не найдено
      </div>
      <p className="max-w-xs text-[13px] text-driftwood">
        Попробуйте смягчить фильтры — например, выключить «только в наличии» или
        увеличить допустимую очередь.
      </p>
    </div>
  )
}
