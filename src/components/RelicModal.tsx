import {
  Coins,
  Copy,
  Crosshair,
  Crown,
  Droplets,
  Flame,
  Heart,
  Hexagon,
  Hourglass,
  Music,
  Shield,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  Waves,
  Wind,
  Zap,
} from 'lucide-react'
import type { ActiveRelic, RelicDef } from '../types/game'

interface RelicModalProps {
  waveCleared: number
  choices: RelicDef[]
  activeRelics: ActiveRelic[]
  onSelect: (relicId: string) => void
}

const ICON_MAP: Record<string, typeof Sparkles> = {
  Droplets,
  Sparkles,
  Coins,
  Wind,
  Sun,
  Crosshair,
  Crown,
  Shield,
  Heart,
  Flame,
  Hexagon,
  Zap,
  Waves,
  Hourglass,
  Copy,
  Snowflake,
  Star,
  Music,
}

const CATEGORY_LABELS: Record<RelicDef['category'], string> = {
  mana: '마나 축복',
  offense: '공격 강화',
  defense: '성소 · 방어',
  special: '특수 시너지',
}

const RARITY_BADGE: Record<RelicDef['rarity'], { label: string; cls: string }> = {
  common: { label: '고대 유물', cls: 'bg-sky-900/15 text-sky-900 border-sky-700/30' },
  rare: { label: '희귀 유물', cls: 'bg-emerald-900/15 text-emerald-900 border-emerald-700/35' },
  epic: { label: '전설 유물', cls: 'bg-amber-600/20 text-amber-950 border-amber-700/45' },
}

export function RelicModal({ waveCleared, choices, activeRelics, onSelect }: RelicModalProps) {
  const stackMap = new Map(activeRelics.map((r) => [r.id, r.stacks]))

  return (
    <div
      id="relic-selection-modal"
      className="safe-shell fixed inset-0 z-40 flex items-center justify-center bg-[#0d1526]/78 p-2 backdrop-blur-xs sm:p-4"
    >
      <div className="short-relic-modal animate-modal-pop hud-panel max-h-[96dvh] w-full max-w-3xl overflow-y-auto rounded-3xl p-4 game-scroll sm:p-6">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/15 px-3 py-0.5 text-[11px] font-bold text-amber-200 sm:py-1 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            <span>STAGE {waveCleared} 어둠의 문 파괴!</span>
          </div>
          <h2 className="font-display mt-1.5 text-xl text-amber-100 sm:mt-2 sm:text-3xl">
            고대 정령 유물 1종을 선택하세요
          </h2>
          <p className="short-hide mt-1 text-xs text-slate-300 sm:text-sm">
            보유 유물은 다음 스테이지로 그대로 이어지며, 전장과 마나 샘은 Lv.1로 새롭게 초기화됩니다!
          </p>
        </div>

        {/* 3 Relic Choice Cards (always 3 columns in landscape!) */}
        <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-3.5">
          {choices.map((relic) => {
            const Icon = ICON_MAP[relic.icon] ?? Sparkles
            const owned = stackMap.get(relic.id) ?? 0
            const rBadge = RARITY_BADGE[relic.rarity]

            return (
              <button
                key={relic.id}
                id={`btn-relic-${relic.id}`}
                type="button"
                onClick={() => onSelect(relic.id)}
                className="short-relic-card parchment-card group flex cursor-pointer flex-col items-start justify-between rounded-2xl p-3 text-left transition-all duration-200 hover:-translate-y-1 hover:border-amber-400 hover:shadow-[0_14px_34px_rgba(250,204,21,0.28)] active:scale-[0.98] sm:p-4"
              >
                <div className="w-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold sm:px-2 sm:text-[11px] ${rBadge.cls}`}>
                      {rBadge.label}
                    </span>
                    <span className="truncate text-[10px] font-bold text-amber-900/70 sm:text-[11px]">
                      {owned > 0 ? `Lv.${owned} → Lv.${owned + 1}` : CATEGORY_LABELS[relic.category]}
                    </span>
                  </div>

                  {/* Icon Medallion */}
                  <div className="mt-2 flex items-center gap-2 sm:mt-3 sm:gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-amber-700/25 shadow-inner transition-transform group-hover:scale-110 sm:h-12 sm:w-12"
                      style={{ backgroundColor: `${relic.accent}26` }}
                    >
                      <Icon className="h-4 w-4 sm:h-6 sm:w-6" style={{ color: relic.accent }} />
                    </div>
                    <h3 className="font-display text-sm leading-snug text-[#2b1f10] sm:text-lg">{relic.name}</h3>
                  </div>

                  {/* Concrete Stat Effect */}
                  <div className="mt-2 rounded-xl bg-amber-900/10 px-2 py-1.5 text-[11px] font-extrabold text-[#7a3f06] sm:mt-3 sm:px-2.5 sm:py-2 sm:text-xs">
                    {relic.shortEffect}
                  </div>

                  <p className="short-hide mt-2 text-xs leading-relaxed text-[#5c4a36]">{relic.description}</p>
                </div>

                <div className="mt-2.5 w-full rounded-xl bg-[#253657] py-1.5 text-center text-[11px] font-bold text-amber-100 transition group-hover:bg-[#b45309] group-hover:text-white sm:mt-4 sm:py-2 sm:text-xs">
                  선택하기
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
