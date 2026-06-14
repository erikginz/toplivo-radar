import type { FuelStatus } from '../types'
import { STATUS_COLOR } from '../lib/format'

/** Цветная точка статуса */
export function StatusDot({
  status,
  pulse = false,
  size = 10,
}: {
  status: FuelStatus
  pulse?: boolean
  size?: number
}) {
  return (
    <span className="relative inline-flex" style={{ width: size, height: size }}>
      {pulse && (
        <span
          className="absolute inset-0 rounded-full animate-ping"
          style={{ background: STATUS_COLOR[status], opacity: 0.6 }}
        />
      )}
      <span
        className="relative inline-block rounded-full"
        style={{ width: size, height: size, background: STATUS_COLOR[status] }}
      />
    </span>
  )
}

/** Бейдж DEMO */
export function DemoBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-ash bg-canvas px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-driftwood">
      <span className="h-1.5 w-1.5 rounded-full bg-ink" />
      DEMO • данные смоделированы
    </span>
  )
}

/** Пилюля-чип (фильтры, выбор) */
export function Chip({
  active,
  children,
  onClick,
}: {
  active?: boolean
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={[
        'whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors',
        active
          ? 'bg-ink text-white'
          : 'border border-ash bg-canvas text-driftwood hover:text-ink',
      ].join(' ')}
    >
      {children}
    </button>
  )
}
