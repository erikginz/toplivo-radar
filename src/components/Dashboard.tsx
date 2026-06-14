import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Droplets, Gauge, Megaphone, TrendingUp, Wallet } from 'lucide-react'
import { useStore } from '../store/useStore'
import { generatePriceHistory } from '../data/stations'
import { FUEL_TYPES, type FuelType } from '../types'
import { formatPrice } from '../lib/format'

// «Цвет как данные» — нейтрали + два фирменных акцента (violet / orange)
const FUEL_COLORS: Record<FuelType, string> = {
  'АИ-92': '#16a34a',
  'АИ-95': '#0447ff',
  'АИ-98': '#777169',
  ДТ: '#ff4704',
  Газ: '#a59f97',
}

const AXIS = '#a59f97'
const GRID = '#e5e5e5'

export function Dashboard() {
  const stations = useStore((s) => s.stations)
  const reports = useStore((s) => s.reports)

  const history = useMemo(() => generatePriceHistory(), [])

  const stats = useMemo(() => {
    const total = stations.length

    const withFuel = stations.filter((s) =>
      FUEL_TYPES.some((f) => s.fuels[f].status === 'available'),
    ).length
    const availabilityPct = Math.round((withFuel / total) * 100)

    const avgPrice = {} as Record<FuelType, number>
    for (const f of FUEL_TYPES) {
      const prices = stations
        .filter((s) => s.fuels[f].status !== 'out')
        .map((s) => s.fuels[f].price)
      avgPrice[f] = prices.length
        ? prices.reduce((a, b) => a + b, 0) / prices.length
        : 0
    }

    const queues = stations.flatMap((s) =>
      FUEL_TYPES.map((f) => s.fuels[f].queueMinutes).filter((q) => q > 0),
    )
    const avgQueue = queues.length
      ? Math.round(queues.reduce((a, b) => a + b, 0) / queues.length)
      : 0

    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)
    const reportsToday = reports.filter((r) => r.createdAt >= startOfDay.getTime())
      .length

    const byDistrict = new Map<string, { out: number; total: number }>()
    for (const s of stations) {
      const rec = byDistrict.get(s.district) ?? { out: 0, total: 0 }
      for (const f of FUEL_TYPES) {
        rec.total++
        if (s.fuels[f].status === 'out') rec.out++
      }
      byDistrict.set(s.district, rec)
    }
    const deficit = [...byDistrict.entries()]
      .map(([district, rec]) => ({
        district,
        pct: Math.round((rec.out / rec.total) * 100),
      }))
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 5)

    const cheapest = FUEL_TYPES.reduce(
      (min, f) => (avgPrice[f] < avgPrice[min] ? f : min),
      FUEL_TYPES[0],
    )

    return { availabilityPct, avgPrice, avgQueue, reportsToday, deficit, cheapest }
  }, [stations, reports])

  return (
    <div className="h-full overflow-y-auto scroll-thin bg-canvas">
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        <div>
          <h1 className="font-display text-[28px] font-light tracking-[-0.02em] text-ink">
            Аналитика рынка
          </h1>
          <p className="text-[13px] text-driftwood">
            Агрегированные данные по сети АЗС · обновляется в реальном времени ·
            B2B-слой продукта
          </p>
        </div>

        {/* KPI */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Kpi icon={<Droplets size={18} />} value={`${stats.availabilityPct}%`} label="станций с топливом" />
          <Kpi icon={<Wallet size={18} />} value={formatPrice(stats.avgPrice['АИ-95'])} label="ср. цена АИ-95" />
          <Kpi icon={<Gauge size={18} />} value={`${stats.avgQueue} мин`} label="средняя очередь" />
          <Kpi icon={<Megaphone size={18} />} value={String(stats.reportsToday)} label="репортов сегодня" />
        </div>

        {/* Средние цены по видам */}
        <Card title="Средние цены по видам топлива" subtitle="₽ за литр, сейчас">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {FUEL_TYPES.map((f) => (
              <div key={f} className="rounded-2xl border border-ash bg-canvas px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: FUEL_COLORS[f] }} />
                  <span className="text-[11px] font-medium text-driftwood">{f}</span>
                </div>
                <div className="mt-1 text-[18px] font-medium tabular-nums text-ink">
                  {stats.avgPrice[f].toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* График динамики цен */}
        <Card
          title="Динамика цен за 7 дней"
          subtitle="кризисный рост стоимости топлива"
          icon={<TrendingUp size={15} className="text-ink" />}
        >
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                <XAxis dataKey="day" stroke={AXIS} fontSize={11} tickLine={false} />
                <YAxis stroke={AXIS} fontSize={11} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: `1px solid ${GRID}`,
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`${v.toFixed(2)} ₽`, '']}
                />
                {FUEL_TYPES.map((f) => (
                  <Line
                    key={f}
                    type="monotone"
                    dataKey={f}
                    stroke={FUEL_COLORS[f]}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {FUEL_TYPES.map((f) => (
              <span key={f} className="flex items-center gap-1.5 text-[11px] text-driftwood">
                <span className="h-2 w-2 rounded-full" style={{ background: FUEL_COLORS[f] }} />
                {f}
              </span>
            ))}
          </div>
        </Card>

        {/* Топ дефицитных районов */}
        <Card title="Топ дефицитных районов" subtitle="доля видов топлива со статусом «нет»">
          <div className="space-y-2.5">
            {stats.deficit.map((d) => (
              <div key={d.district}>
                <div className="mb-1 flex items-center justify-between text-[13px]">
                  <span className="font-medium text-ink">{d.district}</span>
                  <span className="tabular-nums font-medium text-driftwood">{d.pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sand2">
                  <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${d.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* мини-инсайт */}
        <Card title="Инсайт" subtitle="автоматическая сводка">
          <div className="h-20 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="g95" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0447ff" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#0447ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="АИ-95" stroke="#0447ff" strokeWidth={2} fill="url(#g95)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-driftwood">
            Сейчас топливо доступно на <b className="font-medium text-ink">{stats.availabilityPct}%</b> станций.
            Самое дешёвое в среднем — <b className="font-medium text-ink">{stats.cheapest}</b>.
            Средняя очередь по сети — <b className="font-medium text-ink">{stats.avgQueue} мин</b>.
          </p>
        </Card>

        <div className="pb-2 text-center text-[11px] text-fog">
          Данные смоделированы для демонстрации · в продакшене подключается поток
          репортов и данные операторов АЗС
        </div>
      </div>
    </div>
  )
}

function Kpi({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-3xl border border-ash bg-sand p-4">
      <div className="mb-2 grid h-9 w-9 place-items-center rounded-full bg-canvas text-ink">
        {icon}
      </div>
      <div className="font-display text-[24px] font-light tabular-nums text-ink">{value}</div>
      <div className="text-[11px] text-driftwood">{label}</div>
    </div>
  )
}

function Card({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="rounded-3xl border border-ash bg-sand p-5">
      <div className="mb-3 flex items-center gap-2">
        {icon}
        <div>
          <h3 className="font-display text-[17px] font-medium text-ink">{title}</h3>
          {subtitle && <p className="text-[12px] text-driftwood">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  )
}
