import { useState } from 'react'
import { ArrowRight, BarChart3, MapPin, Megaphone } from 'lucide-react'
import { useStore } from '../store/useStore'

const SLIDES = [
  {
    icon: MapPin,
    title: 'Топливо на карте в реальном времени',
    text: 'Где есть бензин и дизель, какие цены, лимиты и очереди — по всей Москве и области.',
  },
  {
    icon: Megaphone,
    title: 'Сообщайте — помогайте другим',
    text: 'Заправились? Отметьте за 5 секунд, что и почём было. Каждый репорт мгновенно обновляет карту для тысяч водителей.',
  },
  {
    icon: BarChart3,
    title: 'Аналитика дефицита',
    text: 'Динамика цен, доступность по районам, средние очереди. Данные, которые нужны водителям сегодня и бизнесу завтра.',
  },
]

export function Onboarding() {
  const complete = useStore((s) => s.completeOnboarding)
  const [i, setI] = useState(0)
  const slide = SLIDES[i]
  const Icon = slide.icon
  const last = i === SLIDES.length - 1

  return (
    <div className="fixed inset-0 z-[2000] flex flex-col bg-canvas">
      <div className="flex items-center justify-between px-5 pt-5">
        <div className="flex items-baseline gap-1.5">
          <span aria-hidden>‖</span>
          <span className="font-display text-[14px] font-semibold tracking-[0.05em] text-ink">
            ТОПЛИВО-РАДАР
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ash px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-driftwood">
          <span className="h-1.5 w-1.5 rounded-full bg-ink" />
          DEMO
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div
          key={i}
          className="mb-9 grid h-20 w-20 place-items-center rounded-3xl border border-ash bg-sand text-ink animate-pop"
        >
          <Icon size={36} strokeWidth={1.5} />
        </div>
        <h1 className="mb-3 max-w-sm font-display text-[32px] font-light leading-[1.1] tracking-[-0.02em] text-ink">
          {slide.title}
        </h1>
        <p className="max-w-sm text-[16px] leading-relaxed text-driftwood">{slide.text}</p>
      </div>

      <div className="px-6 pb-12">
        <div className="mb-6 flex justify-center gap-1.5">
          {SLIDES.map((_, idx) => (
            <span
              key={idx}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: idx === i ? 24 : 8,
                background: idx === i ? '#000' : '#e5e5e5',
              }}
            />
          ))}
        </div>

        <div className="mx-auto flex max-w-sm items-center justify-between gap-3">
          <button
            onClick={complete}
            className="text-[15px] font-medium text-driftwood transition hover:text-ink"
          >
            Пропустить
          </button>
          <button
            onClick={() => (last ? complete() : setI(i + 1))}
            className="flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[15px] font-medium text-white transition hover:opacity-90"
          >
            {last ? 'Начать' : 'Далее'}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
