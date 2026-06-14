import { SlidersHorizontal, Check } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../store/useStore'
import { FUEL_TYPES, type Brand, type SortKey } from '../types'
import { Chip } from './ui'

const BRANDS: (Brand | 'all')[] = [
  'all',
  'Лукойл',
  'Газпромнефть',
  'Роснефть',
  'Татнефть',
  'Shell',
  'BP',
  'Независимая АЗС',
]

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'distance', label: 'По расстоянию' },
  { key: 'price', label: 'По цене' },
  { key: 'freshness', label: 'По свежести' },
]

const QUEUE_OPTIONS: (number | null)[] = [null, 15, 30, 60]

export function FilterBar() {
  const filters = useStore((s) => s.filters)
  const setFilters = useStore((s) => s.setFilters)
  const [open, setOpen] = useState(false)

  return (
    <div className="z-[800] shrink-0 border-b border-ash bg-canvas">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-2.5">
        <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto">
          {FUEL_TYPES.map((f) => (
            <Chip
              key={f}
              active={filters.fuel === f}
              onClick={() => setFilters({ fuel: f })}
            >
              {f}
            </Chip>
          ))}
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className={[
            'flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition',
            open || isActiveFilters(filters)
              ? 'bg-ink text-white'
              : 'border border-ash bg-canvas text-driftwood hover:text-ink',
          ].join(' ')}
        >
          <SlidersHorizontal size={14} />
          Фильтры
          {isActiveFilters(filters) && !open && (
            <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-ink" />
          )}
        </button>
      </div>

      {open && (
        <div className="mx-auto max-w-3xl animate-fade-in space-y-3 border-t border-ash px-4 py-3">
          <Section title="Наличие и очередь">
            <Chip
              active={filters.onlyAvailable}
              onClick={() => setFilters({ onlyAvailable: !filters.onlyAvailable })}
            >
              {filters.onlyAvailable && <Check size={12} className="mr-1 inline" />}
              Только в наличии
            </Chip>
            {QUEUE_OPTIONS.map((q) => (
              <Chip
                key={String(q)}
                active={filters.maxQueue === q}
                onClick={() => setFilters({ maxQueue: q })}
              >
                {q == null ? 'Любая очередь' : `Очередь < ${q} мин`}
              </Chip>
            ))}
          </Section>

          <Section title="Бренд">
            {BRANDS.map((b) => (
              <Chip
                key={b}
                active={filters.brand === b}
                onClick={() => setFilters({ brand: b })}
              >
                {b === 'all' ? 'Все бренды' : b}
              </Chip>
            ))}
          </Section>

          <Section title="Сортировка">
            {SORTS.map((s) => (
              <Chip
                key={s.key}
                active={filters.sort === s.key}
                onClick={() => setFilters({ sort: s.key })}
              >
                {s.label}
              </Chip>
            ))}
          </Section>
        </div>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-fog">
        {title}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

function isActiveFilters(f: ReturnType<typeof useStore.getState>['filters']): boolean {
  return (
    f.onlyAvailable ||
    f.maxQueue != null ||
    f.brand !== 'all' ||
    f.sort !== 'distance'
  )
}
