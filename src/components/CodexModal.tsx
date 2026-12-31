import { ArrowUpCircle, Award, ChevronLeft, ChevronRight, Droplets, Heart, Info, Lock, Shield, Sparkles, Star, Swords, X } from 'lucide-react'
import { useState } from 'react'
import { RARITY_STYLES, UNIT_MAP, UNITS } from '../data/units'
import { getShrineUpgradeCost } from '../engine/storage'
import type { SaveData, ShrineUpgrades, UnitId } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

const CODEX_PAGE_SIZE = 5

interface CodexModalProps {
  saveData: SaveData
  onClose: () => void
  onBuyShrine: (key: keyof ShrineUpgrades) => void
}

const SHRINE_ITEMS: Array<{
  key: keyof ShrineUpgrades
  name: string
  unitLabel: string
  perLvAmount: number
  isPercent?: boolean
  icon: typeof Star
  accent: string
  bgGradient: string
  glowShadow: string
}> = [
  {
    key: 'startingManaLv',
    name: '마나 샘 축복',
    unitLabel: '시작 마나',
    perLvAmount: 25,
    icon: Droplets,
    accent: '#38bdf8',
    bgGradient: 'linear-gradient(145deg, rgba(14,116,144,0.55) 0%, rgba(15,23,42,0.92) 100%)',
    glowShadow: '0 0 22px rgba(56, 189, 248, 0.38)',
  },
  {
    key: 'sanctuaryHpLv',
    name: '세계수 성벽',
    unitLabel: '성소 체력',
    perLvAmount: 150,
    icon: Heart,
    accent: '#4ade80',
    bgGradient: 'linear-gradient(145deg, rgba(21,128,61,0.55) 0%, rgba(15,23,42,0.92) 100%)',
    glowShadow: '0 0 22px rgba(74, 222, 128, 0.38)',
  },
  {
    key: 'spiritPowerLv',
    name: '별빛 가호',
    unitLabel: '공격·체력',
    perLvAmount: 6,
    isPercent: true,
    icon: Swords,
    accent: '#fbbf24',
    bgGradient: 'linear-gradient(145deg, rgba(180,83,9,0.55) 0%, rgba(15,23,42,0.92) 100%)',
    glowShadow: '0 0 22px rgba(251, 191, 36, 0.42)',
  },
]

