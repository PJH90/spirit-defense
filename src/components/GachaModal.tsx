import { Crown, FastForward, Sparkles, Star, Wrench, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { soundManager } from '../audio/soundManager'
import { RARITY_STYLES, UNIT_MAP } from '../data/units'
import {
  GACHA_MULTI_COST,
  GACHA_SINGLE_COST,
  PITY_LR_THRESHOLD,
  PITY_UR_THRESHOLD,
} from '../engine/storage'
import type { GachaPullResult, Rarity, SaveData } from '../types/game'
import { GachaCanvasStage, type GachaStagePhase } from './GachaCanvasStage'
import { UnitPortrait } from './UnitPortrait'

interface GachaModalProps {
  saveData: SaveData
  onClose: () => void
  onSummon: (mode: 'single' | 'multi') => GachaPullResult[] | null
  onDebugAddShards: () => void
}

const RARITY_ORDER: Record<Rarity, number> = {
  normal: 0,
  rare: 1,
  sr: 2,
  usr: 3,
  legendary: 4,
}

const GACHA_AURA_BY_RARITY: Record<
  Rarity,
  {
    orbBg: string
    orbGlow: string
    cardBorder: string
    cardBg: string
    cardGlow: string
    label: string
    textColor: string
    crackTitle: string
  }
> = {
  normal: {
    orbBg: 'radial-gradient(circle, #f8fafc 0%, #94a3b8 55%, #334155 100%)',
    orbGlow: '0 0 38px rgba(148, 163, 184, 0.75)',
    cardBorder: '#94a3b8',
    cardBg: 'linear-gradient(160deg, rgba(51,65,85,0.88) 0%, rgba(15,23,42,0.96) 100%)',
    cardGlow: '0 0 14px rgba(148, 163, 184, 0.35)',
    label: '일반',
    textColor: '#e2e8f0',
    crackTitle: '별빛이 응답합니다...',
  },
  rare: {
    orbBg: 'radial-gradient(circle, #e0f2fe 0%, #38bdf8 55%, #1d4ed8 100%)',
    orbGlow: '0 0 44px rgba(56, 189, 248, 0.85)',
    cardBorder: '#38bdf8',
    cardBg: 'linear-gradient(160deg, rgba(2,132,199,0.52) 0%, rgba(15,23,42,0.96) 100%)',
    cardGlow: '0 0 18px rgba(56, 189, 248, 0.5)',
    label: '레어',
    textColor: '#bae6fd',
    crackTitle: '푸른 성좌의 공명!',
  },
  sr: {
    orbBg: 'radial-gradient(circle, #f3e8ff 0%, #c084fc 52%, #6d28d9 100%)',
    orbGlow: '0 0 50px rgba(192, 132, 252, 0.9)',
    cardBorder: '#c084fc',
    cardBg: 'linear-gradient(160deg, rgba(126,34,206,0.55) 0%, rgba(24,16,48,0.96) 100%)',
    cardGlow: '0 0 22px rgba(192, 132, 252, 0.6)',
    label: '슈퍼레어',
    textColor: '#e9d5ff',
    crackTitle: '보라빛 슈퍼레어 기운!',
  },
  usr: {
    orbBg: 'radial-gradient(circle, #fefce8 0%, #facc15 50%, #b45309 100%)',
    orbGlow: '0 0 60px rgba(250, 204, 21, 0.95)',
    cardBorder: '#facc15',
    cardBg: 'linear-gradient(155deg, rgba(217,119,6,0.58) 0%, rgba(28,25,23,0.96) 100%)',
    cardGlow: '0 0 26px rgba(250, 204, 21, 0.72)',
    label: '울트라레어',
    textColor: '#fef08a',
    crackTitle: '찬란한 황금빛 울트라레어!',
  },
  legendary: {
    orbBg: 'conic-gradient(from 0deg, #f472b6, #fde047, #34d399, #38bdf8, #c084fc, #f472b6)',
    orbGlow: '0 0 72px rgba(244, 114, 182, 0.95), 0 0 110px rgba(250, 204, 21, 0.75)',
    cardBorder: '#fde047',
    cardBg:
      'linear-gradient(145deg, rgba(236,72,153,0.42) 0%, rgba(168,85,247,0.45) 38%, rgba(56,189,248,0.42) 72%, rgba(250,204,21,0.42) 100%)',
    cardGlow: '0 0 30px rgba(244, 114, 182, 0.85), 0 0 16px rgba(250, 204, 21, 0.75)',
    label: '전설',
    textColor: '#fef9c3',
    crackTitle: '무지개 프리즘 전설 강림!!',
  },
}

function assetUrl(relPath: string): string {
  return relPath.startsWith('/') ? `${import.meta.env.BASE_URL}${relPath.slice(1)}` : relPath
}

export function GachaModal({ saveData, onClose, onSummon, onDebugAddShards }: GachaModalProps) {
  const [phase, setPhase] = useState<GachaStagePhase>('idle')
  const [displayRarity, setDisplayRarity] = useState<Rarity>('normal')
  const [bestRarity, setBestRarity] = useState<Rarity>('normal')
  const [isFakeoutUpgrade, setIsFakeoutUpgrade] = useState(false)
  const [results, setResults] = useState<GachaPullResult[]>([])
  const [flippedIndices, setFlippedIndices] = useState<number[]>([])
  const [spotlightQueue, setSpotlightQueue] = useState<GachaPullResult[]>([])
  const [spotlightIdx, setSpotlightIdx] = useState(0)

  const timersRef = useRef<number[]>([])

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  useEffect(() => {
    return () => clearAllTimers()
  }, [clearAllTimers])

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }, [])

  const startCardFlipSequence = useCallback(
    (pulled: GachaPullResult[], highest: Rarity) => {
      clearAllTimers()
      setPhase('revealed')
      setDisplayRarity(highest)
      setFlippedIndices([])
      soundManager.playGachaReveal(highest)

      pulled.forEach((item, idx) => {
        schedule(() => {
          setFlippedIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]))
          soundManager.playGachaCardFlip(item.rarity)
        }, 120 + idx * 145)
      })
    },
    [clearAllTimers, schedule],
  )

  const enterBurstAndNext = useCallback(
    (pulled: GachaPullResult[], highest: Rarity, highlights: GachaPullResult[]) => {
      clearAllTimers()
      setPhase('bursting')
      setDisplayRarity(highest)
      soundManager.playGachaCrack(highest === 'usr' || highest === 'legendary')

      schedule(() => {
        if (highlights.length > 0) {
          setSpotlightQueue(highlights)
          setSpotlightIdx(0)
          setDisplayRarity(highlights[0].rarity)
          setPhase('spotlight')
          soundManager.playGachaSpotlight(highlights[0].rarity)
        } else {
          startCardFlipSequence(pulled, highest)
        }
      }, 420)
    },
    [clearAllTimers, schedule, startCardFlipSequence],
  )

  const triggerPull = (mode: 'single' | 'multi') => {
    if (phase !== 'idle' && phase !== 'revealed') return
    const pulled = onSummon(mode)
    if (!pulled || pulled.length === 0) return

    clearAllTimers()
    let highest: Rarity = 'normal'
    for (const r of pulled) {
      if (RARITY_ORDER[r.rarity] > RARITY_ORDER[highest]) {
        highest = r.rarity
      }
    }

    const highlights = pulled.filter((r) => r.rarity === 'usr' || r.rarity === 'legendary')
    // Fake-out upgrade (승격 역전) when SR+ is pulled: start one or two tiers lower then crack up!
    const willFakeout =
      RARITY_ORDER[highest] >= RARITY_ORDER.sr &&
      (RARITY_ORDER[highest] >= RARITY_ORDER.usr ? Math.random() < 0.72 : Math.random() < 0.45)
    const initialAura: Rarity = willFakeout
      ? highest === 'legendary'
        ? 'sr'
        : highest === 'usr'
          ? 'rare'
          : 'normal'
      : highest

    setResults(pulled)
    setBestRarity(highest)
    setDisplayRarity(initialAura)
    setIsFakeoutUpgrade(willFakeout)
    setFlippedIndices([])
    setSpotlightQueue(highlights)
    setSpotlightIdx(0)
    setPhase('charging')

    soundManager.playGachaOrbDrop()
    schedule(() => soundManager.playGachaCharge(), 140)

    if (willFakeout) {
      schedule(() => {
        setPhase('fakeout')
        setDisplayRarity(highest)
        soundManager.playGachaCrack(true)
      }, 920)
      schedule(() => {
        enterBurstAndNext(pulled, highest, highlights)
      }, 1620)
    } else {
      schedule(() => {
        enterBurstAndNext(pulled, highest, highlights)
      }, 980)
    }
  }

  const handleShatterCrystalNow = () => {
    if (phase === 'charging' || phase === 'fakeout') {
      enterBurstAndNext(results, bestRarity, spotlightQueue)
    }
  }

  const handleAdvanceSpotlight = () => {
    if (phase !== 'spotlight') return
    const nextIdx = spotlightIdx + 1
    if (nextIdx < spotlightQueue.length) {
      setSpotlightIdx(nextIdx)
      setDisplayRarity(spotlightQueue[nextIdx].rarity)
      soundManager.playGachaSpotlight(spotlightQueue[nextIdx].rarity)
    } else {
      startCardFlipSequence(results, bestRarity)
    }
  }

  const handleSkipAll = () => {
    clearAllTimers()
    setDisplayRarity(bestRarity)
    setPhase('revealed')
    setFlippedIndices(results.map((_, i) => i))
    soundManager.playGachaReveal(bestRarity)
  }

  const isBusyRitual = phase === 'charging' || phase === 'fakeout' || phase === 'bursting' || phase === 'spotlight'
  const allCardsFlipped = phase === 'revealed' && flippedIndices.length >= results.length
  const canSingle = saveData.starShards >= GACHA_SINGLE_COST && !isBusyRitual
  const canMulti = saveData.starShards >= GACHA_MULTI_COST && !isBusyRitual
  const urLeft = Math.max(0, PITY_UR_THRESHOLD - saveData.gachaPity.pullsSinceUr)
  const lrLeft = Math.max(0, PITY_LR_THRESHOLD - saveData.gachaPity.pullsSinceLr)
  const urPct = Math.min(100, (saveData.gachaPity.pullsSinceUr / PITY_UR_THRESHOLD) * 100)
  const lrPct = Math.min(100, (saveData.gachaPity.pullsSinceLr / PITY_LR_THRESHOLD) * 100)
  const activeAura = GACHA_AURA_BY_RARITY[displayRarity]
  const currentSpotlight = phase === 'spotlight' ? spotlightQueue[spotlightIdx] : null

  return (
    <div
      id="gacha-modal"
      className="safe-shell fixed inset-0 z-50 flex items-center justify-center bg-[#060816]/92 p-2.5 backdrop-blur-md sm:p-5"
    >
      <div className="animate-modal-pop relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-fuchsia-400/55 bg-[#0b1024] p-3 shadow-[0_0_55px_rgba(168,85,247,0.42)] sm:p-5">
        {/* Hand-painted Starlight Altar Backdrop */}
        <img
          src={assetUrl('/assets/gacha_altar_bg.png')}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0f24]/82 via-[#0e1430]/55 to-[#080c1c]/90" />

        {/* Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-fuchsia-300/25 pb-2.5 sm:pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-fuchsia-300/60 bg-fuchsia-500/25 text-fuchsia-200 shadow-[0_0_16px_rgba(192,132,252,0.5)] sm:h-11 sm:w-11">
              <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg text-fuchsia-100 drop-shadow sm:text-2xl">
                별빛 제단 소환
              </h2>
              <p className="short-hide text-[11px] text-fuchsia-200/85 sm:text-xs">
                울트라레어·전설 수호신 전용 소환 · 중복 시 자동 초월(★1~★5 · 최대 Lv+2 · 공/체 +5%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {(isBusyRitual || (phase === 'revealed' && !allCardsFlipped)) && (
              <button
                id="btn-gacha-skip"
                type="button"
                onClick={handleSkipAll}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-amber-300/65 bg-amber-500/25 px-2.5 py-1 text-[11px] font-extrabold text-amber-100 transition hover:bg-amber-500/40 sm:px-3 sm:py-1.5 sm:text-xs"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>건너뛰기</span>
              </button>
            )}

            <div className="flex items-center gap-1.5 rounded-xl border border-fuchsia-400/60 bg-fuchsia-950/65 px-2.5 py-1 text-xs font-extrabold text-fuchsia-100 shadow-[0_0_14px_rgba(192,132,252,0.38)] sm:px-3 sm:py-1.5 sm:text-sm">
              <Star className="h-4 w-4 fill-fuchsia-300 text-fuchsia-200 drop-shadow-[0_0_6px_rgba(232,121,249,0.9)]" />
              <span id="gacha-shards-balance" className="tabular-nums">
                {saveData.starShards.toLocaleString()}
              </span>
            </div>

            <button
              id="btn-gacha-debug-shards"
              type="button"
              onClick={onDebugAddShards}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-fuchsia-400/45 bg-fuchsia-900/45 px-2 py-1 text-[10px] font-bold text-fuchsia-200 transition hover:bg-fuchsia-800/60 sm:px-2.5 sm:py-1.5 sm:text-xs"
              title="테스트용: 별빛 조각 +3000 추가"
            >
              <Wrench className="h-3 w-3" />
              <span>+3000★</span>
            </button>

            <button
              id="btn-close-gacha"
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-600 bg-slate-800/90 text-slate-200 hover:bg-slate-700 sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>

        {/* Pity Trackers + Probability Strip */}
        <div className="relative z-10 mt-2 grid grid-cols-1 gap-2 rounded-2xl border border-fuchsia-300/20 bg-[#0b1026]/82 p-2.5 sm:mt-3 sm:grid-cols-3 sm:items-center sm:gap-3 sm:p-3">
          <div>
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-amber-200">울트라레어 이상 천장 (30회)</span>
              <span className="tabular-nums text-amber-300">
                {saveData.gachaPity.pullsSinceUr}/{PITY_UR_THRESHOLD} (앞으로 {urLeft}회)
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                style={{ width: `${urPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-fuchsia-200">전설 천장 (50회)</span>
              <span className="tabular-nums text-fuchsia-300">
                {saveData.gachaPity.pullsSinceLr}/{PITY_LR_THRESHOLD} (앞으로 {lrLeft}회)
              </span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="badge-lr-prism h-full rounded-full transition-all duration-300"
                style={{ width: `${lrPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-1 text-[10px] font-bold sm:justify-end">
            <span className="rounded bg-slate-700/75 px-1.5 py-0.5 text-slate-200">일반 45%</span>
            <span className="rounded bg-sky-700/65 px-1.5 py-0.5 text-sky-200">레어 30%</span>
            <span className="rounded bg-purple-700/70 px-1.5 py-0.5 text-purple-200">슈퍼레어 17%</span>
            <span className="rounded bg-amber-600/75 px-1.5 py-0.5 text-amber-100">울트라 6.5%</span>
            <span className="badge-lr-prism rounded px-1.5 py-0.5 text-slate-950">전설 1.5%</span>
          </div>
        </div>

        {/* Center Ritual & Reveal Stage with 60fps Canvas God-Ray Layer */}
        <div className="game-scroll relative z-10 mt-2.5 flex min-h-[240px] flex-1 flex-col items-center justify-center overflow-y-auto rounded-2xl border border-fuchsia-300/20 bg-[#080b1c]/65 p-3 sm:mt-3 sm:min-h-[320px] sm:p-4">
          <GachaCanvasStage phase={phase} auraRarity={displayRarity} />

          {/* Idle State */}
          {phase === 'idle' && (
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="animate-float relative flex h-28 w-20 items-center justify-center overflow-hidden rounded-2xl border-2 border-amber-300/70 shadow-[0_0_32px_rgba(192,132,252,0.55)] sm:h-36 sm:w-26">
                <img
                  src={assetUrl('/assets/gacha_card_back.png')}
                  alt="별빛 소환 카드"
                  className="h-full w-full scale-[1.05] object-cover"
                />
              </div>
              <h3 className="font-display mt-3 text-lg text-white drop-shadow sm:text-xl">
                별빛 제단에서 운명의 수호신을 소환하세요
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-200/90">
                10+1 연속 소환 시 <strong className="text-fuchsia-200">1,000★로 11회 소환</strong>!
                <br />
                소환 중 결정이 갈라지며 <strong className="text-amber-200">상위 등급으로 승격</strong>할 수 있습니다.
              </p>
              <div className="mt-2 text-[11px] font-bold text-slate-400">
                누적 소환 횟수: {saveData.gachaPity.totalPulls.toLocaleString()}회
              </div>
            </div>
          )}

          {/* Stage 1~3: Charging / Fakeout Upgrade / Crystal Shatter */}
          {(phase === 'charging' || phase === 'fakeout' || phase === 'bursting') && (
            <button
              type="button"
              onClick={handleShatterCrystalNow}
              className="relative z-10 flex cursor-pointer flex-col items-center justify-center py-4 focus:outline-none"
            >
              <div
                className={`relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/85 sm:h-32 sm:w-32 ${
                  phase === 'bursting' ? 'animate-gacha-burst' : 'animate-gacha-charge'
                }`}
                style={{
                  background: activeAura.orbBg,
                  boxShadow: activeAura.orbGlow,
                }}
              >
                <Sparkles className="h-12 w-12 text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.95)] sm:h-14 sm:w-14" />
              </div>

              {phase === 'fakeout' && isFakeoutUpgrade && (
                <div className="animate-modal-pop mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-gradient-to-r from-amber-500 via-fuchsia-500 to-amber-500 px-4 py-1 font-display text-sm text-white shadow-[0_0_24px_rgba(251,191,36,0.85)] sm:text-base">
                  <Crown className="h-4 w-4 text-yellow-200" />
                  <span>별빛 승격!!</span>
                </div>
              )}

              <div
                className="font-display mt-3 text-base drop-shadow sm:text-lg"
                style={{ color: activeAura.textColor }}
              >
                {phase === 'charging'
                  ? '별빛 마력이 제단에 응축되고 있습니다... (터치하여 즉시 개봉)'
                  : phase === 'fakeout'
                    ? activeAura.crackTitle
                    : '별빛 결정 개방!!'}
              </div>
            </button>
          )}

          {/* Stage 4: UR / LR Solo Spotlight Cutscene */}
          {phase === 'spotlight' && currentSpotlight && (() => {
            const unit = UNIT_MAP[currentSpotlight.unitId]
            const style = RARITY_STYLES[currentSpotlight.rarity]
            const isLr = currentSpotlight.rarity === 'legendary'
            return (
              <div
                key={`${currentSpotlight.unitId}-${spotlightIdx}`}
                onClick={handleAdvanceSpotlight}
                className="relative z-20 flex w-full cursor-pointer flex-col items-center justify-center py-2 text-center"
              >
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-black shadow-lg ${style.badgeClass}`}
                >
                  {isLr && <Crown className="h-3.5 w-3.5" />}
                  <span>{unit.rarityLabel} 강림!</span>
                </div>

                <div className="animate-gacha-silhouette relative my-3 flex h-32 w-32 items-center justify-center rounded-full border-2 border-amber-200/80 bg-black/50 shadow-[0_0_45px_rgba(253,224,71,0.7)] sm:h-36 sm:w-36">
                  <UnitPortrait unitId={unit.id} size={112} animated />
                </div>

                <h3 className="font-display text-2xl text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-3xl">
                  {unit.name}
                </h3>
                <p className="mt-0.5 text-xs font-bold text-amber-200 sm:text-sm">{unit.title}</p>

                <div className="mt-2 flex items-center gap-2">
                  {currentSpotlight.isNew ? (
                    <span className="rounded-full bg-emerald-400 px-3 py-0.5 text-xs font-black text-slate-950 shadow">
                      NEW 수호신 합류!
                    </span>
                  ) : currentSpotlight.paybackShards > 0 ? (
                    <span className="rounded-full bg-fuchsia-400 px-3 py-0.5 text-xs font-black text-slate-950">
                      MAX 초월 페이백 +{currentSpotlight.paybackShards}★
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-300 px-3 py-0.5 text-xs font-black text-slate-950">
                      초월 ★{currentSpotlight.transcendenceBefore} → ★{currentSpotlight.transcendenceAfter}
                    </span>
                  )}
                </div>

                <div className="mt-3 text-[11px] font-bold text-slate-300/90">
                  화면을 터치하면 계속합니다 ({spotlightIdx + 1}/{spotlightQueue.length})
                </div>
              </div>
            )
          })()}

          {/* Stage 5: Card Back -> Sequential Flip Reveal Grid */}
          {phase === 'revealed' && (
            <div className="relative z-10 w-full">
              <div
                className={`grid gap-2 sm:gap-2.5 ${
                  results.length === 1
                    ? 'mx-auto max-w-[200px] grid-cols-1'
                    : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6'
                }`}
              >
                {results.map((item, idx) => {
                  const unit = UNIT_MAP[item.unitId]
                  const aura = GACHA_AURA_BY_RARITY[item.rarity]
                  const style = RARITY_STYLES[item.rarity]
                  const isHigh = item.rarity === 'usr' || item.rarity === 'legendary'
                  const isFlipped = flippedIndices.includes(idx)

                  if (!isFlipped) {
                    return (
                      <button
                        key={`back-${item.unitId}-${idx}`}
                        type="button"
                        onClick={() => {
                          setFlippedIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]))
                          soundManager.playGachaCardFlip(item.rarity)
                        }}
                        style={{
                          borderColor: item.rarity === 'normal' ? 'rgba(148,163,184,0.55)' : aura.cardBorder,
                          boxShadow: item.rarity === 'normal' ? 'none' : aura.cardGlow,
                        }}
                        className="relative flex min-h-[146px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 bg-[#120d29] transition hover:scale-[1.03] sm:min-h-[164px]"
                      >
                        <img
                          src={assetUrl('/assets/gacha_card_back.png')}
                          alt="봉인 카드"
                          className="h-full w-full scale-[1.05] object-cover"
                        />
                        {isHigh && (
                          <div className="pointer-events-none absolute inset-0 animate-pulse bg-amber-300/15" />
                        )}
                      </button>
                    )
                  }

                  return (
                    <div
                      key={`${item.unitId}-${idx}`}
                      style={{
                        background: aura.cardBg,
                        borderColor: aura.cardBorder,
                        boxShadow: aura.cardGlow,
                      }}
                      className="animate-gacha-flip relative flex min-h-[146px] flex-col items-center justify-between overflow-hidden rounded-2xl border-2 p-2 text-center sm:min-h-[164px]"
                    >
                      {isHigh && (
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                          <div className="animate-shimmer h-full w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                        </div>
                      )}

                      <div className="relative z-10 flex w-full items-center justify-between gap-1">
                        <span
                          className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[9px] font-black leading-none ${style.badgeClass}`}
                        >
                          {item.rarity === 'legendary' && <Crown className="h-2.5 w-2.5" />}
                          {unit.rarityShort}
                        </span>

                        {item.isNew ? (
                          <span className="rounded bg-emerald-400 px-1.5 py-0.5 text-[9px] font-black leading-none text-slate-950 shadow">
                            NEW!
                          </span>
                        ) : item.paybackShards > 0 ? (
                          <span className="rounded bg-fuchsia-400/90 px-1 py-0.5 text-[9px] font-black leading-none text-slate-950">
                            +{item.paybackShards}★
                          </span>
                        ) : (
                          <span className="rounded bg-amber-300/90 px-1 py-0.5 text-[9px] font-black leading-none text-slate-950">
                            초월 ★{item.transcendenceAfter}
                          </span>
                        )}
                      </div>

                      <div className="relative z-10 my-1 flex h-14 w-14 items-center justify-center rounded-xl border border-white/20 bg-black/35 sm:h-16 sm:w-16">
                        <UnitPortrait unitId={item.unitId} size={52} animated />
                      </div>

                      <div className="w-full">
                        <div className="font-display relative z-10 w-full truncate text-xs text-white sm:text-sm">
                          {unit.name}
                        </div>

                        <div className="relative z-10 mt-0.5 text-[9px] font-bold" style={{ color: aura.textColor }}>
                          {item.isNew
                            ? '신규 수호신 합류!'
                            : item.paybackShards > 0
                              ? `MAX 초월 +${item.paybackShards}★`
                              : `★${item.transcendenceBefore} → ★${item.transcendenceAfter}`}
                        </div>

                        {item.triggeredPity && (
                          <div className="relative z-10 mt-0.5 rounded bg-black/50 px-1 py-0.5 text-[8px] font-black text-amber-200">
                            {item.triggeredPity === 'lr' ? '50회 전설 천장!' : '30회 울트라 천장!'}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Summon Action Buttons */}
        <div className="relative z-10 mt-2.5 flex flex-wrap items-center justify-center gap-2.5 sm:mt-3 sm:gap-4">
          {phase === 'revealed' && !allCardsFlipped && (
            <button
              id="btn-gacha-flip-all"
              type="button"
              onClick={handleSkipAll}
              className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2 font-display text-base text-white shadow-lg sm:min-h-[52px]"
            >
              <Sparkles className="h-4 w-4" />
              <span>모두 열기</span>
            </button>
          )}

          <button
            id="btn-gacha-single"
            type="button"
            disabled={!canSingle}
            onClick={() => triggerPull('single')}
            className={`flex min-h-[44px] min-w-[168px] flex-col items-center justify-center rounded-2xl border-2 px-5 py-1.5 transition sm:min-h-[52px] sm:min-w-[205px] sm:px-6 ${
              canSingle
                ? 'cursor-pointer border-sky-300 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(129,140,248,0.5)] hover:brightness-110'
                : 'cursor-not-allowed border-slate-700 bg-slate-800/80 text-slate-400'
            }`}
          >
            <span className="font-display text-sm sm:text-base">1회 소환</span>
            <span className="flex items-center gap-1 text-[11px] font-extrabold text-fuchsia-200">
              <Star className="h-3 w-3 fill-fuchsia-300 text-fuchsia-300" />
              {GACHA_SINGLE_COST.toLocaleString()} 별빛 조각
            </span>
          </button>

          <button
            id="btn-gacha-multi"
            type="button"
            disabled={!canMulti}
            onClick={() => triggerPull('multi')}
            className={`relative flex min-h-[44px] min-w-[196px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-6 py-1.5 transition sm:min-h-[52px] sm:min-w-[240px] sm:px-7 ${
              canMulti
                ? 'cursor-pointer border-amber-200 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-amber-500 text-white shadow-[0_0_26px_rgba(232,121,249,0.65)] hover:brightness-110'
                : 'cursor-not-allowed border-slate-700 bg-slate-800/80 text-slate-400'
            }`}
          >
            <span className="font-display flex items-center gap-1.5 text-sm sm:text-base">
              <Sparkles className="h-4 w-4 text-amber-200" />
              10+1 연속 소환
            </span>
            <span className="flex items-center gap-1 text-[11px] font-extrabold text-amber-100">
              <Star className="h-3 w-3 fill-amber-200 text-amber-200" />
              {GACHA_MULTI_COST.toLocaleString()} 별빛 조각 (1회 보너스!)
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
