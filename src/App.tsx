import { useEffect, useState } from 'react'
import { Megaphone } from 'lucide-react'
import { useStore } from './store/useStore'
import { useGeolocation } from './hooks/useGeolocation'
import { Header } from './components/Header'
import { FilterBar } from './components/FilterBar'
import { MapView } from './components/MapView'
import { ListView } from './components/ListView'
import { Dashboard } from './components/Dashboard'
import { StationCard } from './components/StationCard'
import { ReportModal } from './components/ReportModal'
import { Onboarding } from './components/Onboarding'
import { BottomNav } from './components/BottomNav'

export default function App() {
  const tab = useStore((s) => s.tab)
  const onboardingDone = useStore((s) => s.onboardingDone)
  const simulateLive = useStore((s) => s.simulateLive)
  const tick = useStore((s) => s.tick)
  const selectedStationId = useStore((s) => s.selectedStationId)
  const setTab = useStore((s) => s.setTab)

  const [reportOpen, setReportOpen] = useState(false)
  const [reportStationId, setReportStationId] = useState<string | null>(null)

  useGeolocation()

  // live-обновления раз в ~10 сек + посекундный тик для относительного времени
  useEffect(() => {
    const live = setInterval(simulateLive, 10_000)
    const sec = setInterval(tick, 1_000)
    return () => {
      clearInterval(live)
      clearInterval(sec)
    }
  }, [simulateLive, tick])

  if (!onboardingDone) return <Onboarding />

  const openReport = (stationId: string | null) => {
    setReportStationId(stationId)
    setReportOpen(true)
  }

  return (
    <div className="flex h-full flex-col bg-canvas text-ink">
      <Header onSearchFocus={() => tab === 'dashboard' && setTab('list')} />
      {tab !== 'dashboard' && <FilterBar />}

      <main className="relative flex-1 overflow-hidden">
        {/* Карта монтируется один раз и просто скрывается, чтобы не терять состояние leaflet */}
        <div className={tab === 'map' ? 'absolute inset-0' : 'hidden'}>
          <MapView />
        </div>
        {tab === 'list' && <ListView />}
        {tab === 'dashboard' && <Dashboard />}

        {/* Плавающая кнопка репорта (на карте и в списке) */}
        {tab !== 'dashboard' && (
          <button
            onClick={() => openReport(selectedStationId ?? null)}
            className="absolute bottom-4 left-1/2 z-[900] flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-[15px] font-medium text-white shadow-card transition hover:opacity-90 active:scale-95"
          >
            <Megaphone size={18} />
            Сообщить о ситуации
          </button>
        )}
      </main>

      <BottomNav />

      <StationCard onReport={openReport} />
      <ReportModal
        open={reportOpen}
        initialStationId={reportStationId}
        onClose={() => setReportOpen(false)}
      />
    </div>
  )
}
