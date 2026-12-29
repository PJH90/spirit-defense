import { RELIC_MAP } from '../data/relics'
import { RARITY_STYLES, UNIT_MAP } from '../data/units'
import type { RunSummary } from '../types/game'
import { drawStarShape, drawUnitSprite } from './sprites'

export function renderSummaryCardCanvas(summary: RunSummary, bestWave: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 880
  canvas.height = 500
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  // Warm Storybook Deep Twilight Card Backdrop
  const bg = ctx.createLinearGradient(0, 0, 880, 500)
  bg.addColorStop(0, '#182846')
  bg.addColorStop(0.55, '#223659')
  bg.addColorStop(1, '#1a243d')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 880, 500)

  // Subtle decorative starlight dots
  for (let i = 0; i < 36; i++) {
    const sx = (i * 173 + 25) % 840
    const sy = (i * 97 + 18) % 460
    ctx.fillStyle = i % 3 === 0 ? 'rgba(253, 224, 71, 0.35)' : 'rgba(186, 230, 253, 0.25)'
    drawStarShape(ctx, sx, sy, 4, i % 4 === 0 ? 5 : 2.5, 1.2)
    ctx.fill()
  }

  // Ornate Golden Frame
  ctx.strokeStyle = '#e8b959'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.roundRect(14, 14, 852, 472, 20)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(255, 243, 196, 0.32)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(22, 22, 836, 456, 15)
  ctx.stroke()

  // Header
  ctx.fillStyle = '#fde68a'
  ctx.font = "700 28px 'Jua', 'Noto Sans KR', sans-serif"
  ctx.fillText('쪼꼬미 정령 & 수호신 디펜스', 44, 68)

  ctx.fillStyle = '#93c5fd'
  ctx.font = "500 15px 'Noto Sans KR', sans-serif"
  ctx.fillText('전투 결과 요약 카드', 44, 94)

  // Best Wave Badge (top right)
  ctx.fillStyle = 'rgba(250, 204, 21, 0.16)'
  ctx.strokeStyle = '#facc15'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(660, 40, 178, 46, 12)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fef08a'
  ctx.font = "700 18px 'Jua', sans-serif"
  ctx.textAlign = 'center'
  ctx.fillText(summary.isNewBestWave ? `★ 신기록 STAGE ${summary.waveReached}!` : `최고 기록 STAGE ${bestWave}`, 749, 69)
  ctx.textAlign = 'left'

  // Near-Miss Highlight Strip
  const stripGrad = ctx.createLinearGradient(44, 114, 836, 114)
  stripGrad.addColorStop(0, 'rgba(244, 63, 94, 0.25)')
  stripGrad.addColorStop(0.5, 'rgba(251, 146, 60, 0.22)')
  stripGrad.addColorStop(1, 'rgba(250, 204, 21, 0.16)')
  ctx.fillStyle = stripGrad
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.65)'
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.roundRect(44, 114, 792, 64, 14)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#ffe4e6'
  ctx.font = "700 26px 'Jua', 'Noto Sans KR', sans-serif"
  ctx.fillText(summary.nearMissHeadline, 64, 154)

  // Left Feature Box: Highest Rarity Summoned Spirit Portrait
  const mvpUnit = UNIT_MAP[summary.highestRarityUnit]
  const mvpStyle = RARITY_STYLES[mvpUnit.rarity]

  ctx.fillStyle = 'rgba(15, 23, 42, 0.45)'
  ctx.strokeStyle = mvpStyle.borderColor
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(44, 198, 250, 256, 16)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#cbd5e1'
  ctx.font = "700 13px 'Noto Sans KR', sans-serif"
  ctx.textAlign = 'center'
  ctx.fillText('최고 등급 소환 수호신', 169, 224)

  // Draw the actual SD sprite right onto the summary card!
  const spriteRadius = mvpUnit.rarity === 'legendary' ? 46 : mvpUnit.rarity === 'usr' ? 42 : 34
  drawUnitSprite(ctx, mvpUnit.id, 169, 344, spriteRadius, 1.2, 0, 0, true)

  ctx.fillStyle = mvpStyle.textColor
  ctx.font = "700 20px 'Jua', sans-serif"
  ctx.fillText(mvpUnit.name, 169, 412)
  ctx.fillStyle = '#e2e8f0'
  ctx.font = "500 13px 'Noto Sans KR', sans-serif"
  ctx.fillText(`[${mvpUnit.rarityLabel}] · 소환 ${summary.summonCounts[mvpUnit.id] ?? 0}회`, 169, 436)
  ctx.textAlign = 'left'

  // Right Grid: 4 Key Battle Metrics
  const stats = [
    { label: '도달 스테이지', value: `STAGE ${summary.waveReached}`, color: '#fde047' },
    { label: '처치한 적', value: `${summary.enemiesDefeated.toLocaleString()}마리`, color: '#7dd3fc' },
    { label: '획득 별조각', value: `+${summary.shardsEarned.toLocaleString()} ★`, color: '#fbbf24' },
    { label: '총 가한 피해', value: summary.totalDamageDealt.toLocaleString(), color: '#86efac' },
  ]

  stats.forEach((st, idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const bx = 316 + col * 266
    const by = 198 + row * 82

    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)'
    ctx.strokeStyle = 'rgba(232, 185, 89, 0.3)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(bx, by, 250, 68, 12)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#94a3b8'
    ctx.font = "500 13px 'Noto Sans KR', sans-serif"
    ctx.fillText(st.label, bx + 16, by + 24)

    ctx.fillStyle = st.color
    ctx.font = "700 24px 'Jua', sans-serif"
    ctx.fillText(st.value, bx + 16, by + 54)
  })

  // Collected Ancient Spirit Relics Shelf
  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)'
  ctx.strokeStyle = 'rgba(232, 185, 89, 0.3)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.roundRect(316, 366, 516, 88, 12)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#cbd5e1'
  ctx.font = "700 13px 'Noto Sans KR', sans-serif"
  ctx.fillText(`수집한 고대 정령 유물 (${summary.relicIds.length}종)`, 332, 390)

  if (summary.relicIds.length === 0) {
    ctx.fillStyle = '#94a3b8'
    ctx.font = "400 14px 'Noto Sans KR', sans-serif"
    ctx.fillText('첫 번째 웨이브를 클리어하면 고대 정령 유물을 선택할 수 있어요!', 332, 424)
  } else {
    const names = summary.relicIds
      .slice(0, 6)
      .map((id) => RELIC_MAP[id]?.name ?? id)
      .join(' · ')
    ctx.fillStyle = '#fef3c7'
    ctx.font = "500 14px 'Noto Sans KR', sans-serif"
    ctx.fillText(names + (summary.relicIds.length > 6 ? ` 외 ${summary.relicIds.length - 6}종` : ''), 332, 424)
  }

  return canvas
}

