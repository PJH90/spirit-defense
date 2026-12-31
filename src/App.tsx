import { BookOpen, Play, Sparkles, Users } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BottomControls } from './components/BottomControls'
import { CodexModal } from './components/CodexModal'
import { DeckUpgradeModal } from './components/DeckUpgradeModal'
import { GachaModal } from './components/GachaModal'
import { ResultModal } from './components/ResultModal'
import { StageClearModal } from './components/StageClearModal'
import { SummonBanner } from './components/SummonBanner'
import { TopHud } from './components/TopHud'
import { TutorialOverlay } from './components/TutorialOverlay'
import { UnitPortrait } from './components/UnitPortrait'
import { WorldMapModal } from './components/WorldMapModal'
import { UNITS } from './data/units'
import { soundManager } from './audio/soundManager'
import { renderBattlefield } from './engine/renderer'
import { GameSimulation } from './engine/simulation'
import {
  addDebugGold,
  addDebugStarShards,
  buyShrineUpgrade,
  loadSaveData,
  markTutorialCompleted,
  performGachaSummon,
  reorderEquippedDeck,
  toggleEquipUnit,
  unlockAllForDebug,
  upgradeUnitLevel,
} from './engine/storage'
import { preloadAllUnitAssets } from './engine/unitAssets'
import type { ActiveUltimateId, GachaPullResult, HudSnapshot, SaveData, ShrineUpgrades, UnitId } from './types/game'

interface ClickSpark {
  id: number
  x: number
  y: number
}

