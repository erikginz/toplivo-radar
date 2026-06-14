import { useEffect, useMemo, useState } from 'react'
import { Check, Megaphone, X } from 'lucide-react'
import { useStore } from '../store/useStore'
import { FUEL_TYPES, type FuelStatus, type FuelType } from '../types'
import { STATUS_LABEL } from '../lib/format'
import { StatusDot } from './ui'

const STATUSES: FuelStatus[] = ['available', 'low', 'out']

export function ReportModal({
  open,
  initialStationId,
  onClose,
}: {
  open: boolean
  initialStationId: string | null
  onClose: () => void
}) {
  const stations = useStore((s) => s.stations)
  const addReport = useStore((s) => s.addReport)
  const selectStation = useStore((s) => s.selectStation)
  const filterFuel = useStore((s) => s.filters.fuel)

  const [stationId, setStationId] = useState<string>('')
  const [fuel, setFuel] = useState<FuelType>(filterFuel)
  const [status, setStatus] = useState<FuelStatus>('available')
  const [queue, setQueue] = useState(0)
  const [price, setPrice] = useState(0)
  const [done, setDone] = useState(false)

  const station = useMemo(
    () => stations.find((s) => s.id === stationId) ?? null,
    [stations, stationId],
  )

  const sortedStations = useMemo(
    () => [...stations].sort((a, b) => a.name.localeCompare(b.name, 'ru')),
    [stations],
  )

  useEffect(() => {
    if (!open) return
    setStationId(initialStationId ?? '')
    setFuel(filterFuel)
    setDone(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialStationId])

  useEffect(() => {
    if (station) {
      const info = station.fuels[fuel]
      setStatus(info.status)
      setQueue(info.queueMinutes)
      setPrice(info.price)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stationId, fuel])

  if (!open) return null

  function submit() {
    if (!station) return
    addReport({
      stationId: station.id,
      fuel,
      status,
      queueMinutes: status === 'out' ? 0 : queue,
      price,
    })
    setDone(true)
    selectStation(station.id)
    setTimeout(onClose, 1100)
  }

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-end justify-center bg-black/30 p-0 backdrop-blur-sm animate-fade-in sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto scroll-thin animate-slide-up rounded-t-3xl border border-ash bg-canvas shadow-card sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {done ? (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-ink text-white animate-pop">
              <Check size={32} />
            </div>
            <div className="font-display text-[22px] font-medium text-ink">
              Спасибо! Данные обновлены
            </div>
            <p className="max-w-xs text-[15px] leading-relaxed text-driftwood">
              Ваш отчёт уже виден другим водителям. Так и работает сеть
              «Топливо-Радар» — чем больше репортов, тем точнее карта.
            </p>
          </div>
        ) : (
          <>
            <div className="sticky top-0 flex items-center justify-between border-b border-ash bg-canvas px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white">
                  <Megaphone size={16} />
                </div>
                <div>
                  <div className="font-display text-[17px] font-medium text-ink">
                    Сообщить о ситуации
                  </div>
                  <div className="text-[12px] text-driftwood">
                    Помогите другим водителям — это займёт 5 секунд
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-fog hover:text-ink"
                aria-label="Закрыть"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 px-5 py-5">
              <Field label="Заправка">
                <select
                  value={stationId}
                  onChange={(e) => setStationId(e.target.value)}
                  className="w-full rounded border border-ash bg-white px-3 py-3 text-[15px] text-ink outline-none focus:border-ink"
                >
                  <option value="">— выберите АЗС —</option>
                  {sortedStations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} · {s.address}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Вид топлива">
                <div className="flex flex-wrap gap-2">
                  {FUEL_TYPES.map((f) => (
                    <button key={f} onClick={() => setFuel(f)} className={pill(fuel === f)}>
                      {f}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Что с наличием?">
                <div className="grid grid-cols-3 gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatus(s)}
                      className={[
                        'flex items-center justify-center gap-1.5 rounded-2xl border py-3 text-[15px] font-medium transition',
                        status === s
                          ? 'border-ink bg-sand text-ink'
                          : 'border-ash bg-canvas text-driftwood hover:text-ink',
                      ].join(' ')}
                    >
                      <StatusDot status={s} size={8} />
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
              </Field>

              {status !== 'out' && (
                <div className="grid grid-cols-2 gap-4">
                  <Field label={`Очередь: ${queue} мин`}>
                    <input
                      type="range"
                      min={0}
                      max={120}
                      step={5}
                      value={queue}
                      onChange={(e) => setQueue(Number(e.target.value))}
                      className="w-full"
                    />
                  </Field>
                  <Field label="Цена, ₽/л">
                    <input
                      type="number"
                      step="0.1"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full rounded border border-ash bg-white px-3 py-2.5 text-[15px] tabular-nums text-ink outline-none focus:border-ink"
                    />
                  </Field>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 flex gap-2 border-t border-ash bg-canvas px-5 py-4">
              <button
                onClick={onClose}
                className="flex-1 rounded-full border border-ash bg-canvas py-3 text-[15px] font-medium text-ink shadow-ring transition hover:bg-sand"
              >
                Отмена
              </button>
              <button
                onClick={submit}
                disabled={!station}
                className="flex-[2] rounded-full bg-ink py-3 text-[15px] font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Отправить репорт
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-[12px] font-medium uppercase tracking-wide text-fog">
        {label}
      </div>
      {children}
    </div>
  )
}

function pill(active: boolean): string {
  return [
    'rounded-full px-3.5 py-1.5 text-[13px] font-medium transition',
    active
      ? 'bg-ink text-white'
      : 'border border-ash bg-canvas text-driftwood hover:text-ink',
  ].join(' ')
}
