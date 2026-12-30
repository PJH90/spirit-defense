import { BookOpen, Coins, Crown, Lock, Play, Shield, Sparkles, Star, Users, Wrench } from 'lucide-react'
import { generateStagePlan, STAGE_UNLOCK_UNIT_MAP, WORLD_REGIONS } from '../data/enemies'
import { UNIT_MAP } from '../data/units'
import type { SaveData } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

interface WorldMapModalProps {
  saveData: SaveData
  onSelectStage: (stage: number) => void
  onOpenDeck: () => void
  onOpenCodex: () => void
  onDebugUnlockAll: () => void
}

export function WorldMapModal({
  saveData,
  onSelectStage,
  onOpenDeck,
  onOpenCodex,
  onDebugUnlockAll,
}: WorldMapModalProps) {
  const totalStars = Object.values(saveData.stageStars).reduce((sum, s) => sum + s, 0)

  return (
    <div
      id="world-map-screen"
      className="safe-shell fixed inset-0 z-30 flex flex-col overflow-hidden bg-gradient-to-b from-[#0e172a] via-[#13203b] to-[#0c1424] p-2.5 sm:p-4"
    >
      {/* Top World Map Header */}
      <header className="hud-panel mx-auto flex w-full max-w-6xl shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2 sm:px-5 sm:py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/60 bg-amber-500/20 text-amber-200 sm:h-10 sm:w-10">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-base leading-tight text-amber-100 sm:text-xl">
              모험 월드맵 · STAGE 1 ~ 10
            </h1>
            <p className="text-[10px] text-slate-300 sm:text-xs">
              스테이지를 돌파해 새로운 수호신을 영입하고 ★★★을 모아보세요!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Gold Pill */}
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-300/45 bg-amber-950/50 px-2.5 py-1.5 text-xs font-extrabold text-amber-200 sm:text-sm">
            <Coins className="h-4 w-4 text-amber-300" />
            <span id="worldmap-gold" className="tabular-nums">
              {saveData.gold.toLocaleString()} G
            </span>
          </div>

          {/* Total Stars Pill */}
          <div className="flex items-center gap-1 rounded-xl border border-yellow-300/40 bg-slate-900/80 px-2.5 py-1.5 text-xs font-extrabold text-yellow-200 sm:text-sm">
            <Star className="h-4 w-4 fill-yellow-300 text-yellow-300" />
            <span className="tabular-nums">{totalStars} / 30</span>
          </div>

          {/* Deck & Level Up Button */}
          <button
            id="btn-open-deck"
            type="button"
            onClick={onOpenDeck}
            className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-sky-300/65 bg-gradient-to-r from-sky-600/80 to-indigo-600/80 px-3 py-1.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 active:scale-95 sm:px-4 sm:text-sm"
          >
            <Users className="h-4 w-4" />
            <span>수호신 관리 · 덱 ({saveData.equippedDeck.length}/5)</span>
          </button>

          {/* Codex & Shards Button */}
          <button
            id="btn-worldmap-codex"
            type="button"
            onClick={onOpenCodex}
            className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300/40 bg-[#1a2844] px-3 py-1.5 text-xs font-bold text-amber-100 transition hover:bg-[#23365b] active:scale-95 sm:text-sm"
          >
            <BookOpen className="h-4 w-4 text-amber-300" />
            <span className="hidden sm:inline">도감 · 별조각</span>
          </button>
        </div>
      </header>

      {/* Scrollable 4-Region World Map Body */}
      <div className="game-scroll mx-auto mt-2.5 min-h-0 w-full max-w-6xl flex-1 overflow-y-auto pr-1">
        <div className="grid grid-cols-1 gap-3 pb-3 md:grid-cols-2">
          {WORLD_REGIONS.map((region, rIdx) => {
            const regionUnlocked = region.stages.some((s) => s <= saveData.unlockedStages)
            return (
              <section
                key={region.id}
                className="relative overflow-hidden rounded-2xl border border-amber-200/25 bg-[#15223b]/95 p-3 shadow-lg sm:p-4"
              >
                {/* Atmospheric Region Backdrop */}
                <img
                  src={region.bgImage.startsWith('/') ? `${import.meta.env.BASE_URL}${region.bgImage.slice(1)}` : region.bgImage}
                  alt={region.name}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e172a]/70 via-[#12203a]/78 to-[#0e172a]/92" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold sm:text-xs ${region.badgeClass}`}
                      >
                        REGION {rIdx + 1}
                      </span>
                      <h2 className="font-display text-base text-white sm:text-lg">{region.name}</h2>
                    </div>
                    {!regionUnlocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                        <Lock className="h-3 w-3" /> 잠김
                      </span>
                    )}
                  </div>

                  {/* Stage Nodes Row */}
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {region.stages.map((stage) => {
                      const isUnlocked = stage <= saveData.unlockedStages
                      const stars = saveData.stageStars[stage] ?? 0
                      const isBossStage = stage % 2 === 0
                      const unlockUnitId = STAGE_UNLOCK_UNIT_MAP[stage]
                      const unlockUnit = unlockUnitId ? UNIT_MAP[unlockUnitId] : null
                      const alreadyHasUnit = unlockUnitId ? saveData.unlockedUnits.includes(unlockUnitId) : false
                      const plan = generateStagePlan(stage)

                      return (
                        <button
                          key={stage}
                          id={`stage-node-${stage}`}
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => onSelectStage(stage)}
                          className={`group relative flex flex-col justify-between rounded-xl border-2 p-2.5 text-left transition ${
                            isUnlocked
                              ? 'cursor-pointer border-amber-300/60 bg-[#182745]/90 hover:-translate-y-0.5 hover:border-amber-200 hover:bg-[#1f3258] active:scale-[0.98]'
                              : 'cursor-not-allowed border-slate-700/60 bg-slate-900/75 opacity-65'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <div className="flex items-center gap-1">
                                <span className="font-display text-sm text-amber-100 sm:text-base">
                                  STAGE {stage}
                                </span>
                                {isBossStage && (
                                  <span
                                    title="보스 출격 스테이지"
                                    className="inline-flex items-center rounded bg-rose-500/25 px-1 py-0.5 text-[9px] font-black text-rose-200"
                                  >
                                    <Crown className="mr-0.5 h-2.5 w-2.5" />
                                    BOSS
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 truncate text-[10px] font-medium text-sky-200/85">
                                [{plan.gimmick.name}]
                              </div>
                            </div>

                            {!isUnlocked ? (
                              <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                            ) : (
                              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white shadow transition group-hover:scale-110">
                                <Play className="h-3 w-3 fill-white" />
                              </span>
                            )}
                          </div>

                          {/* Unlockable Guardian Badge (if applicable) */}
                          {unlockUnit && (
                            <div
                              className={`mt-2 flex items-center gap-1.5 rounded-lg border px-1.5 py-1 ${
                                alreadyHasUnit
                                  ? 'border-emerald-400/40 bg-emerald-950/40'
                                  : 'border-amber-300/50 bg-amber-950/45'
                              }`}
                            >
                              <div className={!alreadyHasUnit && !isUnlocked ? 'brightness-0 invert-[0.12]' : ''}>
                                <UnitPortrait unitId={unlockUnit.id} size={24} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[9px] font-bold text-amber-100">
                                  {unlockUnit.name}
                                </div>
                                <div className="text-[8px] font-semibold text-amber-300/90">
                                  {alreadyHasUnit ? '합류 완료' : '첫 클리어 해금!'}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* 3-Star Row */}
                          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-1.5">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((idx) => (
                                <Star
                                  key={idx}
                                  className={`h-3.5 w-3.5 ${
                                    idx <= stars
                                      ? 'fill-yellow-300 text-yellow-300'
                                      : 'fill-slate-800 text-slate-600'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-[9px] font-bold text-slate-300">
                              {stars > 0 ? '재도전' : isUnlocked ? '도전 가능' : '잠김'}
                            </span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </section>
            )
          })}
        </div>
      </div>

      {/* Bottom Equipped Deck Strip + Debug Test Unlock Button */}
      <footer className="hud-panel mx-auto mt-1 flex w-full max-w-6xl shrink-0 items-center justify-between gap-2 rounded-2xl px-3 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-sky-200 sm:text-xs">
            <Shield className="h-3.5 w-3.5 text-sky-300" />
            출격 덱:
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 5 }).map((_, idx) => {
              const uid = saveData.equippedDeck[idx]
              const unit = uid ? UNIT_MAP[uid] : null
              const lv = uid ? saveData.unitLevels[uid] ?? 1 : 1
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={onOpenDeck}
                  className="flex h-10 items-center gap-1 rounded-xl border border-amber-300/30 bg-[#121e33] px-2 transition hover:border-amber-200/70"
                >
                  {unit ? (
                    <>
                      <UnitPortrait unitId={unit.id} size={28} />
                      <div className="hidden text-left sm:block">
                        <div className="text-[10px] font-bold leading-tight text-white">{unit.name}</div>
                        <div className="text-[9px] font-extrabold text-amber-300">Lv.{lv}</div>
                      </div>
                    </>
                  ) : (
                    <span className="px-1 text-[10px] font-bold text-slate-500">빈 슬롯</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Small Corner Debug / QA Helper Button + Discreet Version */}
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <button
            id="btn-debug-unlock-all"
            type="button"
            onClick={onDebugUnlockAll}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-600/70 bg-slate-800/80 px-2 py-1 text-[10px] font-bold text-slate-300 transition hover:border-amber-300/60 hover:text-amber-200 active:scale-95"
            title="개발 및 테스트용: 보유 골드 +1000G 추가"
          >
            <Wrench className="h-3 w-3" />
            <span>테스트용: 골드 +1000G</span>
          </button>
          <span className="select-none font-mono text-[9px] leading-none text-slate-500/70">
            {__APP_VERSION__}
          </span>
        </div>
      </footer>
    </div>
  )
}
