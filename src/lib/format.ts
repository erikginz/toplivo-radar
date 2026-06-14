import type { FuelStatus } from '../types'

export function formatPrice(price: number): string {
  return `${price.toFixed(2)} ₽`
}

export function formatRelativeTime(updatedAt: number, now: number): string {
  const diff = Math.max(0, now - updatedAt)
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'только что'
  if (mins === 1) return 'минуту назад'
  if (mins < 5) return `${mins} минуты назад`
  if (mins < 60) return `${mins} минут назад`
  const hours = Math.floor(mins / 60)
  if (hours === 1) return 'час назад'
  if (hours < 5) return `${hours} часа назад`
  if (hours < 24) return `${hours} часов назад`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'вчера'
  return `${days} дн. назад`
}

export const STATUS_LABEL: Record<FuelStatus, string> = {
  available: 'Есть',
  low: 'Мало',
  out: 'Нет',
}

/** tailwind-классы фона/текста для статуса (бейджи) */
export const STATUS_BADGE: Record<FuelStatus, string> = {
  available: 'bg-ok/10 text-ok',
  low: 'bg-warn/10 text-warn',
  out: 'bg-bad/10 text-bad',
}

/** Цвет пина / индикатора */
export const STATUS_COLOR: Record<FuelStatus, string> = {
  available: '#16a34a',
  low: '#d97706',
  out: '#dc2626',
}

export function formatQueue(minutes: number): string {
  if (minutes <= 0) return 'без очереди'
  return `~${minutes} мин`
}