export function downloadSummaryCardPng(summary: RunSummary, bestWave: number): void {
  const canvas = renderSummaryCardCanvas(summary, bestWave)
  const link = document.createElement('a')
  link.download = `tiny-spirit-defense-wave${summary.waveReached}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

export async function copySummaryCardToClipboard(
  summary: RunSummary,
  bestWave: number,
): Promise<'image' | 'text' | 'failed'> {
  const canvas = renderSummaryCardCanvas(summary, bestWave)

  const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
    Promise.race([
      promise,
      new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('timeout')), ms)),
    ])

  // 1. Try copying PNG image to clipboard first (with 1200ms timeout guard)
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (blob) {
        await withTimeout(navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]), 1200)
        return 'image'
      }
    } catch {
      // Fall through to text clipboard copy
    }
  }

  // 2. Fallback: copy shareable text summary
  const mvp = UNIT_MAP[summary.highestRarityUnit]
  const text = [
    `[쪼꼬미 정령 & 수호신 디펜스]`,
    summary.nearMissHeadline,
    `• 도달 웨이브: WAVE ${summary.waveReached} (최고 WAVE ${bestWave})`,
    `• 최고 등급 소환: [${mvp.rarityLabel}] ${mvp.name}`,
    `• 처치한 적: ${summary.enemiesDefeated}마리 | 획득 별조각: +${summary.shardsEarned}★`,
  ].join('\n')

  if (navigator.clipboard?.writeText) {
    try {
      await withTimeout(navigator.clipboard.writeText(text), 900)
      return 'text'
    } catch {
      // Fall through to execCommand fallback
    }
  }

  // 3. Legacy execCommand fallback for restricted/non-HTTPS browser contexts
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok ? 'text' : 'failed'
  } catch {
    return 'failed'
  }
}
