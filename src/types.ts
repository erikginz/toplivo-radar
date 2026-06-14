export type FuelType = 'АИ-92' | 'АИ-95' | 'АИ-98' | 'ДТ' | 'Газ'

export const FUEL_TYPES: FuelType[] = ['АИ-92', 'АИ-95', 'АИ-98', 'ДТ', 'Газ']

export type FuelStatus = 'available' | 'low' | 'out'

export interface FuelInfo {
  /** Статус наличия */
  status: FuelStatus
  /** Цена за литр, ₽ */
  price: number
  /** Лимит отпуска в литрах, либо null если без лимита */
  limit: number | null
  /** Длина очереди в минутах */
  queueMinutes: number
  /** Время последнего обновления (epoch ms) */
  updatedAt: number
}

export type Brand =
  | 'Лукойл'
  | 'Газпромнефть'
  | 'Роснефть'
  | 'Татнефть'
  | 'Shell'
  | 'BP'
  | 'Независимая АЗС'

export interface Station {
  id: string
  name: string
  brand: Brand
  address: string
  lat: number
  lng: number
  /** Район / округ — для аналитики дефицита */
  district: string
  fuels: Record<FuelType, FuelInfo>
  /** Помечено как обновлённое пользователем (краудсорс) */
  userReported?: boolean
}

export type SortKey = 'price' | 'distance' | 'freshness'

export interface Filters {
  fuel: FuelType
  onlyAvailable: boolean
  maxQueue: number | null
  brand: Brand | 'all'
  sort: SortKey
  search: string
}

export interface UserReport {
  id: string
  stationId: string
  fuel: FuelType
  status: FuelStatus
  queueMinutes: number
  price: number
  createdAt: number
}

export type TabKey = 'map' | 'list' | 'dashboard'
