import {
  ArrowUpCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  GripVertical,
  Heart,
  Info,
  Lock,
  Shield,
  Sparkles,
  Star,
  Swords,
  Wrench,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { RARITY_STYLES, UNIT_MAP, UNITS } from '../data/units'
import {
  getUnitLevelMultiplier,
  getUnitMaxLevel,
  getUnitUpgradeCost,
  MAX_TRANSCENDENCE,
} from '../engine/storage'
import type { SaveData, UnitId } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

const DECK_PAGE_SIZE = 5

interface DeckUpgradeModalProps {
  saveData: SaveData
  onClose: () => void
  onToggleEquip: (unitId: UnitId) => void
  onReorderDeck: (fromIdx: number, toIdx: number) => void
  onUpgradeUnit: (unitId: UnitId) => void
  onDebugAddGold: () => void
  onDebugAddShards: () => void
  onDebugUnlockAll: () => void
}

export function DeckUpgradeModal({
  saveData,
  onClose,
  onToggleEquip,
  onReorderDeck,
  onUpgradeUnit,
  onDebugAddGold,
  onDebugAddShards,
  onDebugUnlockAll,
}: DeckUpgradeModalProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [overIdx, setOverIdx] = useState<number | null>(null)
  const [detailUnitId, setDetailUnitId] = useState<UnitId | null>(null)
  const [page, setPage] = useState(0)
  const pointerDragRef = useRef<{ active: boolean; fromIdx: number; moved: boolean; startX: number; startY: number } | null>(null)
  const suppressClickRef = useRef(false)
  const detailUnit = detailUnitId ? UNIT_MAP[detailUnitId] : null
  const totalPages = Math.max(1, Math.ceil(UNITS.length / DECK_PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const pagedUnits = UNITS.slice(safePage * DECK_PAGE_SIZE, (safePage + 1) * DECK_PAGE_SIZE)

  return (
    <div
      id="deck-upgrade-modal"
      className="safe-shell fixed inset-0 z-50 flex items-center justify-center bg-[#0a1120]/88 p-2.5 backdrop-blur-sm sm:p-5"
    >
      <div className="animate-modal-pop hud-panel flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl p-3 sm:p-6 [@media(max-height:500px)]:p-2.5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/25 pb-2 sm:pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-300/60 bg-sky-500/20 text-sky-200 sm:h-10 sm:w-10">
              <Shield className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <h2 className="font-display text-base text-amber-100 sm:text-2xl">수호신 덱 편성 &amp; 골드 강화</h2>
              <p className="short-hide text-[11px] text-slate-300 sm:text-xs">
                카드를 터치하면 상세 정보 · 드래그로 덱 순서를 바꿀 수 있습니다! (초월 ★1당 최대 Lv+2 · 공/체 +5%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-300/45 bg-amber-950/50 px-2.5 py-1 text-xs font-extrabold text-amber-200 sm:px-3 sm:py-1.5 sm:text-sm">
              <Coins className="h-3.5 w-3.5 text-amber-300 sm:h-4 sm:w-4" />
              <span className="tabular-nums">{saveData.gold.toLocaleString()} G</span>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-fuchsia-400/55 bg-fuchsia-950/55 px-2.5 py-1 text-xs font-extrabold text-fuchsia-100 sm:px-3 sm:py-1.5 sm:text-sm">
              <Star className="h-3.5 w-3.5 fill-fuchsia-300 text-fuchsia-200 sm:h-4 sm:w-4" />
              <span className="tabular-nums">{saveData.starShards.toLocaleString()}</span>
            </div>

            <button
              id="btn-close-deck"
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-slate-200 transition hover:bg-slate-700 sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>

        {/* Active 5-Slot Deck Bar (Mouse & Touch Drag-and-Drop Reorderable!) */}
        <div className="mt-2 rounded-2xl border border-sky-400/35 bg-[#121e33] p-2 sm:mt-3 sm:p-3 [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:p-1.5">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold text-sky-200 sm:mb-2 sm:text-xs">
            <span>
              출격 덱 ({saveData.equippedDeck.length}/5 · 드래그 순서변경)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onDebugAddGold}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 hover:border-amber-300/60 hover:text-amber-200"
              >
                <Wrench className="h-3 w-3" />
                <span>골드 +1000G</span>
              </button>
              <button
                type="button"
                onClick={onDebugAddShards}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-fuchsia-400/50 bg-fuchsia-950/60 px-2 py-0.5 text-[10px] text-fuchsia-200 hover:border-fuchsia-300 hover:bg-fuchsia-900/70"
              >
                <Star className="h-3 w-3 fill-fuchsia-300 text-fuchsia-300" />
                <span>별빛 조각 +3000</span>
              </button>
              <button
                type="button"
                onClick={onDebugUnlockAll}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-400/50 bg-amber-950/60 px-2 py-0.5 text-[10px] text-amber-200 hover:border-amber-300 hover:bg-amber-900/70"
              >
                <Sparkles className="h-3 w-3" />
                <span>테스트용: 전체 해금</span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }).map((_, idx) => {
              const uid = saveData.equippedDeck[idx]
              const unit = uid ? UNIT_MAP[uid] : null
              const lv = uid ? saveData.unitLevels[uid] ?? 1 : 1
              const tr = uid ? saveData.unitTranscendence?.[uid] ?? 0 : 0
              const isDragging = dragIdx === idx
              const isDropTarget = overIdx === idx && dragIdx !== null && dragIdx !== idx && Boolean(unit)

              return (
                <button
                  key={idx}
                  data-deck-slot={idx}
                  type="button"
                  draggable={Boolean(unit)}
                  onDragStart={(e) => {
                    if (!unit) return
                    setDragIdx(idx)
                    setOverIdx(idx)
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData('text/plain', String(idx))
                  }}
                  onDragOver={(e) => {
                    if (!unit) return
                    e.preventDefault()
                    e.dataTransfer.dropEffect = 'move'
                    if (overIdx !== idx) setOverIdx(idx)
                  }}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (unit && dragIdx !== null && dragIdx !== idx) {
                      onReorderDeck(dragIdx, idx)
                    }
                    setDragIdx(null)
                    setOverIdx(null)
                  }}
                  onDragEnd={() => {
                    setDragIdx(null)
                    setOverIdx(null)
                  }}
                  onPointerDown={(e) => {
                    if (!unit || e.pointerType === 'mouse') return
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId)
                    } catch {
                      // ignore if capture unavailable
                    }
                    pointerDragRef.current = {
                      active: true,
                      fromIdx: idx,
                      moved: false,
                      startX: e.clientX,
                      startY: e.clientY,
                    }
                    setDragIdx(idx)
                  }}
                  onPointerMove={(e) => {
                    const st = pointerDragRef.current
                    if (!st || !st.active || e.pointerType === 'mouse') return
                    if (Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 8) {
                      st.moved = true
                    }
                    const el = document.elementFromPoint(e.clientX, e.clientY)
                    const slotEl = el?.closest('[data-deck-slot]') as HTMLElement | null
                    if (slotEl) {
                      const target = Number(slotEl.dataset.deckSlot)
                      if (Number.isFinite(target) && target < saveData.equippedDeck.length) {
                        setOverIdx(target)
                      }
                    }
                  }}
                  onPointerUp={(e) => {
                    const st = pointerDragRef.current
                    if (!st || e.pointerType === 'mouse') return
                    if (st.moved) {
                      suppressClickRef.current = true
                      if (overIdx !== null && overIdx !== st.fromIdx) {
                        onReorderDeck(st.fromIdx, overIdx)
                      }
                    } else if (unit && saveData.equippedDeck.length > 1) {
                      suppressClickRef.current = true
                      onToggleEquip(unit.id)
                    }
                    pointerDragRef.current = null
                    setDragIdx(null)
                    setOverIdx(null)
                  }}
                  onPointerCancel={() => {
                    pointerDragRef.current = null
                    setDragIdx(null)
                    setOverIdx(null)
                  }}
                  onClick={() => {
                    if (suppressClickRef.current) {
                      suppressClickRef.current = false
                      return
                    }
                    if (unit && saveData.equippedDeck.length > 1) {
                      onToggleEquip(unit.id)
                    }
                  }}
                  className={`relative flex min-h-[60px] flex-col items-center justify-center rounded-xl border-2 p-1.5 text-center transition-all duration-150 sm:flex-row sm:gap-2 ${
                    unit ? 'touch-none ' : ''
                  }${
                    isDragging
                      ? 'z-10 scale-[1.06] cursor-grabbing border-amber-200 bg-[#253a63] shadow-[0_12px_28px_rgba(251,191,36,0.45)]'
                      : isDropTarget
                        ? 'scale-[1.03] border-dashed border-amber-300 bg-amber-500/20 shadow-[0_0_16px_rgba(251,191,36,0.4)]'
                        : unit
                          ? 'cursor-grab border-amber-300/60 bg-[#1b2c4c] hover:border-amber-200'
                          : 'cursor-default border-dashed border-slate-700 bg-slate-900/60'
                  }`}
                >
                  {unit ? (
                    <>
                      <GripVertical className="hidden h-3.5 w-3.5 shrink-0 text-slate-400 sm:block" />
                      <UnitPortrait unitId={unit.id} size={36} />
                      <div className="min-w-0 text-left">
                        <div className="truncate text-[10px] font-bold text-white sm:text-xs">{unit.name}</div>
                        <div className="text-[9px] font-extrabold text-amber-300">
                          {idx + 1}번 · Lv.{lv}
                          {tr > 0 && <span className="ml-0.5 text-fuchsia-300">★{tr}</span>}
                        </div>
                      </div>
                    </>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-500">빈 슬롯 {idx + 1}</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Paginated Guardians Grid (5 per page, tap for full details) */}
        <div className="game-scroll mt-2 grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:mt-3 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-5">
          {pagedUnits.map((unit) => {
            const unlocked = saveData.unlockedUnits.includes(unit.id)
            const equipped = saveData.equippedDeck.includes(unit.id)
            const deckFull = saveData.equippedDeck.length >= 5
            const level = saveData.unitLevels[unit.id] ?? 1
            const transcendence = saveData.unitTranscendence?.[unit.id] ?? 0
            const maxLv = getUnitMaxLevel(transcendence)
            const upgCost = getUnitUpgradeCost(unit.id, level, transcendence)
            const canUpgrade = unlocked && upgCost !== null && saveData.gold >= upgCost
            const style = RARITY_STYLES[unit.rarity]

            return (
              <div
                key={unit.id}
                id={`deck-card-${unit.id}`}
                style={
                  unlocked
                    ? {
                        background: unit.rarity === 'normal' ? undefined : style.frameGradient,
                        borderColor: equipped ? style.borderColor : 'rgba(148,163,184,0.4)',
                        boxShadow: equipped && unit.rarity !== 'normal' ? `0 0 16px ${style.glowColor}` : 'none',
                      }
                    : undefined
                }
                className={`flex flex-col justify-between rounded-2xl border-2 p-2 transition sm:p-2.5 ${
                  unlocked
                    ? unit.rarity === 'normal'
                      ? 'bg-[#121c30]/75'
                      : ''
                    : 'border-slate-700/60 bg-slate-900/80'
                }`}
              >
                {/* Clickable Portrait + Name Header -> Opens Detail Modal */}
                <button
                  type="button"
                  onClick={() => setDetailUnitId(unit.id)}
                  className="flex w-full cursor-pointer flex-col items-center text-center transition hover:brightness-110 active:scale-95"
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className={`inline-flex items-center gap-0.5 rounded border px-1 py-0.5 text-[9px] font-black ${style.badgeClass}`}
                    >
                      {unit.rarity === 'legendary' && <Crown className="h-2.5 w-2.5" />}
                      {unit.rarityLabel}
                    </span>

                    {unlocked ? (
                      <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-200">
                        Lv.{level}/{maxLv}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-slate-400">
                        <Lock className="h-2.5 w-2.5" /> 미해금
                      </span>
                    )}
                  </div>

                  <div
                    className={`relative mt-1.5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#0f192d] sm:h-16 sm:w-16 ${
                      !unlocked ? 'brightness-0' : ''
                    }`}
                  >
                    <UnitPortrait unitId={unit.id} size={50} animated={unlocked} />
                    {!unlocked && <Lock className="absolute h-4 w-4 text-amber-200 drop-shadow invert" />}
                    {unlocked && transcendence > 0 && (
                      <span
                        className="absolute -right-1.5 -bottom-1 rounded-full border border-fuchsia-300/80 bg-fuchsia-950/95 px-1.5 py-0.5 text-[9px] font-black leading-none text-fuchsia-200 shadow"
                        title={`초월 ★${transcendence} (공격/체력 +${transcendence * 8}%, 최대 Lv.${maxLv})`}
                      >
                        ★{transcendence}
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex w-full items-center justify-center gap-1">
                    <h3 className="font-display truncate text-xs text-white sm:text-sm">
                      {unlocked ? unit.name : `${unit.name} (???)`}
                    </h3>
                    <Info className="h-3 w-3 shrink-0 text-sky-300/80" />
                  </div>

                  <p className="mt-0.5 truncate text-[10px] text-slate-300">
                    {unlocked
                      ? transcendence > 0
                        ? `마나 ${unit.cost} · 초월 +${transcendence * 8}%`
                        : `마나 ${unit.cost}`
                      : unit.unlockCondition.description}
                  </p>
                </button>

                {/* Action Buttons */}
                {unlocked && (
                  <div className="mt-2 flex gap-1">
                    <button
                      id={`btn-equip-${unit.id}`}
                      type="button"
                      disabled={(equipped && saveData.equippedDeck.length <= 1) || (!equipped && deckFull)}
                      onClick={() => onToggleEquip(unit.id)}
                      className={`flex min-h-[30px] flex-1 cursor-pointer items-center justify-center gap-0.5 rounded-lg border px-1.5 py-1 text-[10px] font-bold transition active:scale-95 sm:min-h-[34px] sm:text-xs ${
                        equipped
                          ? 'border-emerald-300/70 bg-emerald-600/30 text-emerald-100 hover:border-rose-300/70 hover:bg-rose-600/35 hover:text-rose-100'
                          : deckFull
                            ? 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-500'
                            : 'border-sky-300/65 bg-sky-600/35 text-sky-100 hover:bg-sky-500/45'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>장착중</span>
                        </>
                      ) : (
                        <span>{deckFull ? '가득 참' : '장착'}</span>
                      )}
                    </button>

                    <button
                      id={`btn-upgrade-${unit.id}`}
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeUnit(unit.id)}
                      className={`flex min-h-[30px] flex-1 items-center justify-center gap-0.5 rounded-lg border px-1.5 py-1 text-[10px] font-extrabold transition active:scale-95 sm:min-h-[34px] sm:text-xs ${
                        upgCost === null
                          ? 'border-amber-300/40 bg-amber-500/15 text-amber-200'
                          : canUpgrade
                            ? 'cursor-pointer border-amber-300 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow hover:brightness-110'
                            : 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowUpCircle className="h-3 w-3 shrink-0" />
                      <span>{upgCost === null ? 'MAX' : `${upgCost.toLocaleString()}G`}</span>
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Pagination Bar */}
        <div className="mt-2 flex shrink-0 items-center justify-center gap-2 border-t border-white/10 pt-2 sm:mt-3">
          <button
            id="btn-deck-prev-page"
            type="button"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-600 bg-slate-800/90 text-slate-200 transition hover:border-amber-300/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPage(idx)}
                className={`h-8 min-w-[32px] cursor-pointer rounded-xl border px-2 text-xs font-extrabold transition ${
                  safePage === idx
                    ? 'border-amber-300 bg-amber-500/30 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.3)]'
                    : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <span className="ml-1 text-[11px] font-bold text-slate-400">
            {safePage + 1} / {totalPages} 페이지 (총 {UNITS.length}종)
          </span>

          <button
            id="btn-deck-next-page"
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-600 bg-slate-800/90 text-slate-200 transition hover:border-amber-300/60 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tap-for-Detail Guardian Modal */}
      {detailUnit && (() => {
        const unlocked = saveData.unlockedUnits.includes(detailUnit.id)
        const equipped = saveData.equippedDeck.includes(detailUnit.id)
        const deckFull = saveData.equippedDeck.length >= 5
        const level = saveData.unitLevels[detailUnit.id] ?? 1
        const transcendence = saveData.unitTranscendence?.[detailUnit.id] ?? 0
        const maxLv = getUnitMaxLevel(transcendence)
        const mult = getUnitLevelMultiplier(level, transcendence)
        const nextMult = getUnitLevelMultiplier(Math.min(maxLv, level + 1), transcendence)
        const curHp = Math.round(detailUnit.hp * mult)
        const curAtk = Math.round(detailUnit.atk * mult)
        const nextHp = Math.round(detailUnit.hp * nextMult)
        const nextAtk = Math.round(detailUnit.atk * nextMult)
        const upgCost = getUnitUpgradeCost(detailUnit.id, level, transcendence)
        const canUpgrade = unlocked && upgCost !== null && saveData.gold >= upgCost
        const style = RARITY_STYLES[detailUnit.rarity]

        return (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-xs"
            onClick={() => setDetailUnitId(null)}
          >
            <div
              className="animate-modal-pop hud-panel flex max-h-[90dvh] w-full max-w-md flex-col overflow-y-auto rounded-3xl border-2 p-4 game-scroll sm:p-5 [@media(max-height:500px)]:max-w-xl"
              style={{ borderColor: unlocked ? style.borderColor : 'rgba(100,116,139,0.7)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-[#0f192d] sm:h-20 sm:w-20 ${
                    !unlocked ? 'brightness-0' : ''
                  }`}
                >
                  <UnitPortrait unitId={detailUnit.id} size={64} animated={unlocked} />
                  {!unlocked && <Lock className="absolute h-5 w-5 text-amber-200 invert" />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] font-black ${style.badgeClass}`}>
                        {detailUnit.rarityLabel}
                      </span>
                      <h3 className="font-display text-lg text-white">
                        {unlocked ? detailUnit.name : `${detailUnit.name} (???)`}
                      </h3>
                      {unlocked && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-200">
                          Lv.{level}/{maxLv}
                        </span>
                      )}
                      {unlocked && transcendence > 0 && (
                        <span className="rounded border border-fuchsia-400/60 bg-fuchsia-500/25 px-1.5 py-0.5 text-[10px] font-black text-fuchsia-200">
                          초월 ★{transcendence}/{MAX_TRANSCENDENCE}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailUnitId(null)}
                      className="rounded-lg border border-slate-600 bg-slate-800 p-1 text-slate-300 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-sky-200/85">
                    {unlocked ? `${detailUnit.roleTag} · 소환 마나 ${detailUnit.cost}` : detailUnit.unlockCondition.description}
                    {detailUnit.maxActive !== null && ` · 전장 최대 ${detailUnit.maxActive}기`}
                  </p>
                  {unlocked && (
                    <div className="mt-1 flex items-center gap-1">
                      {Array.from({ length: MAX_TRANSCENDENCE }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < transcendence
                              ? 'fill-fuchsia-300 text-fuchsia-200 drop-shadow-[0_0_5px_rgba(232,121,249,0.8)]'
                              : 'fill-slate-800 text-slate-600'
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-[10px] font-bold text-fuchsia-200">
                        {transcendence > 0
                          ? `공/체 +${transcendence * 5}% · 최대 Lv.${maxLv}`
                          : '가챠 중복 시 초월 (★1당 최대 Lv+2 · 공/체 +5%)'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {unlocked ? (
                <>
                  <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 text-xs">
                    <div className="font-bold text-amber-200">특수기: {detailUnit.specialName}</div>
                    <p className="mt-1 leading-relaxed text-slate-200">{detailUnit.specialDesc}</p>
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl bg-black/30 p-2.5 text-xs">
                    <div className="flex items-center gap-1.5 text-emerald-200">
                      <Heart className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span className="tabular-nums font-bold">체력 {curHp.toLocaleString()}</span>
                      {upgCost !== null && (
                        <span className="text-[11px] text-emerald-400">(+{nextHp - curHp})</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-200">
                      <Swords className="h-4 w-4 shrink-0 text-amber-400" />
                      <span className="tabular-nums font-bold">공격 {curAtk.toLocaleString()}</span>
                      {upgCost !== null && (
                        <span className="text-[11px] text-amber-400">(+{nextAtk - curAtk})</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      disabled={(equipped && saveData.equippedDeck.length <= 1) || (!equipped && deckFull)}
                      onClick={() => onToggleEquip(detailUnit.id)}
                      className={`flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                        equipped
                          ? 'border-emerald-300/70 bg-emerald-600/30 text-emerald-100'
                          : deckFull
                            ? 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-500'
                            : 'border-sky-300/65 bg-sky-600/35 text-sky-100'
                      }`}
                    >
                      {equipped ? '장착중 (클릭 해제)' : deckFull ? '덱 가득 참' : '덱에 장착'}
                    </button>
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeUnit(detailUnit.id)}
                      className={`flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition active:scale-95 ${
                        upgCost === null
                          ? 'border-amber-300/40 bg-amber-500/15 text-amber-200'
                          : canUpgrade
                            ? 'cursor-pointer border-amber-300 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow'
                            : 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowUpCircle className="h-4 w-4 shrink-0" />
                      <span>{upgCost === null ? 'MAX' : `강화 ${upgCost.toLocaleString()}G`}</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-950/30 p-3 text-xs font-bold text-amber-200">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>{detailUnit.unlockCondition.description}</span>
                </div>
              )}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
