import type {
  Brand,
  FuelInfo,
  FuelStatus,
  FuelType,
  Station,
} from '../types'
import { FUEL_TYPES } from '../types'

/* ------------------------------------------------------------------ *
 * Детерминированный генератор моковых данных.
 * Все ~60 АЗС создаются из сида, поэтому при перезагрузке базовая
 * картина стабильна, но выглядит как реальные, «живые» данные.
 * ------------------------------------------------------------------ */

/** mulberry32 — простой быстрый сид-PRNG */
function makeRng(seed: number) {
  let s = seed >>> 0
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const BRANDS: Brand[] = [
  'Лукойл',
  'Газпромнефть',
  'Роснефть',
  'Татнефть',
  'Shell',
  'BP',
  'Независимая АЗС',
]

/** Районы Москвы и области с опорными координатами */
const DISTRICTS: { name: string; lat: number; lng: number }[] = [
  { name: 'Центр (ЦАО)', lat: 55.758, lng: 37.62 },
  { name: 'Север (САО)', lat: 55.84, lng: 37.53 },
  { name: 'Юг (ЮАО)', lat: 55.62, lng: 37.66 },
  { name: 'Запад (ЗАО)', lat: 55.72, lng: 37.45 },
  { name: 'Восток (ВАО)', lat: 55.79, lng: 37.78 },
  { name: 'Юго-Запад (ЮЗАО)', lat: 55.66, lng: 37.5 },
  { name: 'Северо-Восток (СВАО)', lat: 55.86, lng: 37.65 },
  { name: 'Зеленоград', lat: 55.99, lng: 37.32 },
  { name: 'Химки', lat: 55.9, lng: 37.43 },
  { name: 'Подольск', lat: 55.43, lng: 37.55 },
  { name: 'Балашиха', lat: 55.8, lng: 37.93 },
  { name: 'Одинцово', lat: 55.68, lng: 37.28 },
]

const STREETS = [
  'Ленинский пр-т',
  'Кутузовский пр-т',
  'Варшавское ш.',
  'Каширское ш.',
  'Ленинградское ш.',
  'МКАД',
  'пр-т Мира',
  'Дмитровское ш.',
  'Можайское ш.',
  'Профсоюзная ул.',
  'Волгоградский пр-т',
  'Рязанский пр-т',
  'Щёлковское ш.',
  'Энтузиастов ш.',
  'ул. Свободы',
  'Боровское ш.',
]

/** «Докризисные» опорные цены, ₽/л */
const BASE_PRICE: Record<FuelType, number> = {
  'АИ-92': 52,
  'АИ-95': 57,
  'АИ-98': 68,
  ДТ: 64,
  Газ: 31,
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)]
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Профиль АЗС задаёт общий «характер» точки:
 *  - healthy: в основном есть топливо, очереди небольшие
 *  - strained: лимиты, заметные очереди, кое-чего нет
 *  - dry: дефицит, многое отсутствует
 */
type Profile = 'healthy' | 'strained' | 'dry'

function buildFuel(
  rng: () => number,
  fuel: FuelType,
  profile: Profile,
  now: number,
): FuelInfo {
  let status: FuelStatus
  const roll = rng()

  if (profile === 'healthy') {
    status = roll < 0.78 ? 'available' : roll < 0.93 ? 'low' : 'out'
  } else if (profile === 'strained') {
    status = roll < 0.4 ? 'available' : roll < 0.75 ? 'low' : 'out'
  } else {
    status = roll < 0.18 ? 'available' : roll < 0.45 ? 'low' : 'out'
  }

  // Газ держится чуть лучше прочих видов
  if (fuel === 'Газ' && status === 'out' && rng() < 0.5) status = 'low'

  // Кризисная наценка: 10–32% сверх докризисной, выше там, где дефицит
  const scarcity = profile === 'dry' ? 0.22 : profile === 'strained' ? 0.14 : 0.08
  const priceMult = 1 + scarcity + rng() * 0.1
  const price = round2(BASE_PRICE[fuel] * priceMult)

  let limit: number | null = null
  let queueMinutes = 0

  if (status === 'available') {
    queueMinutes = rng() < 0.4 ? Math.round(rng() * 15) : 0
    if (profile !== 'healthy' && rng() < 0.3) limit = pick(rng, [30, 40, 50])
  } else if (status === 'low') {
    queueMinutes = 20 + Math.round(rng() * 100) // 20–120 мин
    limit = pick(rng, [10, 15, 20, 20, 30])
  } else {
    queueMinutes = 0
    limit = null
  }

  // Время последнего обновления: от 1 до ~90 минут назад
  const ageMin = 1 + Math.floor(rng() * 90)
  const updatedAt = now - ageMin * 60_000

  return { status, price, limit, queueMinutes, updatedAt }
}

function generateStations(seed: number): Station[] {
  const rng = makeRng(seed)
  // Время загрузки приложения как точка отсчёта: все «последние обновления»
  // оказываются в пределах последних ~1,5 часов и выглядят свежими.
  // Распределение статусов/цен остаётся детерминированным (зависит от сида).
  const now = Date.now()
  const stations: Station[] = []
  const COUNT = 60

  let counter = 0
  for (let i = 0; i < COUNT; i++) {
    const district = DISTRICTS[i % DISTRICTS.length]
    const brand = pick(rng, BRANDS)

    // Разброс вокруг опорной точки района (~±0.04°)
    const lat = round5(district.lat + (rng() - 0.5) * 0.08)
    const lng = round5(district.lng + (rng() - 0.5) * 0.1)

    // Профиль: примерно 35% dry, 35% strained, 30% healthy
    const pr = rng()
    const profile: Profile = pr < 0.35 ? 'dry' : pr < 0.7 ? 'strained' : 'healthy'

    const street = pick(rng, STREETS)
    const houseNo = 1 + Math.floor(rng() * 120)

    const fuels = {} as Record<FuelType, FuelInfo>
    for (const f of FUEL_TYPES) {
      fuels[f] = buildFuel(rng, f, profile, now)
    }

    counter += 1
    stations.push({
      id: `st-${counter}`,
      name: `${brand} №${100 + counter}`,
      brand,
      address: `${street}, ${houseNo}`,
      lat,
      lng,
      district: district.name,
      fuels,
    })
  }

  return stations
}

function round5(n: number): number {
  return Math.round(n * 100000) / 100000
}

/** Базовый набор АЗС (детерминированный) */
export const STATIONS: Station[] = generateStations(42)

/** 7-дневная динамика средних цен по видам топлива (для дашборда) */
export interface PricePoint {
  day: string
  'АИ-92': number
  'АИ-95': number
  'АИ-98': number
  ДТ: number
  Газ: number
}

export function generatePriceHistory(): PricePoint[] {
  const rng = makeRng(7)
  const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
  // стартуем заметно выше докризисных цен и плавно растём
  const start: Record<FuelType, number> = {
    'АИ-92': 58.4,
    'АИ-95': 63.1,
    'АИ-98': 75.2,
    ДТ: 71.0,
    Газ: 34.2,
  }
  const cur = { ...start }
  return days.map((day) => {
    for (const f of FUEL_TYPES) {
      // лёгкий восходящий тренд + шум
      cur[f] = round2(cur[f] * (1 + 0.004 + (rng() - 0.45) * 0.012))
    }
    return {
      day,
      'АИ-92': cur['АИ-92'],
      'АИ-95': cur['АИ-95'],
      'АИ-98': cur['АИ-98'],
      ДТ: cur.ДТ,
      Газ: cur.Газ,
    }
  })
}
