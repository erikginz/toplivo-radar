import { Search, X } from 'lucide-react'
import { useStore } from '../store/useStore'
import { DemoBadge } from './ui'

export function Header({ onSearchFocus }: { onSearchFocus?: () => void }) {
  const search = useStore((s) => s.filters.search)
  const setFilters = useStore((s) => s.setFilters)

  return (
    <header className="z-[1000] shrink-0 border-b border-ash bg-canvas">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 pt-3">
        <div className="flex shrink-0 items-baseline gap-1.5">
          <span className="text-ink" aria-hidden>
            ‖
          </span>
          <span className="font-display text-[15px] font-semibold tracking-[0.05em] text-ink">
            ТОПЛИВО-РАДАР
          </span>
        </div>
        <div className="ml-auto">
          <DemoBadge />
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-3">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fog"
          />
          <input
            value={search}
            onFocusCapture={onSearchFocus}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder="Поиск по адресу или бренду"
            className="w-full rounded border border-ash bg-white py-2.5 pl-9 pr-9 text-[15px] text-ink outline-none transition placeholder:text-fog focus:border-ink"
          />
          {search && (
            <button
              onClick={() => setFilters({ search: '' })}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-fog hover:text-ink"
              aria-label="Очистить"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
