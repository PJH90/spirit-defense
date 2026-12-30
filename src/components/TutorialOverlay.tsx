import { ArrowDown, ArrowRight, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { HudSnapshot } from '../types/game'

interface TutorialOverlayProps {
  hud: HudSnapshot
  onComplete: () => void
}

export function TutorialOverlay({ hud, onComplete }: TutorialOverlayProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0)

  // Step 0 -> Step 1 automatically when player summons their first ally
  useEffect(() => {
    if (step === 0 && hud.alliesCount > 0) {
      setStep(1)
    }
  }, [step, hud.alliesCount])

  // Step 1 -> Step 2 automatically when player upgrades Mana Spring
  useEffect(() => {
    if (step === 1 && hud.manaLevel > 1) {
      setStep(2)
    }
  }, [step, hud.manaLevel])

  // Step 2 auto-completes after 4.5s so it never gets in the way
  useEffect(() => {
    if (step !== 2) return
    const timer = window.setTimeout(onComplete, 4500)
    return () => window.clearTimeout(timer)
  }, [step, onComplete])

  return (
    <div
      id="tutorial-overlay"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-5"
    >
      {/* Top-Right Skip Pill */}
      <div className="flex justify-end pt-10 [@media(max-height:500px)]:pt-7">
        <button
          type="button"
          onClick={onComplete}
          className="pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-400/50 bg-[#0e172a]/90 px-3 py-1 text-[11px] font-bold text-slate-200 shadow-lg backdrop-blur-xs transition hover:border-amber-300 hover:text-amber-200"
        >
          <X className="h-3.5 w-3.5" />
          <span>튜토리얼 건너뛰기</span>
        </button>
      </div>

      {/* Step 2: Enemy Base Goal Callout (Right Side) */}
      {step === 2 && (
        <div className="pointer-events-auto mx-auto mb-auto mt-4 flex max-w-sm items-center gap-3 rounded-2xl border-2 border-amber-300/80 bg-[#121e36]/95 px-4 py-2.5 shadow-[0_0_25px_rgba(251,191,36,0.45)] sm:mr-10 sm:ml-auto">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[11px] font-extrabold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>STEP 3 · 승리 목표</span>
            </div>
            <p className="mt-0.5 text-xs font-bold text-white">
              오른쪽 <span className="text-rose-300">어둠의 문</span>을 파괴하면 스테이지 클리어!
            </p>
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="shrink-0 cursor-pointer rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 font-display text-xs text-white shadow hover:brightness-110"
          >
            전투 시작!
          </button>
          <ArrowRight className="h-5 w-5 shrink-0 animate-pulse text-rose-300" />
        </div>
      )}

      {/* Step 0 & Step 1: Bottom Control Spotlights */}
      {step < 2 && (
        <div className="mb-[76px] flex w-full items-end [@media(max-height:500px)]:mb-[54px]">
          {step === 0 ? (
            <div className="pointer-events-auto ml-[150px] flex max-w-xs flex-col items-start sm:ml-[240px] lg:ml-[280px]">
              <div className="flex items-center gap-2 rounded-2xl border-2 border-sky-300 bg-[#121e36]/95 px-3.5 py-2 shadow-[0_0_22px_rgba(56,189,248,0.45)]">
                <div>
                  <div className="text-[10px] font-extrabold text-sky-300">STEP 1 · 정령 소환</div>
                  <p className="text-xs font-bold text-white">
                    아래 <span className="text-sky-200">푸딩슬라임</span>을 눌러 소환해 보세요!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="shrink-0 cursor-pointer rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-white/20"
                >
                  다음
                </button>
              </div>
              <ArrowDown className="ml-8 mt-1 h-5 w-5 animate-bounce text-sky-300" />
            </div>
          ) : (
            <div className="pointer-events-auto ml-2 flex max-w-xs flex-col items-start sm:ml-4">
              <div className="flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-[#121e36]/95 px-3.5 py-2 shadow-[0_0_22px_rgba(251,191,36,0.45)]">
                <div>
                  <div className="text-[10px] font-extrabold text-amber-300">STEP 2 · 마나 샘</div>
                  <p className="text-xs font-bold text-white">
                    마나가 모이면 <span className="text-amber-200">마나 샘</span>을 올려 더 빠르게 소환하세요!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="shrink-0 cursor-pointer rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-white/20"
                >
                  다음
                </button>
              </div>
              <ArrowDown className="ml-10 mt-1 h-5 w-5 animate-bounce text-amber-300" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
