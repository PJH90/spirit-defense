import { ArrowUpCircle, Award, Droplets, Heart, Info, Lock, Shield, Sparkles, Star, Swords, X } from 'lucide-react'
import { useState } from 'react'
import { RARITY_STYLES, UNIT_MAP, UNITS } from '../data/units'
import { getShrineUpgradeCost } from '../engine/storage'
import type { SaveData, ShrineUpgrades, UnitId } from '../types/game'
import { UnitPortrait } from './UnitPortrait'

interface CodexModalProps {
  saveData: SaveData
  onClose: () => void
  onBuyShrine: (key: keyof ShrineUpgrades) => void
}

const SHRINE_ITEMS: Array<{
  key: keyof ShrineUpgrades
  name: string
  desc: string
  perLv: string
  icon: typeof Star
  accent: string
}> = [
  {
    key: 'startingManaLv',
    name: '마나 샘 축복',
    desc: '전투 시작 시 보유 마나가 영구적으로 증가합니다.',
    perLv: '레벨당 +25 시작 마나',
    icon: Droplets,
    accent: '#38bdf8',
  },
  {
    key: 'sanctuaryHpLv',
    name: '세계수 성벽 축복',
    desc: '정령 성소의 최대 체력이 영구적으로 증가합니다.',
    perLv: '레벨당 +150 성소 체력',
    icon: Heart,
    accent: '#4ade80',
  },
  {
    key: 'spiritPowerLv',
    name: '별빛 수호신 가호',
    desc: '모든 정령과 수호신의 공격력·체력이 증가합니다.',
    perLv: '레벨당 +6% 공격·체력',
    icon: Swords,
    accent: '#fbbf24',
  },
]

export function CodexModal({ saveData, onClose, onBuyShrine }: CodexModalProps) {
  const [selectedUnitId, setSelectedUnitId] = useState<UnitId | null>(null)
  const discoveredCount = UNITS.filter((u) => saveData.codex[u.id]?.discovered).length
  const selectedUnit = selectedUnitId ? UNIT_MAP[selectedUnitId] : null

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
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-200 sm:px-3 sm:py-1.5 sm:text-sm">
              <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300 sm:h-4 sm:w-4" />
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
          {/* Compact 5-Tier Unit Encyclopedia Tiles (Portrait + Name, tap for details) */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-amber-200 sm:text-sm">
              <span className="flex items-center gap-1.5">
                <Shield className="h-4 w-4" />
                <span>정령 & 수호신 도감 (터치하여 상세 보기)</span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-2.5">
              {UNITS.map((unit) => {
                const entry = saveData.codex[unit.id] ?? { discovered: false, summonCount: 0 }
                const unlocked = saveData.unlockedUnits.includes(unit.id)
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
                    <span className={`rounded border px-1.5 py-0.5 text-[9px] font-black ${style.badgeClass}`}>
                      {unit.rarityLabel}
                    </span>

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

          {/* Permanent Star Shard Shrine Upgrades */}
          <div className="mt-4 sm:mt-5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-200 sm:text-sm">
              <Sparkles className="h-4 w-4" />
              <span>별조각 영구 축복 (다음 전투부터 자동 적용)</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {SHRINE_ITEMS.map((item) => {
                const lv = saveData.shrine[item.key]
                const cost = getShrineUpgradeCost(item.key, lv)
                const canBuy = cost !== null && saveData.starShards >= cost
                const Icon = item.icon

                return (
                  <div
                    key={item.key}
                    className="flex flex-col justify-between rounded-2xl border border-amber-300/25 bg-[#152239] p-3"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Icon className="h-4 w-4" style={{ color: item.accent }} />
                          <span className="font-display text-sm text-white sm:text-base">{item.name}</span>
                        </div>
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                          Lv.{lv}/8
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-300">{item.desc}</p>
                      <div className="mt-0.5 text-[11px] font-bold text-sky-200">{item.perLv}</div>
                    </div>

                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => onBuyShrine(item.key)}
                      className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition active:scale-95 ${
                        cost === null
                          ? 'bg-amber-500/20 text-amber-200'
                          : canBuy
                            ? 'cursor-pointer bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:brightness-110'
                            : 'cursor-not-allowed bg-slate-800 text-slate-400'
                      }`}
                    >
                      <ArrowUpCircle className="h-3.5 w-3.5" />
                      <span>{cost === null ? 'MAX 달성' : `강화 (${cost} ★)`}</span>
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