export function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData())
  const [bgmEnabled, setBgmEnabled] = useState(() => soundManager.isBgmEnabled())
  const [sfxEnabled, setSfxEnabled] = useState(() => soundManager.isSfxEnabled())
  const [codexOpen, setCodexOpen] = useState(false)
  const [deckOpen, setDeckOpen] = useState(false)
  const [gachaOpen, setGachaOpen] = useState(false)
  const [clickSparks, setClickSparks] = useState<ClickSpark[]>([])
  const sparkIdRef = useRef(1)
  const saveDataRef = useRef(saveData)
  saveDataRef.current = saveData

  useEffect(() => {
    preloadAllUnitAssets()
  }, [])

  // Global tactile click SFX + starlight ripple on any enabled button interaction
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      soundManager.unlock()
      const target = e.target as HTMLElement | null
      const btn = target?.closest('button')
      if (!btn || (btn as HTMLButtonElement).disabled) return

      soundManager.playUiClick()
      const id = sparkIdRef.current++
      setClickSparks((prev) => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY }])
      window.setTimeout(() => {
        setClickSparks((prev) => prev.filter((s) => s.id !== id))
      }, 340)
    }

    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [])

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const simRef = useRef<GameSimulation | null>(null)

  const [hud, setHud] = useState<HudSnapshot>(() => {
    const temp = new GameSimulation(
      loadSaveData(),
      () => {},
      () => {},
    )
    return temp.getHudSnapshot()
  })

  // Initialize simulation once
  if (!simRef.current) {
    simRef.current = new GameSimulation(
      saveData,
      (nextSave) => setSaveData(nextSave),
      (snapshot) => setHud(snapshot),
    )
  }

  useEffect(() => {
    simRef.current?.updateSaveRef(saveData)
  }, [saveData])

  // 60fps Canvas simulation & rendering loop
  useEffect(() => {
    let rafId = 0
    let lastTime = performance.now()

    const renderLoop = (now: number) => {
      const dt = (now - lastTime) / 1000
      lastTime = now

      const sim = simRef.current
      const canvas = canvasRef.current
      if (sim && canvas) {
        sim.step(dt)
        const ctx = canvas.getContext('2d')
        if (ctx) {
          renderBattlefield(ctx, canvas.width, canvas.height, sim)
        }
      }

      rafId = requestAnimationFrame(renderLoop)
    }

    rafId = requestAnimationFrame(renderLoop)
    return () => cancelAnimationFrame(rafId)
  }, [])

  // Keep canvas crisp with container resize (aspect-preserving high-DPI)
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const syncSize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const targetW = Math.max(320, Math.floor(rect.width))
      const targetH = Math.max(220, Math.floor(rect.height))
      canvas.width = Math.round(targetW * dpr)
      canvas.height = Math.round(targetH * dpr)
    }

    syncSize()
    const ro = new ResizeObserver(syncSize)
    ro.observe(container)
    return () => ro.disconnect()
  }, [])

  const handleOpenWorldMap = useCallback(() => {
    setCodexOpen(false)
    setDeckOpen(false)
    setGachaOpen(false)
    simRef.current?.openWorldMap()
  }, [])

  const handleStartStage = useCallback((stageNum: number) => {
    setCodexOpen(false)
    setDeckOpen(false)
    setGachaOpen(false)
    simRef.current?.startStage(stageNum)
  }, [])

  const handleSummon = useCallback((unitId: UnitId) => {
    simRef.current?.summonUnit(unitId)
  }, [])

  const handleUpgradeMana = useCallback(() => {
    simRef.current?.upgradeManaSpring()
  }, [])

  const handleCastUltimate = useCallback((kind: ActiveUltimateId) => {
    simRef.current?.castActiveUltimate(kind)
  }, [])

  const handleTogglePause = useCallback(() => {
    simRef.current?.togglePause()
  }, [])

  const handleToggleSpeed = useCallback(() => {
    simRef.current?.toggleSpeed()
  }, [])

  const handleToggleBgm = useCallback(() => {
    setBgmEnabled(soundManager.toggleBgm())
  }, [])

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled(soundManager.toggleSfx())
  }, [])

  const handleRetire = useCallback(() => {
    simRef.current?.retireRun()
  }, [])

  const handleBuyShrine = useCallback((key: keyof ShrineUpgrades) => {
    setSaveData((prev) => {
      const updated = buyShrineUpgrade(prev, key)
      if (updated) {
        soundManager.playUpgrade()
        return updated
      }
      return prev
    })
  }, [])

  const handleToggleEquip = useCallback((unitId: UnitId) => {
    setSaveData((prev) => toggleEquipUnit(prev, unitId))
  }, [])

  const handleReorderDeck = useCallback((fromIdx: number, toIdx: number) => {
    setSaveData((prev) => reorderEquippedDeck(prev, fromIdx, toIdx))
  }, [])

  const handleUpgradeUnit = useCallback((unitId: UnitId) => {
    setSaveData((prev) => {
      const updated = upgradeUnitLevel(prev, unitId)
      if (updated) {
        soundManager.playUpgrade()
        return updated
      }
      return prev
    })
  }, [])

  const handleGachaSummon = useCallback((mode: 'single' | 'multi'): GachaPullResult[] | null => {
    const outcome = performGachaSummon(saveDataRef.current, mode)
    if (!outcome) return null
    setSaveData(outcome.save)
    return outcome.results
  }, [])

  const handleDebugAddGold = useCallback(() => {
    setSaveData((prev) => {
      soundManager.playUpgrade()
      return addDebugGold(prev, 1000)
    })
  }, [])

  const handleDebugAddShards = useCallback(() => {
    setSaveData((prev) => {
      soundManager.playUpgrade()
      return addDebugStarShards(prev, 3000)
    })
  }, [])

  const handleDebugUnlockAll = useCallback(() => {
    setSaveData((prev) => {
      soundManager.playUpgrade()
      return unlockAllForDebug(prev)
    })
  }, [])

  // Keyboard shortcuts (1-5 summon equipped deck slot, Q mana upgrade, E/R ultimates, Space pause, F speed)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (codexOpen || deckOpen || gachaOpen) {
        if (e.key === 'Escape') {
          setCodexOpen(false)
          setDeckOpen(false)
          setGachaOpen(false)
        }
        return
      }
      if (hud.phase !== 'playing') return

      const key = e.key.toLowerCase()
      if (key >= '1' && key <= '5') {
        const slotIdx = Number(key) - 1
        const unitId = saveData.equippedDeck[slotIdx]
        if (unitId) handleSummon(unitId)
      } else if (key === 'q') handleUpgradeMana()
      else if (key === 'e') handleCastUltimate('meteor_strike')
      else if (key === 'r') handleCastUltimate('divine_blessing')
      else if (key === 'f') handleToggleSpeed()
      else if (e.code === 'Space') {
        e.preventDefault()
        handleTogglePause()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    codexOpen,
    deckOpen,
    gachaOpen,
    hud.phase,
    saveData.equippedDeck,
    handleSummon,
    handleUpgradeMana,
    handleCastUltimate,
    handleTogglePause,
    handleToggleSpeed,
  ])

  // Sync dynamic BGM track with screen & boss state
  const hasActiveBoss = hud.activeBoss !== null
  useEffect(() => {
    if (hud.phase === 'title' || hud.phase === 'world_map' || codexOpen || deckOpen || gachaOpen) {
      soundManager.setBgmTrack('lobby')
    } else if (hud.phase === 'playing' || hud.phase === 'relic_select') {
      soundManager.setBgmTrack(hasActiveBoss ? 'boss' : 'battle')
    } else {
      soundManager.setBgmTrack('none')
    }
  }, [hud.phase, hasActiveBoss, codexOpen, deckOpen, gachaOpen])

  return (
    <main className="safe-shell relative flex h-dvh w-screen flex-col overflow-hidden bg-[#152035]">
      {/* Top HUD */}
      <TopHud
        hud={hud}
        saveData={saveData}
        bgmEnabled={bgmEnabled}
        sfxEnabled={sfxEnabled}
        onTogglePause={handleTogglePause}
        onToggleSpeed={handleToggleSpeed}
        onToggleBgm={handleToggleBgm}
        onToggleSfx={handleToggleSfx}
        onOpenCodex={() => setCodexOpen(true)}
        onRetire={handleRetire}
      />

      {/* Central 60fps HTML5 Canvas Battlefield (fills 100% of remaining viewport height cleanly) */}
      <div className="short-canvas-wrap relative flex min-h-0 flex-1 items-center justify-center px-2.5 py-1 sm:px-4">
        <div
          ref={containerRef}
          className="relative h-full w-full max-w-[1360px] overflow-hidden rounded-2xl border-2 border-amber-300/35 bg-[#1b2b4a] shadow-[0_14px_40px_rgba(6,11,22,0.55)]"
        >
          <canvas ref={canvasRef} id="battlefield-canvas" className="block h-full w-full" />

          {/* High-tier USR / Legendary Golden Entrance Banner */}
          <SummonBanner event={hud.bannerEvent} />

          {/* 1-Time Contextual Reactive Tactical Hint Bubble */}
          {hud.tacticalHintText && hud.phase === 'playing' && (
            <div className="pointer-events-none absolute top-3 left-1/2 z-25 w-[92%] max-w-md -translate-x-1/2 animate-modal-pop">
              <div className="flex items-center justify-center gap-2 rounded-2xl border-2 border-amber-300/85 bg-[#101b30]/95 px-4 py-2 text-center text-xs font-bold text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.35)] sm:text-sm">
                <span>💡 {hud.tacticalHintText}</span>
              </div>
            </div>
          )}

          {/* Stage 1 Interactive Spotlight Tutorial (only once) */}
          {hud.phase === 'playing' && hud.wave === 1 && !saveData.tutorialCompleted && (
            <TutorialOverlay
              hud={hud}
              onComplete={() => setSaveData((prev) => markTutorialCompleted(prev))}
            />
          )}

          {/* Pause Overlay */}
          {hud.phase === 'playing' && hud.isPaused && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/55 backdrop-blur-[2px]">
              <div className="hud-panel rounded-3xl px-7 py-5 text-center">
                <div className="font-display text-2xl text-amber-200 sm:text-3xl">일시정지</div>
                <p className="short-hide mt-1 text-xs text-slate-300">
                  잠시 숨을 고르고 수호신 소환 전략을 세워보세요.
                </p>
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="mt-3 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2 font-display text-base text-white shadow-lg transition hover:brightness-110 active:scale-95 sm:text-lg"
                >
                  <Play className="h-4 w-4 fill-white sm:h-5 sm:w-5" />
                  <span>전투 재개</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls: Mana Spring Upgrade + Equipped 5-Slot Summon Cards + Player Active Ultimates */}
      <BottomControls
        hud={hud}
        equippedDeck={saveData.equippedDeck}
        unitLevels={saveData.unitLevels}
        unitTranscendence={saveData.unitTranscendence}
        onSummon={handleSummon}
        onUpgradeMana={handleUpgradeMana}
        onCastUltimate={handleCastUltimate}
      />

      {/* Title Screen Overlay */}
      {hud.phase === 'title' && (
        <div
          id="title-overlay"
          className="safe-shell fixed inset-0 z-30 flex items-center justify-center bg-gradient-to-b from-[#13213c]/78 via-[#152442]/74 to-[#13213c]/86 p-2.5 backdrop-blur-xs sm:p-4"
        >
          <div className="short-title-card animate-modal-pop hud-panel flex max-h-[96dvh] w-full max-w-2xl flex-col items-center justify-center rounded-3xl px-5 py-4 text-center sm:px-9 sm:py-7">
            <div className="short-hide inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>클릭·터치만으로 즐기는 1라인 로그라이크 디펜스</span>
            </div>

            <h1 className="font-display mt-1 text-2xl leading-tight text-amber-100 drop-shadow sm:mt-3 sm:text-4xl">
              쪼꼬미 수호신 대전
            </h1>

            <p className="short-hide mt-2 max-w-lg text-xs leading-relaxed text-slate-200 sm:text-sm">
              스테이지를 돌파해 <strong className="text-amber-200">수호신 동료</strong>를 영입하고,
              별빛 소환과 초월 강화로 완성한 <strong className="text-sky-200">5인 덱</strong>으로{' '}
              <strong className="text-rose-200">STAGE 20</strong> 정복에 도전하세요!
            </p>

            {/* Live Animated 5-Tier (13 Guardians) Lineup Preview */}
            <div className="mt-2.5 flex flex-wrap items-end justify-center gap-1.5 sm:mt-4 sm:gap-2">
              {UNITS.map((u) => {
                const isUnlocked = saveData.unlockedUnits.includes(u.id)
                const portraitSize =
                  u.rarity === 'legendary'
                    ? 48
                    : u.rarity === 'usr'
                      ? 44
                      : u.rarity === 'sr'
                        ? 40
                        : u.rarity === 'rare'
                          ? 38
                          : 34
                return (
                  <div
                    key={u.id}
                    className={`flex w-[64px] flex-col items-center rounded-xl border border-amber-300/25 bg-[#121e33]/85 px-1 py-1 sm:w-[78px] sm:rounded-2xl sm:px-2 sm:py-1.5 ${
                      !isUnlocked ? 'opacity-70' : ''
                    }`}
                  >
                    <div className={!isUnlocked ? 'brightness-0' : ''}>
                      <UnitPortrait unitId={u.id} size={portraitSize} animated={isUnlocked} className="short-title-portrait" />
                    </div>
                    <span className="mt-0.5 text-[9px] font-bold text-amber-200 sm:text-[10px]">{u.rarityShort}</span>
                    <span className="max-w-full truncate text-[9px] font-medium text-slate-200 sm:text-[10px]">
                      {isUnlocked ? u.name : '???'}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Primary CTA Buttons */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-6 sm:gap-3">
              <button
                id="btn-start-game"
                type="button"
                onClick={handleOpenWorldMap}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 px-7 py-2 font-display text-lg text-white shadow-[0_0_28px_rgba(251,191,36,0.5)] transition hover:scale-[1.03] hover:brightness-110 active:scale-95 sm:px-8 sm:py-3 sm:text-xl"
              >
                <Play className="h-4 w-4 fill-white sm:h-5 sm:w-5" />
                <span>출격하기</span>
              </button>

              <button
                id="btn-title-gacha"
                type="button"
                onClick={() => setGachaOpen(true)}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border border-fuchsia-300/75 bg-gradient-to-r from-fuchsia-600/80 to-purple-600/80 px-4 py-2 text-xs font-extrabold text-white shadow-[0_0_18px_rgba(192,132,252,0.45)] transition hover:brightness-110 active:scale-95 sm:px-5 sm:py-3 sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-amber-200" />
                <span>별빛 소환</span>
              </button>

              <button
                id="btn-title-deck"
                type="button"
                onClick={() => setDeckOpen(true)}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border border-sky-300/45 bg-sky-600/25 px-4 py-2 text-xs font-bold text-sky-100 transition hover:bg-sky-500/40 active:scale-95 sm:px-5 sm:py-3 sm:text-sm"
              >
                <Users className="h-4 w-4 text-sky-300" />
                <span>덱 편성 · 강화</span>
              </button>

              <button
                id="btn-title-codex"
                type="button"
                onClick={() => setCodexOpen(true)}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border border-amber-300/45 bg-[#1b2b48] px-4 py-2 text-xs font-bold text-amber-100 transition hover:bg-[#24385c] active:scale-95 sm:px-5 sm:py-3 sm:text-sm"
              >
                <BookOpen className="h-4 w-4 text-amber-300" />
                <span>도감 · 축복</span>
              </button>
            </div>

            <div className="short-hide mt-2.5 text-xs font-medium text-amber-200/80">
              해금 스테이지 STAGE {saveData.unlockedStages} · 보유 골드 {saveData.gold.toLocaleString()} G · 별빛 조각{' '}
              {saveData.starShards.toLocaleString()}★
            </div>
          </div>
        </div>
      )}

      {/* Angry Birds-Style Stage Select World Map */}
      {hud.phase === 'world_map' && (
        <WorldMapModal
          saveData={saveData}
          onSelectStage={handleStartStage}
          onOpenDeck={() => setDeckOpen(true)}
          onOpenGacha={() => setGachaOpen(true)}
          onOpenCodex={() => setCodexOpen(true)}
          onDebugAddGold={handleDebugAddGold}
          onDebugAddShards={handleDebugAddShards}
          onDebugUnlockAll={handleDebugUnlockAll}
        />
      )}

      {/* Stage Victory + Guardian Join Fanfare Modal */}
      {hud.phase === 'stage_clear' && hud.stageClearResult && (
        <StageClearModal
          result={hud.stageClearResult}
          onNextStage={handleStartStage}
          onRetryStage={handleStartStage}
          onOpenWorldMap={handleOpenWorldMap}
          onOpenDeck={() => setDeckOpen(true)}
        />
      )}

      {/* Defeat / Result Summary Modal */}
      {hud.phase === 'gameover' && hud.summary && (
        <ResultModal
          summary={hud.summary}
          bestWave={saveData.bestWave}
          onRestart={() => handleStartStage(hud.wave)}
          onOpenWorldMap={handleOpenWorldMap}
          onOpenCodex={() => setCodexOpen(true)}
        />
      )}

      {/* Starlight Altar Gacha Modal */}
      {gachaOpen && (
        <GachaModal
          saveData={saveData}
          onClose={() => setGachaOpen(false)}
          onSummon={handleGachaSummon}
          onDebugAddShards={handleDebugAddShards}
        />
      )}

      {/* Guardian Deck & Gold Level-Up Modal */}
      {deckOpen && (
        <DeckUpgradeModal
          saveData={saveData}
          onClose={() => setDeckOpen(false)}
          onToggleEquip={handleToggleEquip}
          onReorderDeck={handleReorderDeck}
          onUpgradeUnit={handleUpgradeUnit}
          onDebugAddGold={handleDebugAddGold}
          onDebugAddShards={handleDebugAddShards}
          onDebugUnlockAll={handleDebugUnlockAll}
        />
      )}

      {/* Unit Codex & Star Shard Permanent Blessing Modal */}
      {codexOpen && (
        <CodexModal saveData={saveData} onClose={() => setCodexOpen(false)} onBuyShrine={handleBuyShrine} />
      )}

      {/* Global Click Starlight Ripple Overlay */}
      {clickSparks.map((s) => (
        <div
          key={s.id}
          style={{ left: s.x, top: s.y }}
          className="click-ripple-ring pointer-events-none fixed z-[9999] h-11 w-11 rounded-full border-2 border-amber-200/90 bg-amber-300/20 shadow-[0_0_14px_rgba(253,224,71,0.75)]"
        />
      ))}

      {/* Mobile Portrait Orientation Guidance Overlay */}
      <div
        id="portrait-rotate-overlay"
        className="portrait-rotate-overlay safe-shell fixed inset-0 z-[100] flex-col items-center justify-center bg-[#0c1424]/95 px-6 text-center backdrop-blur-md"
      >
        <div className="hud-panel max-w-xs rounded-3xl p-6 shadow-2xl">
          <div className="animate-bounce text-4xl">📱🔄</div>
          <h2 className="font-display mt-3 text-xl text-amber-200">화면을 가로로 회전해 주세요</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            &lt;쪼꼬미 수호신 대전&gt;은 1라인 횡스크롤 전장을 한눈에 볼 수 있는{' '}
            <strong className="text-sky-200">가로 모드(Landscape)</strong>에 최적화되어 있습니다.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-200">
            가로로 돌리면 즉시 전체 화면으로 시작됩니다
          </div>
        </div>
      </div>
    </main>
  )
}

export default App