export function CodexModal({ saveData, onClose, onBuyShrine }: CodexModalProps) {
  const [selectedUnitId, setSelectedUnitId] = useState<UnitId | null>(null)
  const [page, setPage] = useState(0)
  const discoveredCount = UNITS.filter((u) => saveData.codex[u.id]?.discovered).length
  const selectedUnit = selectedUnitId ? UNIT_MAP[selectedUnitId] : null
  const totalPages = Math.max(1, Math.ceil(UNITS.length / CODEX_PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const pagedUnits = UNITS.slice(safePage * CODEX_PAGE_SIZE, (safePage + 1) * CODEX_PAGE_SIZE)

  return (
    <div
      id="codex-modal"
      className="safe-shell fixed inset-0 z-50 flex items-center justify-center bg-[#0c1424]/82 p-2 backdrop-blur-xs sm:p-5"
    >
      <div className="animate-modal-pop hud-panel flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-300/20 px-4 py-2.5 sm:px-5 sm:py-4">
          <div>
            <h2 className="font-display text-lg text-amber-100 sm:text-2xl">정령 도감 & 성소 축복</h2>
            <p className="text-[11px] text-slate-300 sm:text-xs">
              수집 현황 {discoveredCount} / {UNITS.length}종 · 카드를 터치하면 상세 정보가 열립니다
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-fuchsia-400/55 bg-fuchsia-950/55 px-2.5 py-1 text-xs font-extrabold text-fuchsia-100 shadow-[0_0_12px_rgba(192,132,252,0.3)] sm:px-3 sm:py-1.5 sm:text-sm">
              <Star className="h-3.5 w-3.5 fill-fuchsia-300 text-fuchsia-200 sm:h-4 sm:w-4" />
              <span className="tabular-nums">{saveData.starShards.toLocaleString()}</span>
            </div>

            <button
              id="btn-close-codex"
              type="button"
              onClick={onClose}
              className="flex cursor-pointer items-center justify-center rounded-xl border border-slate-500/40 bg-[#152035] p-1.5 text-slate-200 hover:border-amber-300/50 sm:p-2"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-3.5 game-scroll sm:p-5">
          {/* Compact 5-Tier Unit Encyclopedia Tiles (5 per page, tap for details) */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-200 sm:text-sm">
              <span className="flex items-center gap-1.5">
                <Shield className="h-4 w-4" />
                <span>정령 & 수호신 도감 (터치하여 상세 보기)</span>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-600 bg-slate-800/90 text-slate-200 transition hover:border-amber-300/60 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPage(idx)}
                      className={`h-7 min-w-[26px] cursor-pointer rounded-lg border px-1.5 text-[11px] font-extrabold transition ${
                        safePage === idx
                          ? 'border-amber-300 bg-amber-500/30 text-amber-100'
                          : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-600 bg-slate-800/90 text-slate-200 transition hover:border-amber-300/60 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-2.5">
              {pagedUnits.map((unit) => {
                const entry = saveData.codex[unit.id] ?? { discovered: false, summonCount: 0 }
                const unlocked = saveData.unlockedUnits.includes(unit.id)
                const transcendence = saveData.unitTranscendence?.[unit.id] ?? 0
                const style = RARITY_STYLES[unit.rarity]

                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => setSelectedUnitId(unit.id)}
                    style={{
                      borderColor: unlocked ? style.borderColor : 'rgba(71,85,105,0.55)',
                    }}
                    className={`group flex cursor-pointer flex-col items-center rounded-2xl border p-2 text-center transition hover:brightness-110 active:scale-95 ${
                      unlocked ? 'bg-[#142036]' : 'bg-slate-950/90'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className={`rounded border px-1.5 py-0.5 text-[9px] font-black ${style.badgeClass}`}>
                        {unit.rarityLabel}
                      </span>
                      {unlocked && transcendence > 0 && (
                        <span className="rounded bg-fuchsia-500/30 px-1 py-0.5 text-[9px] font-black text-fuchsia-200">
                          ★{transcendence}
                        </span>
                      )}
                    </div>

                    <div
                      style={
                        unlocked && unit.rarity !== 'normal'
                          ? { background: style.frameGradient }
                          : undefined
                      }
                      className={`relative mt-1.5 flex h-14 w-14 items-center justify-center rounded-xl border border-white/15 sm:h-16 sm:w-16 ${
                        unlocked
                          ? unit.rarity === 'normal'
                            ? 'bg-[#121c30]/75'
                            : ''
                          : 'bg-[#070b14]'
                      }`}
                    >
                      <div className={!unlocked ? 'brightness-0' : ''}>
                        <UnitPortrait unitId={unit.id} size={52} animated={unlocked && entry.discovered} />
                      </div>
                      {!unlocked && (
                        <Lock className="absolute h-4 w-4 text-slate-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]" />
                      )}
                    </div>

                    <div className="font-display mt-1.5 w-full truncate text-xs text-white sm:text-sm">
                      {unlocked ? unit.name : `${unit.name} (???)`}
                    </div>

                    <div className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-slate-400">
                      <span>
                        {unlocked ? (entry.discovered ? `소환 ${entry.summonCount}회` : '보유 중') : '미획득'}
                      </span>
                      <Info className="h-3 w-3 text-sky-300/75" />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Permanent Star Shard Shrine Upgrades (Icon-centric Medallions + 8-Pip Gauge) */}
          <div className="mt-4 sm:mt-5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-200 sm:text-sm">
              <Sparkles className="h-4 w-4" />
              <span>별조각 영구 축복</span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {SHRINE_ITEMS.map((item) => {
                const lv = saveData.shrine[item.key]
                const cost = getShrineUpgradeCost(item.key, lv)
                const canBuy = cost !== null && saveData.starShards >= cost
                const Icon = item.icon
                const totalBonus = lv * item.perLvAmount
                const suffix = item.isPercent ? '%' : ''

                return (
                  <div
                    key={item.key}
                    style={{
                      background: item.bgGradient,
                      borderColor: lv > 0 ? `${item.accent}88` : 'rgba(148, 163, 184, 0.25)',
                      boxShadow: lv > 0 ? item.glowShadow : 'none',
                    }}
                    className="flex flex-col items-center justify-between rounded-2xl border-2 p-2.5 text-center transition sm:p-3.5"
                  >
                    {/* Glowing Medallion Icon + Level Pill */}
                    <div className="relative flex flex-col items-center">
                      <div
                        style={{
                          borderColor: `${item.accent}aa`,
                          boxShadow: `0 0 18px ${item.accent}55`,
                        }}
                        className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 bg-[#0b1324]/85 sm:h-16 sm:w-16"
                      >
                        <Icon className="h-6 w-6 sm:h-8 sm:w-8" style={{ color: item.accent }} />
                        <span
                          style={{ backgroundColor: item.accent }}
                          className="absolute -right-1.5 -bottom-1 rounded-full px-1.5 py-0.5 text-[9px] font-black leading-none text-slate-950 shadow sm:text-[10px]"
                        >
                          Lv.{lv}
                        </span>
                      </div>

                      <div className="font-display mt-2 text-xs text-white sm:text-base">{item.name}</div>

                      {/* Concise Stat Chip */}
                      <div className="mt-0.5 flex items-center gap-1 text-[10px] font-extrabold sm:text-xs">
                        <span className="text-slate-300">{item.unitLabel}</span>
                        <span style={{ color: item.accent }} className="tabular-nums">
                          +{totalBonus}
                          {suffix}
                        </span>
                        {cost !== null && (
                          <span className="hidden text-[10px] text-slate-400 sm:inline">
                            (→+{totalBonus + item.perLvAmount}
                            {suffix})
                          </span>
                        )}
                      </div>

                      {/* 8-Gem Progress Pips */}
                      <div className="mt-1.5 flex items-center justify-center gap-0.5 sm:gap-1">
                        {Array.from({ length: 8 }).map((_, idx) => {
                          const filled = idx < lv
                          return (
                            <span
                              key={idx}
                              style={{
                                backgroundColor: filled ? item.accent : 'rgba(148,163,184,0.2)',
                                boxShadow: filled ? `0 0 6px ${item.accent}` : 'none',
                              }}
                              className="h-1.5 w-2 rounded-full transition-all sm:h-2 sm:w-2.5"
                            />
                          )
                        })}
                      </div>
                    </div>

                    {/* Juicy Star-Shard Upgrade Button */}
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => onBuyShrine(item.key)}
                      className={`mt-2.5 flex min-h-[32px] w-full items-center justify-center gap-1 rounded-xl border py-1 text-[11px] font-extrabold transition active:scale-95 sm:min-h-[36px] sm:text-xs ${
                        cost === null
                          ? 'border-amber-300/50 bg-amber-500/20 text-amber-200'
                          : canBuy
                            ? 'cursor-pointer border-amber-200 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.45)] hover:brightness-110'
                            : 'cursor-not-allowed border-slate-700 bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      {cost === null ? (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>MAX</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpCircle className="h-3.5 w-3.5 shrink-0" />
                          <span className="tabular-nums">{cost} ★</span>
                        </>
                      )}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Best Records Row */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-amber-300/25 bg-[#142035] p-2.5">
              <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                <Award className="h-3 w-3 text-amber-300" /> 최고 도달 스테이지
              </div>
              <div className="font-display mt-0.5 text-base text-amber-200 sm:text-xl">STAGE {saveData.bestWave}</div>
            </div>
            <div className="rounded-xl border border-amber-300/25 bg-[#142035] p-2.5">
              <div className="text-[10px] font-bold text-slate-400">누적 처치 적</div>
              <div className="font-display mt-0.5 tabular-nums text-base text-sky-200 sm:text-xl">
                {saveData.totalKills.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border border-amber-300/25 bg-[#142035] p-2.5">
              <div className="text-[10px] font-bold text-slate-400">최고 누적 피해량</div>
              <div className="font-display mt-0.5 tabular-nums text-base text-emerald-200 sm:text-xl">
                {saveData.bestDamage.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border border-amber-300/25 bg-[#142035] p-2.5">
              <div className="text-[10px] font-bold text-slate-400">총 도전 횟수</div>
              <div className="font-display mt-0.5 tabular-nums text-base text-rose-200 sm:text-xl">
                {saveData.totalRuns}회
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tap-for-Detail Spirit Modal */}
      {selectedUnit && (() => {
        const unlocked = saveData.unlockedUnits.includes(selectedUnit.id)
        const entry = saveData.codex[selectedUnit.id] ?? { discovered: false, summonCount: 0 }
        const transcendence = saveData.unitTranscendence?.[selectedUnit.id] ?? 0
        const style = RARITY_STYLES[selectedUnit.rarity]
        return (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs"
            onClick={() => setSelectedUnitId(null)}
          >
            <div
              className="animate-modal-pop hud-panel flex max-h-[90dvh] w-full max-w-lg flex-col overflow-y-auto rounded-3xl border-2 p-4 game-scroll sm:p-5 [@media(max-height:500px)]:max-w-xl"
              style={{ borderColor: unlocked ? style.borderColor : 'rgba(100,116,139,0.7)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <div
                  style={
                    unlocked && selectedUnit.rarity !== 'normal'
                      ? { background: style.frameGradient }
                      : undefined
                  }
                  className={`relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/15 ${
                    unlocked
                      ? selectedUnit.rarity === 'normal'
                        ? 'bg-[#121c30]/75'
                        : ''
                      : 'bg-[#070b14]'
                  }`}
                >
                  <div className={!unlocked ? 'brightness-0' : ''}>
                    <UnitPortrait unitId={selectedUnit.id} size={72} animated={unlocked} />
                  </div>
                  {!unlocked && <Lock className="absolute h-5 w-5 text-slate-300" />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] font-black ${style.badgeClass}`}>
                        {selectedUnit.rarityLabel}
                      </span>
                      <h3 className="font-display text-lg text-white sm:text-xl">
                        {unlocked ? selectedUnit.name : `${selectedUnit.name} (???)`}
                      </h3>
                      {unlocked && transcendence > 0 && (
                        <span className="rounded border border-fuchsia-400/60 bg-fuchsia-500/25 px-1.5 py-0.5 text-[10px] font-black text-fuchsia-200">
                          초월 ★{transcendence} (+{transcendence * 5}%)
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedUnitId(null)}
                      className="rounded-lg border border-slate-600 bg-slate-800 p-1 text-slate-300 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs font-bold text-sky-200/85">
                    {unlocked ? `${selectedUnit.roleTag} · ${selectedUnit.title}` : '미획득 수호신'}
                  </p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-400">
                    {unlocked ? (entry.discovered ? `누적 소환 ${entry.summonCount}회` : '보유 중') : selectedUnit.unlockCondition.description}
                  </p>
                </div>
              </div>

              {unlocked ? (
                <>
                  <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 text-xs">
                    <div className="font-bold text-amber-200">특수기: {selectedUnit.specialName}</div>
                    <p className="mt-1 leading-relaxed text-slate-200">{selectedUnit.specialDesc}</p>
                    <p className="mt-1.5 border-t border-white/10 pt-1.5 text-[11px] italic text-slate-400">
                      "{selectedUnit.lore}"
                    </p>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-bold text-slate-200">
                    <span className="rounded-lg bg-white/8 px-2 py-1 text-sky-200">소환 비용 {selectedUnit.cost}</span>
                    <span className="rounded-lg bg-white/8 px-2 py-1 text-emerald-200">기본 체력 {selectedUnit.hp}</span>
                    <span className="rounded-lg bg-white/8 px-2 py-1 text-amber-200">기본 공격 {selectedUnit.atk}</span>
                    <span className="rounded-lg bg-white/8 px-2 py-1 text-rose-200">
                      넉백저항 {Math.round(selectedUnit.knockbackResist * 100)}%
                    </span>
                    {selectedUnit.maxActive !== null && (
                      <span className="rounded-lg bg-amber-400/20 px-2 py-1 text-amber-200">
                        전장 최대 {selectedUnit.maxActive}마리
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-950/30 p-3 text-center text-xs font-bold text-amber-200">
                  <Lock className="mx-auto mb-1 h-4 w-4 text-amber-300" />
                  {selectedUnit.unlockCondition.description}
                </div>
              )}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
