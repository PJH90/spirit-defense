import { Crown, Sparkles } from 'lucide-react'
import type { SummonBannerEvent } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

interface SummonBannerProps {
  event: SummonBannerEvent | null
}

export function SummonBanner({ event }: SummonBannerProps) {
  if (!event) return null
  const isLegendary = event.rarity === 'legendary'

  return (
    <div
      key={event.id}
      id="high-tier-summon-banner"
      className="pointer-events-none absolute top-4 right-0 left-0 z-30 flex justify-center px-4"
    >
      <div
        className={`animate-banner relative flex max-w-xl items-center gap-3.5 overflow-hidden rounded-2xl border-2 px-5 py-2.5 shadow-2xl ${
          isLegendary
            ? 'border-amber-200 bg-gradient-to-r from-[#5a3410]/95 via-[#7d4916]/95 to-[#3d2057]/95 shadow-[0_0_40px_rgba(253,224,71,0.65)]'
            : 'border-amber-300 bg-gradient-to-r from-[#163161]/95 via-[#1e4d8c]/95 to-[#332766]/95 shadow-[0_0_36px_rgba(96,165,250,0.65)]'
        }`}
      >
        {/* Golden Shimmer Sweep */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-shimmer h-full w-1/3 bg-gradient-to-r from-transparent via-amber-100/35 to-transparent" />
        </div>

        {/* Animated SD Guardian Portrait */}
        <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-amber-200/70 bg-black/25">
          <UnitPortrait unitId={event.unitId} size={62} animated />
        </div>

        {/* Banner Text */}
        <div className="relative z-10 min-w-0">
          <div className="flex items-center gap-1.5">
            {isLegendary ? (
              <Crown className="h-3.5 w-3.5 fill-amber-300 text-amber-200" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            )}
            <span className="rounded-md bg-amber-300/25 px-2 py-0.5 text-[11px] font-black tracking-wide text-amber-100">
              {isLegendary ? '전설 소환!' : '울트라레어 소환!'}
            </span>
            <span className="text-[11px] font-bold text-amber-100/80">{event.unitTitle}</span>
          </div>

          <div className="font-display mt-0.5 flex items-baseline gap-2 text-lg text-white drop-shadow sm:text-2xl">
            <span>{event.unitName}</span>
            <span className="rounded-md bg-black/30 px-2 py-0.5 font-sans text-xs font-bold text-amber-200">
              {event.specialName}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
