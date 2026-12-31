import { BookOpen, Check, Copy, Download, Map, RotateCcw, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  copySummaryCardToClipboard,
  downloadSummaryCardPng,
  renderSummaryCardCanvas,
} from '../engine/summaryCard'
import type { RunSummary } from '../types/game'

interface ResultModalProps {
  summary: RunSummary
  bestWave: number
  onRestart: () => void
  onOpenWorldMap: () => void
  onOpenCodex: () => void
}

export function ResultModal({
  summary,
  bestWave,
  onRestart,
  onOpenWorldMap,
  onOpenCodex,
}: ResultModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null)

  useEffect(() => {
    const canvas = renderSummaryCardCanvas(summary, bestWave)
    setPreviewUrl(canvas.toDataURL('image/png'))
  }, [summary, bestWave])

  const handleDownload = () => {
    downloadSummaryCardPng(summary, bestWave)
    setCopyFeedback('PNG 이미지로 저장했어요!')
    window.setTimeout(() => setCopyFeedback(null), 2600)
  }

  const handleCopy = async () => {
    const res = await copySummaryCardToClipboard(summary, bestWave)
    if (res === 'image') {
      setCopyFeedback('결과 카드 이미지가 클립보드에 복사됐어요!')
    } else if (res === 'text') {
      setCopyFeedback('전투 결과 요약 텍스트가 클립보드에 복사됐어요!')
    } else {
      setCopyFeedback('브라우저 권한으로 복사에 실패했어요. PNG 저장을 이용해 주세요!')
    }
    window.setTimeout(() => setCopyFeedback(null), 2800)
  }

  return (
    <div
      id="result-summary-modal"
      className="safe-shell fixed inset-0 z-40 flex items-center justify-center bg-[#0c1424]/82 p-2 backdrop-blur-xs sm:p-5"
    >
      <div className="short-result-modal animate-modal-pop hud-panel max-h-[95dvh] w-full max-w-2xl overflow-y-auto rounded-3xl p-4 game-scroll sm:p-6">
        <div className="short-result-grid flex flex-col gap-3">
          {/* Left column on short landscape: Near-Miss + Card Preview */}
          <div className="flex flex-col gap-2.5">
            <div className="rounded-2xl border border-rose-400/45 bg-gradient-to-r from-rose-950/75 via-amber-950/55 to-slate-900/75 px-3.5 py-2.5 text-center sm:p-4">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-200 sm:text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {summary.isVictory
                    ? 'STAGE 20 최종 정복!'
                    : summary.isNewBestWave
                      ? '최고 스테이지 기록 경신!'
                      : `STAGE ${summary.waveReached} 전투 종료`}
                </span>
              </div>
              <h2 id="near-miss-headline" className="font-display mt-0.5 text-xl text-rose-100 sm:mt-1 sm:text-3xl">
                {summary.nearMissHeadline}
              </h2>
              <p className="short-hide mt-1 text-xs text-amber-100/85 sm:text-sm">{summary.nearMissSubtext}</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-amber-300/35 bg-[#121c30] p-1.5 sm:p-2">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="전투 결과 요약 카드"
                  className="mx-auto block h-auto w-full rounded-xl shadow-lg"
                />
              ) : (
                <div className="flex h-36 items-center justify-center text-sm text-slate-400 sm:h-48">
                  결과 요약 카드 생성 중...
                </div>
              )}
            </div>
          </div>

          {/* Right column on short landscape: Action Buttons */}
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                id="btn-save-card-png"
                type="button"
                onClick={handleDownload}
                className="flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-300/60 bg-sky-600/30 px-3 py-2 text-xs font-bold text-sky-100 transition hover:bg-sky-500/45 active:scale-95 sm:text-sm"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>PNG 저장</span>
              </button>

              <button
                id="btn-copy-card"
                type="button"
                onClick={handleCopy}
                className="flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-300/60 bg-amber-500/25 px-3 py-2 text-xs font-bold text-amber-100 transition hover:bg-amber-500/40 active:scale-95 sm:text-sm"
              >
                {copyFeedback ? <Check className="h-4 w-4 shrink-0 text-emerald-300" /> : <Copy className="h-4 w-4 shrink-0" />}
                <span>카드 복사</span>
              </button>
            </div>

            {copyFeedback && (
              <div className="text-center text-xs font-bold text-emerald-300">{copyFeedback}</div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                id="btn-restart-run"
                type="button"
                onClick={onRestart}
                className="flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 to-orange-500 py-2.5 font-display text-base text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] sm:py-3 sm:text-lg"
              >
                <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>재도전</span>
              </button>

              <button
                id="btn-result-worldmap"
                type="button"
                onClick={onOpenWorldMap}
                className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-sky-300/45 bg-sky-600/25 px-4 py-2.5 text-xs font-bold text-sky-100 transition hover:bg-sky-500/40 active:scale-[0.98] sm:px-5 sm:py-3 sm:text-sm"
              >
                <Map className="h-4 w-4 text-sky-300" />
                <span>월드맵</span>
              </button>

              <button
                id="btn-result-codex"
                type="button"
                onClick={onOpenCodex}
                className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-amber-300/45 bg-[#1b2944] px-4 py-2.5 text-xs font-bold text-amber-100 transition hover:bg-[#243658] active:scale-[0.98] sm:px-5 sm:py-3 sm:text-sm"
              >
                <BookOpen className="h-4 w-4 text-amber-300" />
                <span>도감 · 축복</span>
              </button>
            </div>

            {!summary.isVictory && (
              <div className="rounded-xl border border-sky-400/25 bg-sky-950/35 px-3 py-1.5 text-center text-[11px] font-medium text-sky-200/90">
                💡{' '}
                {
                  [
                    '든든한 방패가 앞을 막아줄 때 원거리 정령이 빛을 발합니다.',
                    '초반에는 마나 샘을 한두 번 올린 뒤 물량을 모으는 것도 방법입니다.',
                    '막히는 스테이지는 이전 스테이지에서 골드를 모아 레벨업 후 도전해 보세요.',
                  ][(summary.waveReached + summary.durationSec) % 3]
                }
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
