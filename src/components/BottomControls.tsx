import { ArrowUpCircle, Droplets, Lock, Sparkles } from 'lucide-react'
import { MANA_SPRING_LEVELS, RARITY_STYLES, UNIT_MAP } from '../data/units'
import type { HudSnapshot, UnitId } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

interface BottomControlsProps {
  hud: HudSnapshot
  equippedDeck: UnitId[]
  unitLevels: Record<UnitId, number>
  onSummon: (unitId: UnitId) => void
  onUpgradeMana: () => void
}

export function BottomControls({
  hud,
  equippedDeck,
  unitLevels,
  onSummon,
  onUpgradeMana,
}: BottomControlsProps) {
  const manaPct = Math.max(0, Math.min(100, (hud.mana / Math.max(1, hud.maxMana)) * 100))
  const canUpgradeMana =
    hud.phase === 'playing' &&
    !hud.isPaused &&
    hud.manaUpgradeCost !== null &&
    hud.mana >= hud.manaUpgradeCost

  const hintUnitMap: Partial<Record<number, UnitId>> = {
    1: 'lightning_fox',
    3: 'galaxy_whale',
    4: 'time_goddess',
  }
  const gatedUnit = hintUnitMap[hud.manaLevel]
  const safeManaHint =
    gatedUnit && !equippedDeck.includes(gatedUnit) ? '마나 최대치·회복량 증가' : hud.manaNextHint

  return (
    <section className="short-bottom-wrap relative z-20 w-full shrink-0 px-2.5 pt-1 pb-[max(0.625rem,env(safe-area-inset-bottom,0px))] sm:px-4">
      <div className="short-bottom-panel hud-panel mx-auto flex max-w-[1360px] flex-row items-stretch gap-2 rounded-2xl p-2 sm:gap-2.5 sm:p-2.5">
        {/* Left: Touch-optimized Mana Spring Gauge + Upgrade Button */}
        <div className="short-mana-box flex w-[184px] shrink-0 flex-col justify-between gap-1.5 rounded-xl border border-sky-400/35 bg-[#142036] p-2 sm:w-[224px] sm:p-2.5 lg:w-[258px]">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="flex items-center gap-1 text-[10px] font-bold text-sky-200 sm:text-xs">
                <Droplets className="h-3 w-3 fill-sky-400 text-sky-300 sm:h-3.5 sm:w-3.5" />
                <span className="short-hide">마나 샘 </span>Lv.{hud.manaLevel}
              </span>
              <span className="tabular-nums text-[10px] font-bold text-emerald-300 sm:text-[11px]">
                +{hud.manaRegen}/s
              </span>
            </div>

            <div className="mt-0.5 flex items-baseline justify-between sm:mt-1">
              <span className="short-mana-value font-display tabular-nums text-base leading-none text-white sm:text-xl lg:text-2xl">
                {hud.mana.toLocaleString()}
              </span>
              <span className="tabular-nums text-[10px] font-medium text-sky-200/75 sm:text-xs">
                / {hud.maxMana.toLocaleString()}
              </span>
            </div>

            <div className="short-mana-bar mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-900 sm:h-2.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-300 to-amber-200 transition-all duration-100"
                style={{ width: `${manaPct}%` }}
              />
            </div>
          </div>

          <button
            id="btn-mana-upgrade"
            type="button"
            onClick={onUpgradeMana}
            disabled={!canUpgradeMana}
            className={`short-mana-btn group relative flex min-h-[40px] w-full flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition active:scale-95 sm:min-h-[46px] sm:px-3 sm:py-2 ${
              hud.manaUpgradeCost === null
                ? 'border-amber-300/40 bg-amber-500/15 text-amber-200'
                : canUpgradeMana
                  ? 'cursor-pointer border-sky-300 bg-gradient-to-b from-sky-500 to-blue-700 text-white shadow-[0_0_16px_rgba(56,189,248,0.45)] hover:brightness-110'
                  : 'cursor-not-allowed border-slate-600/50 bg-slate-800/80 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-1 text-[10px] font-extrabold leading-tight sm:gap-1.5 sm:text-xs lg:text-sm">
              <ArrowUpCircle className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
              <span className="truncate">
                {hud.manaUpgradeCost === null ? 'MAX' : (
                  <>
                    <span className="short-hide">마나 샘 </span>업그레이드
                    <span className="hidden [@media(max-height:500px)]:inline"> ({hud.manaUpgradeCost})</span>
                  </>
                )}
              </span>
              <kbd className="web-only-kbd items-center justify-center rounded border border-sky-200/35 bg-black/35 px-1 py-0.5 text-[9px] font-black leading-none text-sky-100">
                Q
              </kbd>
            </div>
            {hud.manaUpgradeCost !== null ? (
              <div className="short-hide mt-0.5 flex items-center gap-1 text-[10px] font-bold leading-none sm:text-[11px]">
                <span className="tabular-nums text-amber-200">비용 {hud.manaUpgradeCost.toLocaleString()}</span>
                {safeManaHint && (
                  <span className="hidden truncate text-sky-100/90 lg:inline">· {safeManaHint}</span>
                )}
              </div>
            ) : (
              <div className="short-hide mt-0.5 text-[10px] font-medium text-amber-200/80">최고 단계 달성!</div>
            )}
          </button>
        </div>

        {/* Right: 5 Wide Touch-Friendly Equipped Deck Summon Slots */}
        <div className="grid flex-1 grid-cols-5 gap-1.5 sm:gap-2">
          {Array.from({ length: 5 }).map((_, slotIdx) => {
            const unitId = equippedDeck[slotIdx]
            if (!unitId || !UNIT_MAP[unitId]) {
              return (
                <div
                  key={`empty-${slotIdx}`}
                  className="short-summon-card flex min-h-[88px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/70 bg-slate-900/50 px-1 py-1.5 text-center sm:min-h-[116px]"
                >
                  <Lock className="h-4 w-4 text-slate-600" />
                  <span className="mt-1 text-[10px] font-bold text-slate-500">빈 슬롯</span>
                </div>
              )
            }

            const unit = UNIT_MAP[unitId]
            const unitLv = unitLevels[unitId] ?? 1
            const style = RARITY_STYLES[unit.rarity]
            const cost = hud.unitCosts[unit.id]
            const cd = hud.unitCooldowns[unit.id]
            const maxCd = hud.unitMaxCooldowns[unit.id]
            const cdPct = maxCd > 0 ? Math.min(100, (cd / maxCd) * 100) : 0
            const activeCount = hud.unitActiveCounts[unit.id] ?? 0
            const isAtPopCap = unit.maxActive !== null && activeCount >= unit.maxActive

            const needsHigherMaxMana = cost > hud.maxMana
            const requiredSpringLv = MANA_SPRING_LEVELS.find((l) => l.maxMana >= cost)?.level ?? 5
            const isAffordable =
              !isAtPopCap && hud.mana >= cost && cd <= 0 && hud.phase === 'playing' && !hud.isPaused
            const isHighTier = unit.rarity === 'usr' || unit.rarity === 'legendary'

            return (
              <button
                key={unit.id}
                id={`btn-summon-${unit.id}`}
                type="button"
                onClick={() => onSummon(unit.id)}
                disabled={!isAffordable}
                style={{
                  background: style.frameGradient,
                  borderColor: isAtPopCap
                    ? 'rgba(251, 191, 36, 0.55)'
                    : isAffordable
                      ? style.borderColor
                      : 'rgba(148, 163, 184, 0.28)',
                  boxShadow: isAffordable ? `0 0 16px ${style.glowColor}` : 'none',
                }}
                className={`short-summon-card group relative flex min-h-[88px] flex-col items-center justify-between overflow-hidden rounded-xl border-2 px-1 py-1.5 text-center transition-all duration-150 sm:min-h-[116px] sm:px-2 sm:py-2 ${
                  isAffordable
                    ? 'cursor-pointer hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-95'
                    : 'cursor-not-allowed opacity-75 saturate-[0.65]'
                }`}
                title={`${unit.name} Lv.${unitLv} (${unit.rarityLabel}${unit.maxActive !== null ? ` · 전장 최대 ${unit.maxActive}마리` : ''}) - ${unit.specialName}: ${unit.specialDesc}`}
              >
                {/* High-tier shimmering highlight sweep when ready! */}
                {isAffordable && isHighTier && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="animate-shimmer h-full w-1/3 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent" />
                  </div>
                )}

                {/* Top Row: Rarity + Level Badge & Pop Cap / Hotkey */}
                <div className="relative z-10 flex w-full items-center justify-between gap-0.5">
                  <div className="flex items-center gap-0.5">
                    <span
                      className={`rounded border px-1 py-0.5 text-[9px] font-black leading-none tracking-tight sm:px-1.5 sm:text-[10px] ${style.badgeClass}`}
                    >
                      {unit.rarityShort}
                    </span>
                    <span className="rounded bg-black/40 px-1 py-0.5 text-[9px] font-extrabold text-amber-200 leading-none">
                      Lv.{unitLv}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {unit.maxActive !== null && (
                      <span
                        className={`rounded px-1 py-0.5 text-[9px] font-extrabold tabular-nums leading-none sm:text-[10px] ${
                          isAtPopCap ? 'bg-amber-400/30 text-amber-100' : 'bg-black/35 text-slate-200'
                        }`}
                      >
                        {activeCount}/{unit.maxActive}
                      </span>
                    )}
                    <kbd className="web-only-kbd items-center justify-center rounded border border-white/20 bg-black/40 px-1 py-0.5 text-[9px] font-black leading-none text-amber-200">
                      {slotIdx + 1}
                    </kbd>
                  </div>
                </div>

                {/* Center: Live SD Unit Portrait */}
                <div className="relative z-10 flex items-center justify-center">
                  <UnitPortrait
                    unitId={unit.id}
                    size={52}
                    className="short-portrait transition-transform duration-200 group-hover:scale-105"
                  />
                  {isHighTier && (
                    <Sparkles className="short-hide pointer-events-none absolute -top-0.5 -right-1 h-3.5 w-3.5 text-amber-200" />
                  )}
                </div>

                {/* Unit Name & Role (hidden on ultra-compact mobile landscape to maximize battlefield) */}
                <div className="short-hide relative z-10 w-full">
                  <div className="font-display truncate text-[11px] leading-tight text-white sm:text-xs lg:text-sm">
                    {unit.name}
                  </div>
                  <div className="mt-0.5 hidden truncate text-[10px] font-medium text-slate-200/80 lg:block">
                    {unit.roleTag}
                  </div>
                </div>

                {/* Cost / Cap Pill */}
                <div className="relative z-10 mt-0.5 flex w-full items-center justify-center gap-1 rounded-lg bg-black/35 py-0.5 text-[11px] font-extrabold sm:mt-1 sm:py-1 sm:text-xs">
                  {isAtPopCap ? (
                    <span className="tabular-nums text-[10px] font-black text-amber-300 sm:text-[11px]">
                      MAX ({activeCount}/{unit.maxActive})
                    </span>
                  ) : needsHigherMaxMana ? (
                    <span className="text-[9px] text-amber-300 sm:text-[10px]">샘 Lv.{requiredSpringLv} 필요</span>
                  ) : (
                    <>
                      <Droplets className="h-2.5 w-2.5 fill-sky-300 text-sky-300 sm:h-3 sm:w-3" />
                      <span className={`tabular-nums ${hud.mana >= cost ? 'text-amber-200' : 'text-rose-300'}`}>
                        {cost.toLocaleString()}
                      </span>
                    </>
                  )}
                </div>

                {/* Population Cap Reached Stamp Overlay */}
                {isAtPopCap && (
                  <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-slate-950/50">
                    <span className="rounded-lg border border-amber-300/80 bg-amber-950/90 px-1.5 py-0.5 font-display text-[11px] tracking-wide text-amber-200 shadow-lg sm:px-2 sm:py-1 sm:text-sm">
                      MAX ({activeCount}/{unit.maxActive})
                    </span>
                  </div>
                )}

                {/* Cooldown Curtain Sweep */}
                {!isAtPopCap && cd > 0 && (
                  <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-slate-950/55">
                    <div
                      className="absolute right-0 bottom-0 left-0 bg-slate-950/65 transition-all duration-75"
                      style={{ height: `${cdPct}%` }}
                    />
                    <span className="font-display relative z-10 tabular-nums text-base text-white drop-shadow sm:text-lg">
                      {cd.toFixed(1)}s
                    </span>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
