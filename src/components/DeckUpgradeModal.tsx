import {
  ArrowUpCircle,
  Check,
  Coins,
  Crown,
  GripVertical,
  Heart,
  Lock,
  Shield,
  Sparkles,
  Swords,
  Wrench,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { RARITY_STYLES, UNIT_MAP, UNITS } from '../data/units'
import { getUnitLevelMultiplier, getUnitUpgradeCost } from '../engine/storage'
import type { SaveData, UnitId } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

interface DeckUpgradeModalProps {
  saveData: SaveData
  onClose: () => void
  onToggleEquip: (unitId: UnitId) => void
  onReorderDeck: (fromIdx: number, toIdx: number) => void
  onUpgradeUnit: (unitId: UnitId) => void
  onDebugUnlockAll: () => void
}

export function DeckUpgradeModal({
  saveData,
  onClose,
  onToggleEquip,
  onReorderDeck,
  onUpgradeUnit,
  onDebugUnlockAll,
}: DeckUpgradeModalProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [overIdx, setOverIdx] = useState<number | null>(null)
  const pointerDragRef = useRef<{ active: boolean; fromIdx: number; moved: boolean; startX: number; startY: number } | null>(null)
  const suppressClickRef = useRef(false)

  return (
    <div
      id="deck-upgrade-modal"
      className="safe-shell fixed inset-0 z-50 flex items-center justify-center bg-[#0a1120]/88 p-2.5 backdrop-blur-sm sm:p-5"
    >
      <div className="animate-modal-pop hud-panel flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/25 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/60 bg-sky-500/20 text-sky-200">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl text-amber-100 sm:text-2xl">수호신 덱 편성 &amp; 골드 강화</h2>
              <p className="text-[11px] text-slate-300 sm:text-xs">
                최대 5명의 수호신을 장착하고 드래그로 순서를 바꾸세요. 골드로 레벨을 올려 스탯을 강화할 수 있습니다!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-300/45 bg-amber-950/50 px-3 py-1.5 text-xs font-extrabold text-amber-200 sm:text-sm">
              <Coins className="h-4 w-4 text-amber-300" />
              <span className="tabular-nums">{saveData.gold.toLocaleString()} G</span>
            </div>

            <button
              id="btn-close-deck"
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-slate-200 transition hover:bg-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Active 5-Slot Deck Bar (Mouse & Touch Drag-and-Drop Reorderable!) */}
        <div className="mt-3 rounded-2xl border border-sky-400/35 bg-[#121e33] p-2.5 sm:p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-sky-200">
            <span>
              출격 덱 슬롯 ({saveData.equippedDeck.length} / 5 장착 · 드래그로 순서 변경, 클릭하여 해제)
            </span>
            <button
              type="button"
              onClick={onDebugUnlockAll}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 hover:border-amber-300/60 hover:text-amber-200"
            >
              <Wrench className="h-3 w-3" />
              <span>테스트용: 골드 +1000G</span>
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }).map((_, idx) => {
              const uid = saveData.equippedDeck[idx]
              const unit = uid ? UNIT_MAP[uid] : null
              const lv = uid ? saveData.unitLevels[uid] ?? 1 : 1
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

        {/* All Guardians Grid (Unlocked + Silhouette Locked Preview) */}
        <div className="game-scroll mt-3 grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {UNITS.map((unit) => {
            const unlocked = saveData.unlockedUnits.includes(unit.id)
            const equipped = saveData.equippedDeck.includes(unit.id)
            const deckFull = saveData.equippedDeck.length >= 5
            const level = saveData.unitLevels[unit.id] ?? 1
            const mult = getUnitLevelMultiplier(level)
            const nextMult = getUnitLevelMultiplier(Math.min(10, level + 1))

            const curHp = Math.round(unit.hp * mult)
            const curAtk = Math.round(unit.atk * mult)
            const nextHp = Math.round(unit.hp * nextMult)
            const nextAtk = Math.round(unit.atk * nextMult)

            const upgCost = getUnitUpgradeCost(unit.id, level)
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
                        boxShadow: equipped && unit.rarity !== 'normal' ? `0 0 20px ${style.glowColor}` : 'none',
                      }
                    : undefined
                }
                className={`flex flex-col justify-between rounded-2xl border-2 p-3 transition ${
                  unlocked
                    ? unit.rarity === 'normal'
                      ? 'bg-[#121c30]/75'
                      : ''
                    : 'border-slate-700/60 bg-slate-900/80'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[10px] font-black ${style.badgeClass}`}
                    >
                      {unit.rarity === 'legendary' && <Crown className="h-3 w-3" />}
                      {unit.rarityLabel}
                    </span>

                    {unlocked ? (
                      <span className="rounded-lg bg-amber-500/20 px-2 py-0.5 text-[11px] font-extrabold text-amber-200">
                        Lv.{level} / 10
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                        <Lock className="h-3 w-3" /> 미해금
                      </span>
                    )}
                  </div>

                  {/* Portrait + Name */}
                  <div className="mt-2.5 flex items-center gap-3">
                    <div
                      className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-[#0f192d] ${
                        !unlocked ? 'brightness-0' : ''
                      }`}
                    >
                      <UnitPortrait unitId={unit.id} size={56} animated={unlocked} />
                      {!unlocked && (
                        <Lock className="absolute h-5 w-5 text-amber-200 drop-shadow invert" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display truncate text-base text-white">
                        {unlocked ? unit.name : `${unit.name} (???)`}
                      </h3>
                      <p className="text-[11px] font-semibold text-sky-200/85">
                        {unlocked ? unit.roleTag : unit.unlockCondition.description}
                      </p>
                      <div className="mt-1 text-[10px] text-slate-300">
                        소환 마나: <strong className="text-sky-200">{unit.cost}</strong>
                        {unit.maxActive !== null && (
                          <span className="ml-2 text-amber-200/90">· 최대 {unit.maxActive}기</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stats or Unlock Condition Box */}
                  {unlocked ? (
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-black/30 p-2 text-[11px]">
                      <div className="flex items-center gap-1 text-emerald-200">
                        <Heart className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span className="tabular-nums font-bold">{curHp.toLocaleString()}</span>
                        {upgCost !== null && (
                          <span className="text-[10px] text-emerald-400">
                            (+{nextHp - curHp})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-amber-200">
                        <Swords className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span className="tabular-nums font-bold">{curAtk.toLocaleString()}</span>
                        {upgCost !== null && (
                          <span className="text-[10px] text-amber-400">
                            (+{nextAtk - curAtk})
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-950/30 px-2.5 py-2.5 text-center text-xs font-bold text-amber-200">
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span>{unit.unlockCondition.description}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {unlocked && (
                  <div className="mt-3 flex gap-1.5">
                    <button
                      id={`btn-equip-${unit.id}`}
                      type="button"
                      disabled={(equipped && saveData.equippedDeck.length <= 1) || (!equipped && deckFull)}
                      onClick={() => onToggleEquip(unit.id)}
                      className={`flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-bold transition active:scale-95 ${
                        equipped
                          ? 'border-emerald-300/70 bg-emerald-600/30 text-emerald-100 hover:bg-rose-600/35 hover:border-rose-300/70 hover:text-rose-100'
                          : deckFull
                            ? 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-500'
                            : 'border-sky-300/65 bg-sky-600/35 text-sky-100 hover:bg-sky-500/45'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>장착중</span>
                        </>
                      ) : (
                        <span>{deckFull ? '덱 가득 참' : '덱에 장착'}</span>
                      )}
                    </button>

                    <button
                      id={`btn-upgrade-${unit.id}`}
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => onUpgradeUnit(unit.id)}
                      className={`flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-extrabold transition active:scale-95 ${
                        upgCost === null
                          ? 'border-amber-300/40 bg-amber-500/15 text-amber-200'
                          : canUpgrade
                            ? 'cursor-pointer border-amber-300 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow hover:brightness-110'
                            : 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowUpCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{upgCost === null ? 'MAX' : `강화 ${upgCost.toLocaleString()}G`}</span>
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
