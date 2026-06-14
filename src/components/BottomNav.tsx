import { BarChart3, List, Map as MapIcon } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { TabKey } from '../types'

const TABS: { key: TabKey; label: string; icon: typeof MapIcon }[] = [
  { key: 'map', label: 'Карта', icon: MapIcon },
  { key: 'list', label: 'Список', icon: List },
  { key: 'dashboard', label: 'Аналитика', icon: BarChart3 },
]

export function BottomNav() {
  const tab = useStore((s) => s.tab)
  const setTab = useStore((s) => s.setTab)
  const selectStation = useStore((s) => s.selectStation)

  return (
    <nav className="z-[1000] shrink-0 border-t border-ash bg-canvas">
      <div className="mx-auto flex max-w-3xl items-stretch">
        {TABS.map((t) => {
          const active = tab === t.key
          const Icon = t.icon
          return (
            <button
              key={t.key}
              onClick={() => {
                if (t.key !== 'map') selectStation(null)
                setTab(t.key)
              }}
              className={[
                'flex flex-1 flex-col items-center gap-1 py-3 text-[11px] font-medium transition',
                active ? 'text-ink' : 'text-fog hover:text-driftwood',
              ].join(' ')}
            >
              <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
              {t.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
