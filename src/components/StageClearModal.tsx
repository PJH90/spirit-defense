import { ArrowRight, CheckCircle2, Coins, Crown, Map, RotateCcw, Sparkles, Star, Trophy, Users, XCircle } from 'lucide-react'
import { useState } from 'react'
import { MAX_STAGE } from '../data/enemies'
import { UNIT_MAP } from '../data/units'
import type { StageClearResult } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

interface StageClearModalProps {
  result: StageClearResult
  onNextStage: (nextStage: number) => void
  onRetryStage: (stage: number) => void
  onOpenWorldMap: () => void
  onOpenDeck: () => void
}

export function StageClearModal({
  result,
  onNextStage,
  onRetryStage,
  onOpenWorldMap,
  onOpenDeck,
}: StageClearModalProps) {
  const [unlockIdx, setUnlockIdx] = useState(0)
  const [finaleDismissed, setFinaleDismissed] = useState(false)
  const showingUnlockFanfare = unlockIdx < result.newlyUnlockedUnits.length
  const currentUnlockId = showingUnlockFanfare ? result.newlyUnlockedUnits[unlockIdx] : null
  const currentUnlockUnit = currentUnlockId ? UNIT_MAP[currentUnlockId] : null

  // Stage 20 Act 2 Finale Grand Celebration Popup!
  if (result.stage === MAX_STAGE && !finaleDismissed && !showingUnlockFanfare) {
    return (
      <div
        id="act2-finale-celebration"
        className="safe-shell fixed inset-0 z-50 flex items-center justify-center bg-[#090d1f]/92 p-2.5 backdrop-blur-sm sm:p-4"
      >
        <div className="animate-modal-pop hud-panel relative flex max-h-[94dvh] w-full max-w-lg flex-col items-center overflow-y-auto rounded-3xl border-2 border-fuchsia-300/85 bg-gradient-to-b from-[#1f133b]/95 via-[#151835]/95 to-[#10182d]/95 p-5 text-center shadow-[0_0_65px_rgba(192,132,252,0.5)] game-scroll sm:p-7">
          <div
            className="pointer-events-none absolute top-4 h-40 w-40 animate-spin rounded-full border-4 border-dashed border-amber-300/40"
            style={{ animationDuration: '16s' }}
          />
          <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-200 bg-gradient-to-b from-amber-400/35 to-fuchsia-500/35 shadow-[0_0_32px_rgba(253,224,71,0.55)]">
            <Trophy className="h-10 w-10 text-amber-200 drop-shadow" />
          </div>

          <div className="relative z-10 mt-3 inline-flex items-center gap-1.5 rounded-full border border-fuchsia-300/70 bg-fuchsia-500/25 px-3 py-0.5 text-[11px] font-extrabold text-fuchsia-100">
            <Crown className="h-3.5 w-3.5 text-amber-300" />
            <span>제2부: 심연과 천공의 영역 완결!</span>
          </div>

          <h2 className="font-display relative z-10 mt-2 text-2xl text-amber-100 drop-shadow sm:text-3xl">
            STAGE 20 최종 완결 축하합니다!
          </h2>
          <p className="relative z-10 mt-1.5 max-w-md text-xs leading-relaxed text-slate-200 sm:text-sm">
            우주 성좌 결전장에서 <strong className="text-fuchsia-200">차원 파괴자 오메가</strong>를 격파하고,
            10명의 쪼꼬미 수호신과 함께 심연과 천공의 영역에 평화를 되찾았습니다!
          </p>

          <div className="relative z-10 mt-4 grid w-full grid-cols-2 gap-2.5">
            <div className="flex flex-col items-center rounded-2xl border border-amber-300/60 bg-amber-950/45 px-3 py-2.5">
              <div className="flex items-center gap-1 text-[11px] font-bold text-amber-200">
                <Coins className="h-4 w-4 text-amber-300" />
                <span>완결 특별 골드 보상</span>
              </div>
              <div className="font-display mt-0.5 text-xl text-amber-200 sm:text-2xl">
                +{result.goldEarned.toLocaleString()} G
              </div>
            </div>
            <div className="flex flex-col items-center rounded-2xl border border-fuchsia-300/60 bg-fuchsia-950/45 px-3 py-2.5">
              <div className="flex items-center gap-1 text-[11px] font-bold text-fuchsia-200">
                <Sparkles className="h-4 w-4 text-fuchsia-300" />
                <span>우주 별조각 보석</span>
              </div>
              <div className="font-display mt-0.5 text-xl text-fuchsia-100 sm:text-2xl">
                +{result.shardsEarned.toLocaleString()} ★
              </div>
            </div>
          </div>

          <button
            id="btn-confirm-act2-finale"
            type="button"
            onClick={() => setFinaleDismissed(true)}
            className="relative z-10 mt-4 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 via-fuchsia-500 to-amber-500 py-2.5 font-display text-lg text-white shadow-lg transition hover:brightness-110 active:scale-95"
          >
            <Sparkles className="h-5 w-5" />
            <span>영광의 보상 수령하기!</span>
          </button>
        </div>
      </div>
    )
  }

  if (showingUnlockFanfare && currentUnlockUnit) {
    const autoEquipped = result.autoEquippedUnits.includes(currentUnlockUnit.id)
    return (
      <div
        id="guardian-unlock-fanfare"
        className="safe-shell fixed inset-0 z-50 flex items-center justify-center bg-[#090f1e]/90 p-2.5 backdrop-blur-sm sm:p-4"
      >
        <div className="animate-modal-pop hud-panel relative flex max-h-[94dvh] w-full max-w-md flex-col items-center overflow-y-auto rounded-3xl border-2 border-amber-300/80 p-4 text-center shadow-[0_0_55px_rgba(251,191,36,0.45)] game-scroll sm:p-6 [@media(max-height:500px)]:max-w-2xl [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-5 [@media(max-height:500px)]:p-4 [@media(max-height:500px)]:text-left">
          {/* Left / Top: Golden Magic Circle + Portrait */}
          <div className="relative flex shrink-0 flex-col items-center justify-center [@media(max-height:500px)]:w-40">
            <div
              className="pointer-events-none absolute h-44 w-44 animate-spin rounded-full border-4 border-dashed border-amber-300/45 [@media(max-height:500px)]:h-36 [@media(max-height:500px)]:w-36"
              style={{ animationDuration: '14s' }}
            />
            <div className="pointer-events-none absolute h-36 w-36 rounded-full bg-radial from-amber-300/40 via-amber-400/15 to-transparent blur-md" />
            <div className="relative z-10 my-3 flex h-32 w-32 items-center justify-center rounded-full border-2 border-amber-200/60 bg-[#121e36]/80 shadow-inner [@media(max-height:500px)]:my-1 [@media(max-height:500px)]:h-28 [@media(max-height:500px)]:w-28">
              <UnitPortrait unitId={currentUnlockUnit.id} size={100} animated />
            </div>
          </div>

          {/* Right / Bottom: Text + Button */}
          <div className="relative z-10 flex min-w-0 flex-1 flex-col items-center [@media(max-height:500px)]:items-start">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-500/25 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-100">
              <Sparkles className="h-3 w-3 text-amber-200" />
              <span>STAGE {result.stage} 돌파 기념!</span>
            </div>

            <h2 className="font-display mt-2 text-xl text-amber-100 drop-shadow sm:text-2xl [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:text-xl">
              새로운 수호신 [{currentUnlockUnit.name}] 합류!
            </h2>
            <p className="mt-0.5 text-xs font-bold text-sky-200">
              {currentUnlockUnit.rarityLabel} · {currentUnlockUnit.title}
            </p>

            <p className="mt-2.5 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs leading-relaxed text-slate-200 [@media(max-height:500px)]:mt-2 [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[11px]">
              {currentUnlockUnit.specialDesc}
            </p>

            {autoEquipped && (
              <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-emerald-300/60 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>빈 덱 슬롯에 자동으로 편성되었습니다!</span>
              </div>
            )}

            <button
              id="btn-confirm-unlock"
              type="button"
              onClick={() => setUnlockIdx((i) => i + 1)}
              className="mt-3 flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 py-2 font-display text-base text-white shadow-lg transition hover:brightness-110 active:scale-95 sm:text-lg [@media(max-height:500px)]:mt-2.5"
            >
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>환영하기!</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      id="stage-clear-modal"
      className="safe-shell fixed inset-0 z-40 flex items-center justify-center bg-[#0b1324]/85 p-2.5 backdrop-blur-xs sm:p-5"
    >
      <div className="animate-modal-pop hud-panel max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-4 text-center game-scroll sm:p-6 [@media(max-height:500px)]:max-w-3xl [@media(max-height:500px)]:p-4">
        <div className="[@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-2 [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-4">
          {/* Left Column: Header + Stars + Checklist */}
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/60 bg-emerald-500/20 px-3 py-0.5 text-[11px] font-extrabold text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>STAGE {result.stage} 승리!</span>
            </div>

            <h2 className="font-display mt-1.5 text-xl text-amber-100 sm:text-3xl [@media(max-height:500px)]:text-lg">
              {result.stage === MAX_STAGE
                ? '제2부 우주 성좌 최종 정복!'
                : result.stage === 10
                  ? '제1부 정복! 제2부 영역 개방!'
                  : '적 성문 파괴 성공!'}
            </h2>
            {result.stage === 10 && (
              <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-fuchsia-300/60 bg-fuchsia-500/25 px-2.5 py-0.5 text-[11px] font-extrabold text-fuchsia-100">
                <Sparkles className="h-3 w-3 text-fuchsia-200" />
                <span>제2부: 심연과 천공의 영역 (STAGE 11~20) 해금!</span>
              </div>
            )}

            {/* 3-Star Rating Display */}
            <div className="my-2.5 flex items-center justify-center gap-2.5 [@media(max-height:500px)]:my-2">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`h-9 w-9 transition-transform sm:h-11 sm:w-11 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 ${
                    idx <= result.stars
                      ? 'scale-110 fill-yellow-300 text-yellow-200 drop-shadow-[0_0_12px_rgba(253,224,71,0.7)]'
                      : 'fill-slate-800 text-slate-600'
                  }`}
                />
              ))}
            </div>

            {/* Star Condition Checklist */}
            <div className="flex flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#111c32] p-2.5 text-left text-[11px] sm:text-xs">
              <div className="flex items-center justify-between text-emerald-200">
                <span className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ★1. 스테이지 승리 (적 기지 파괴)
                </span>
                <span className="font-extrabold">달성</span>
              </div>

              <div
                className={`flex items-center justify-between ${
                  result.star2Hp70 ? 'text-emerald-200' : 'text-slate-400'
                }`}
              >
                <span className="flex items-center gap-1.5 font-bold">
                  {result.star2Hp70 ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  )}
                  ★2. 아군 성소 체력 70% 이상
                </span>
                <span className="tabular-nums font-extrabold">{result.sanctuaryHpPct}%</span>
              </div>

              <div
                className={`flex items-center justify-between ${
                  result.star3Under90s ? 'text-emerald-200' : 'text-slate-400'
                }`}
              >
                <span className="flex items-center gap-1.5 font-bold">
                  {result.star3Under90s ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  )}
                  ★3. 제한 시간 90초 이내 클리어
                </span>
                <span className="tabular-nums font-extrabold">{result.durationSec}초</span>
              </div>
            </div>
          </div>

          {/* Right Column: Rewards + Action Buttons */}
          <div className="mt-3 [@media(max-height:500px)]:mt-0">
            {/* Gold & Shard Rewards */}
            <div className="flex items-center justify-center gap-2">
              <div className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-amber-300/50 bg-amber-950/40 px-2.5 py-2">
                <Coins className="h-4 w-4 shrink-0 text-amber-300 sm:h-5 sm:w-5" />
                <div className="text-left">
                  <div className="text-[10px] font-bold text-amber-200/80">
                    {result.isFirstClear ? '최초 클리어 보상' : '반복 파밍 보상'}
                  </div>
                  <div className="font-display text-base text-amber-200 sm:text-lg">
                    +{result.goldEarned.toLocaleString()} G
                  </div>
                </div>
              </div>

              <div className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-sky-300/40 bg-sky-950/40 px-2.5 py-2">
                <Sparkles className="h-4 w-4 shrink-0 text-sky-300 sm:h-5 sm:w-5" />
                <div className="text-left">
                  <div className="text-[10px] font-bold text-sky-200/80">별조각 획득</div>
                  <div className="font-display text-base text-sky-200 sm:text-lg">+{result.shardsEarned} ★</div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {result.stage < MAX_STAGE && (
                <button
                  id="btn-next-stage"
                  type="button"
                  onClick={() => onNextStage(result.stage + 1)}
                  className="col-span-2 flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 to-orange-500 py-2 font-display text-base text-white shadow-lg transition hover:brightness-110 active:scale-95 sm:text-lg"
                >
                  <span>다음 STAGE {result.stage + 1} 도전</span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              )}

              <button
                id="btn-clear-worldmap"
                type="button"
                onClick={onOpenWorldMap}
                className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-300/50 bg-sky-600/30 py-1.5 text-xs font-bold text-sky-100 transition hover:bg-sky-500/45 active:scale-95 sm:text-sm"
              >
                <Map className="h-4 w-4" />
                <span>월드맵으로</span>
              </button>

              <button
                id="btn-clear-deck"
                type="button"
                onClick={onOpenDeck}
                className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-300/50 bg-amber-500/25 py-1.5 text-xs font-bold text-amber-100 transition hover:bg-amber-500/40 active:scale-95 sm:text-sm"
              >
                <Users className="h-4 w-4" />
                <span>덱 · 강화</span>
              </button>

              <button
                id="btn-clear-retry"
                type="button"
                onClick={() => onRetryStage(result.stage)}
                className="col-span-2 flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800/80 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-slate-700 active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>현재 스테이지 재도전 (★★★ 노리기)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
