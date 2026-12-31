import { BookOpen, Coins, Crown, Lock, Play, Shield, Sparkles, Star, Users, Wrench } from 'lucide-react'
import { useState } from 'react'
import { generateStagePlan, MAX_STAGE, STAGE_UNLOCK_UNIT_MAP, WORLD_REGIONS } from '../data/enemies'
import { UNIT_MAP } from '../data/units'
import type { SaveData } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

interface WorldMapModalProps {
  saveData: SaveData
  onSelectStage: (stage: number) => void
  onOpenDeck: () => void
  onOpenGacha: () => void
  onOpenCodex: () => void
  onDebugAddGold: () => void
  onDebugAddShards: () => void
  onDebugUnlockAll: () => void
}

export function WorldMapModal({
  saveData,
  onSelectStage,
  onOpenDeck,
  onOpenGacha,
  onOpenCodex,
  onDebugAddGold,
  onDebugAddShards,
  onDebugUnlockAll,
}: WorldMapModalProps) {
  const act2Unlocked = saveData.unlockedStages >= 11
  const [selectedAct, setSelectedAct] = useState<1 | 2>(() => (saveData.unlockedStages >= 11 ? 2 : 1))
  const totalStars = Object.values(saveData.stageStars).reduce((sum, s) => sum + s, 0)
  const maxStars = MAX_STAGE * 3
  const visibleRegions = WORLD_REGIONS.filter((r) => r.act === selectedAct)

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
              모험 월드맵 · STAGE 1 ~ {MAX_STAGE}
            </h1>
            <p className="text-[10px] text-slate-300 sm:text-xs">
              {selectedAct === 1
                ? '제1부: 정령 초원에서 화산 협곡까지 · 수호신을 영입하고 ★★★을 모아보세요!'
                : '제2부: 그림자 숲과 천공·오로라 심연 · 우주 성좌 결전장까지 정복하세요!'}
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

          {/* Glowing Purple Star Shards Pill */}
          <div
            className="flex items-center gap-1.5 rounded-xl border border-fuchsia-400/60 bg-fuchsia-950/60 px-2.5 py-1.5 text-xs font-extrabold text-fuchsia-100 shadow-[0_0_12px_rgba(192,132,252,0.35)] sm:text-sm"
            title="보유 별빛 조각 (별빛 소환 가챠 & 성소 축복)"
          >
            <Star className="h-4 w-4 fill-fuchsia-300 text-fuchsia-200 drop-shadow-[0_0_5px_rgba(232,121,249,0.9)]" />
            <span id="worldmap-shards" className="tabular-nums">
              {saveData.starShards.toLocaleString()}
            </span>
          </div>

          {/* Total Stars Pill */}
          <div className="hidden items-center gap-1 rounded-xl border border-yellow-300/40 bg-slate-900/80 px-2.5 py-1.5 text-xs font-extrabold text-yellow-200 lg:flex sm:text-sm">
            <Star className="h-4 w-4 fill-yellow-300 text-yellow-300" />
            <span className="tabular-nums">
              {totalStars} / {maxStars}
            </span>
          </div>

          {/* Starlight Gacha Summon Button */}
          <button
            id="btn-open-gacha"
            type="button"
            onClick={onOpenGacha}
            className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-fuchsia-300/80 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-[0_0_16px_rgba(192,132,252,0.45)] transition hover:brightness-110 active:scale-95 sm:px-4 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-amber-200" />
            <span>별빛 소환</span>
          </button>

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
            <span className="hidden sm:inline">도감 · 축복</span>
          </button>
        </div>
      </header>

      {/* Act 1 / Act 2 Campaign Tab Switcher */}
      <div className="mx-auto mt-2 flex w-full max-w-6xl shrink-0 items-center gap-2">
        <button
          id="btn-act-1"
          type="button"
          onClick={() => setSelectedAct(1)}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition sm:py-2 sm:text-sm ${
            selectedAct === 1
              ? 'border-emerald-300/80 bg-gradient-to-r from-emerald-600/40 to-sky-600/40 text-white shadow-[0_0_16px_rgba(52,211,153,0.3)]'
              : 'border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-slate-500 hover:text-white'
          }`}
        >
          <span>제1부 · 정령 초원과 심연</span>
          <span className="rounded-md bg-black/30 px-1.5 py-0.5 text-[10px] text-emerald-200">
            STAGE 1~10
          </span>
        </button>

        <button
          id="btn-act-2"
          type="button"
          onClick={() => setSelectedAct(2)}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition sm:py-2 sm:text-sm ${
            selectedAct === 2
              ? 'border-fuchsia-300/85 bg-gradient-to-r from-purple-600/45 via-fuchsia-600/35 to-amber-500/35 text-white shadow-[0_0_18px_rgba(192,132,252,0.38)]'
              : 'border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-fuchsia-400/50 hover:text-white'
          }`}
        >
          {!act2Unlocked && <Lock className="h-3.5 w-3.5 text-amber-300" />}
          <span>제2부 · 심연과 천공의 영역</span>
          <span className="rounded-md bg-black/30 px-1.5 py-0.5 text-[10px] text-fuchsia-200">
            STAGE 11~20
          </span>
        </button>
      </div>

      {/* Scrollable 4-Region World Map Body */}
      <div className="game-scroll mx-auto mt-2 min-h-0 w-full max-w-6xl flex-1 overflow-y-auto pr-1">
        {selectedAct === 2 && !act2Unlocked && (
          <div className="mb-2.5 flex items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-amber-950/40 px-3 py-2 text-center text-xs font-bold text-amber-200">
            <Lock className="h-4 w-4 shrink-0 text-amber-300" />
            <span>STAGE 10을 클리어하면 제2부: 심연과 천공의 영역(STAGE 11~20)이 해금됩니다!</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 pb-3 md:grid-cols-2">
          {visibleRegions.map((region) => {
            const globalRegionIdx = WORLD_REGIONS.findIndex((r) => r.id === region.id)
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
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e172a]/70 via-[#12203a]/78 to-[#0e172a]/92" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold sm:text-xs ${region.badgeClass}`}
                      >
                        REGION {globalRegionIdx + 1}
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
                      const isBossStage =
                        stage <= 10
                          ? stage % 2 === 0
                          : stage === 13 || stage === 16 || stage === 19 || stage === 20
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
                            stage === 20 ? 'col-span-2 sm:col-span-3' : ''
                          } ${
                            isUnlocked
                              ? stage === 20
                                ? 'cursor-pointer border-fuchsia-300/80 bg-gradient-to-r from-[#241645]/95 via-[#1b1a42]/95 to-[#2c1646]/95 hover:-translate-y-0.5 hover:border-amber-200 active:scale-[0.98]'
                                : 'cursor-pointer border-amber-300/60 bg-[#182745]/90 hover:-translate-y-0.5 hover:border-amber-200 hover:bg-[#1f3258] active:scale-[0.98]'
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
                                    className={`inline-flex items-center rounded px-1 py-0.5 text-[9px] font-black ${
                                      stage === 20
                                        ? 'bg-fuchsia-500/35 text-fuchsia-100'
                                        : 'bg-rose-500/25 text-rose-200'
                                    }`}
                                  >
                                    <Crown className="mr-0.5 h-2.5 w-2.5" />
                                    {stage === 20 ? 'FINAL BOSS' : 'BOSS'}
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 truncate text-[10px] font-medium text-sky-200/85">
                                [{plan.gimmick.name}]
                                {isBossStage && stage >= 11 ? ` · ${plan.bossName.replace(/ \[.*\]/, '')}` : ''}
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
              const tr = uid ? saveData.unitTranscendence?.[uid] ?? 0 : 0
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
                        <div className="text-[9px] font-extrabold text-amber-300">
                          Lv.{lv}
                          {tr > 0 && <span className="ml-0.5 text-fuchsia-300">★{tr}</span>}
                        </div>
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

        {/* Small Corner Debug / QA Helper Buttons + Discreet Version */}
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <div className="flex flex-wrap items-center justify-end gap-1">
            <button
              id="btn-debug-add-gold"
              type="button"
              onClick={onDebugAddGold}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-600/70 bg-slate-800/80 px-2 py-1 text-[10px] font-bold text-slate-300 transition hover:border-amber-300/60 hover:text-amber-200 active:scale-95"
              title="개발 및 테스트용: 보유 골드 +1000G 추가"
            >
              <Wrench className="h-3 w-3" />
              <span>+1000G</span>
            </button>
            <button
              id="btn-debug-add-shards"
              type="button"
              onClick={onDebugAddShards}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-fuchsia-400/55 bg-fuchsia-950/65 px-2 py-1 text-[10px] font-bold text-fuchsia-200 transition hover:border-fuchsia-300 hover:bg-fuchsia-900/70 active:scale-95"
              title="개발 및 테스트용: 별빛 조각 +3000 추가"
            >
              <Star className="h-3 w-3 fill-fuchsia-300 text-fuchsia-300" />
              <span>별빛 +3000</span>
            </button>
            <button
              id="btn-debug-unlock-all"
              type="button"
              onClick={onDebugUnlockAll}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-amber-400/50 bg-amber-950/60 px-2 py-1 text-[10px] font-bold text-amber-200 transition hover:border-amber-300 hover:bg-amber-900/70 active:scale-95"
              title="개발 및 테스트용: 수호신 10종 & STAGE 1~20 전체 해금 +3000G"
            >
              <Sparkles className="h-3 w-3" />
              <span>전체 해금</span>
            </button>
          </div>
          <span className="select-none font-mono text-[9px] leading-none text-slate-500/70">
            {__APP_VERSION__}
          </span>
        </div>
      </footer>
    </div>
  )
}
