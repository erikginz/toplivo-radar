import { create } from 'zustand'
import type {
  Filters,
  FuelStatus,
  Station,
  TabKey,
  UserReport,
} from '../types'
import { STATIONS } from '../data/stations'

type LocationStatus = 'idle' | 'loading' | 'granted' | 'denied'

const LS = {
  favorites: 'tr.favorites',
  reports: 'tr.reports',
  onboarding: 'tr.onboarding',
}

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function saveJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota / private mode */
  }
}

/** Применяет накопленные пользовательские репорты к базовым станциям */
function applyReports(base: Station[], reports: UserReport[]): Station[] {
  if (reports.length === 0) return base.map((s) => ({ ...s }))
  // последний репорт по (station, fuel) побеждает
  const latest = new Map<string, UserReport>()
  for (const r of reports) {
    const key = `${r.stationId}:${r.fuel}`
    const prev = latest.get(key)
    if (!prev || r.createdAt > prev.createdAt) latest.set(key, r)
  }
  return base.map((s) => {
    const next: Station = { ...s, fuels: { ...s.fuels } }
    let touched = false
    for (const [key, r] of latest) {
      if (r.stationId !== s.id) continue
      next.fuels[r.fuel] = {
        status: r.status,
        price: r.price,
        limit: next.fuels[r.fuel].limit,
        queueMinutes: r.queueMinutes,
        updatedAt: r.createdAt,
      }
      touched = true
      void key
    }
    if (touched) next.userReported = true
    return next
  })
}

interface StoreState {
  stations: Station[]
  filters: Filters
  selectedStationId: string | null
  routeStationId: string | null
  favorites: string[]
  reports: UserReport[]
  userLocation: { lat: number; lng: number } | null
  locationStatus: LocationStatus
  tab: TabKey
  onboardingDone: boolean
  /** stationId -> timestamp последнего изменения статуса (для пульс-анимации) */
  recentlyUpdated: Record<string, number>
  /** тикает каждую секунду, чтобы относительное время и пульсы обновлялись */
  now: number

  setFilters: (partial: Partial<Filters>) => void
  resetFilters: () => void
  selectStation: (id: string | null) => void
  setRoute: (id: string | null) => void
  toggleFavorite: (id: string) => void
  addReport: (r: Omit<UserReport, 'id' | 'createdAt'>) => void
  setUserLocation: (loc: { lat: number; lng: number }) => void
  setLocationStatus: (s: LocationStatus) => void
  setTab: (t: TabKey) => void
  completeOnboarding: () => void
  tick: () => void
  simulateLive: () => void
}

const DEFAULT_FILTERS: Filters = {
  fuel: 'АИ-95',
  onlyAvailable: false,
  maxQueue: null,
  brand: 'all',
  sort: 'distance',
  search: '',
}

export const useStore = create<StoreState>((set) => {
  const reports = loadJSON<UserReport[]>(LS.reports, [])
  const favorites = loadJSON<string[]>(LS.favorites, [])
  const onboardingDone = localStorage.getItem(LS.onboarding) === '1'

  return {
    stations: applyReports(STATIONS, reports),
    filters: DEFAULT_FILTERS,
    selectedStationId: null,
    routeStationId: null,
    favorites,
    reports,
    userLocation: null,
    locationStatus: 'idle',
    tab: 'map',
    onboardingDone,
    recentlyUpdated: {},
    now: Date.now(),

    setFilters: (partial) =>
      set((s) => ({ filters: { ...s.filters, ...partial } })),

    resetFilters: () => set({ filters: DEFAULT_FILTERS }),

    selectStation: (id) => set({ selectedStationId: id }),

    setRoute: (id) => set({ routeStationId: id }),

    toggleFavorite: (id) =>
      set((s) => {
        const favorites = s.favorites.includes(id)
          ? s.favorites.filter((x) => x !== id)
          : [...s.favorites, id]
        saveJSON(LS.favorites, favorites)
        return { favorites }
      }),

    addReport: (r) =>
      set((s) => {
        const report: UserReport = {
          ...r,
          id: `rep-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          createdAt: Date.now(),
        }
        const reports = [...s.reports, report]
        saveJSON(LS.reports, reports)
        const stations = applyReports(STATIONS, reports)
        return {
          reports,
          stations,
          recentlyUpdated: { ...s.recentlyUpdated, [r.stationId]: Date.now() },
        }
      }),

    setUserLocation: (loc) => set({ userLocation: loc }),
    setLocationStatus: (locationStatus) => set({ locationStatus }),
    setTab: (tab) => set({ tab }),

    completeOnboarding: () => {
      localStorage.setItem(LS.onboarding, '1')
      set({ onboardingDone: true })
    },

    tick: () => set({ now: Date.now() }),

    simulateLive: () =>
      set((s) => {
        const now = Date.now()
        const stations = s.stations.map((st) => ({
          ...st,
          fuels: { ...st.fuels },
        }))
        const changed: Record<string, number> = {}
        const fuelKeys = Object.keys(stations[0].fuels) as (keyof Station['fuels'])[]

        // мутируем 4–7 случайных станций
        const n = 4 + Math.floor(Math.random() * 4)
        for (let i = 0; i < n; i++) {
          const idx = Math.floor(Math.random() * stations.length)
          const st = stations[idx]
          // не перетираем свежие пользовательские репорты
          if (st.userReported && Math.random() < 0.7) continue
          const fuel = fuelKeys[Math.floor(Math.random() * fuelKeys.length)]
          const info = { ...st.fuels[fuel] }
          const prevStatus = info.status

          const transition: Record<FuelStatus, FuelStatus[]> = {
            available: ['available', 'low', 'low'],
            low: ['available', 'low', 'out'],
            out: ['out', 'low', 'low'],
          }
          const nextStatus =
            transition[info.status][Math.floor(Math.random() * 3)]
          info.status = nextStatus

          if (nextStatus === 'available') {
            info.queueMinutes = Math.random() < 0.5 ? 0 : Math.round(Math.random() * 15)
            if (Math.random() < 0.6) info.limit = null
          } else if (nextStatus === 'low') {
            info.queueMinutes = 20 + Math.round(Math.random() * 100)
            info.limit = [10, 15, 20, 30][Math.floor(Math.random() * 4)]
          } else {
            info.queueMinutes = 0
            info.limit = null
          }
          // лёгкое дрожание цены
          info.price = Math.round(info.price * (1 + (Math.random() - 0.5) * 0.02) * 100) / 100
          info.updatedAt = now

          st.fuels[fuel] = info
          if (prevStatus !== nextStatus) changed[st.id] = now
        }

        return {
          stations,
          now,
          recentlyUpdated: { ...s.recentlyUpdated, ...changed },
        }
      }),
  }
})

/** Итоговый статус станции для выбранного вида топлива (цвет пина) */
export function statusForFuel(st: Station, fuel: Filters['fuel']): FuelStatus {
  return st.fuels[fuel].status
}
