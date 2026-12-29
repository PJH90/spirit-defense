import {
  BookOpen,
  Castle,
  Clock,
  FastForward,
  Flag,
  Heart,
  Music,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { RELIC_MAP } from '../data/relics'
import type { HudSnapshot, SaveData } from '../types/game'

interface TopHudProps {
  hud: HudSnapshot
  saveData: SaveData
  bgmEnabled: boolean
  sfxEnabled: boolean
  onTogglePause: () => void
  onToggleSpeed: () => void
  onToggleBgm: () => void
  onToggleSfx: () => void
  onOpenCodex: () => void
  onRetire: () => void
}

export function TopHud({
  hud,
  saveData,
  bgmEnabled,
  sfxEnabled,
  onTogglePause,
  onToggleSpeed,
  onToggleBgm,
  onToggleSfx,
  onOpenCodex,
  onRetire,
}: TopHudProps) {
  const hpPct = Math.max(0, Math.min(100, (hud.sanctuaryHp / Math.max(1, hud.sanctuaryMaxHp)) * 100))
  const totalShards = saveData.starShards + (hud.phase === 'playing' || hud.phase === 'relic_select' ? hud.runShards : 0)

  return (
    <header className="short-top-wrap relative z-20 w-full shrink-0 px-2.5 pt-2 pb-1 sm:px-4">
      <div className="short-top-panel hud-panel mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-1.5 sm:px-4">
        {/* Left: Stage, Sanctuary HP, Shards */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Stage Badge */}
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-[#152035] px-2 py-1 sm:px-3 sm:py-1.5">
            <span id="stage-badge" className="font-display text-sm leading-none text-amber-300 sm:text-base">
              STAGE {hud.wave}
              <span className="short-hide hidden text-xs text-amber-200/70 sm:inline">/{hud.maxStage}</span>
            </span>
          </div>

          {/* Sanctuary HP Bar */}
          <div className="flex items-center gap-1.5 rounded-xl border border-rose-300/25 bg-[#152035] px-2 py-1 sm:px-3 sm:py-1.5">
            <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-400 text-rose-400 sm:h-4 sm:w-4" />
            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold leading-none text-slate-200 sm:text-[11px]">
                <span className="short-hide hidden sm:inline">성소</span>
                <span className="tabular-nums text-rose-200">
                  {hud.sanctuaryHp.toLocaleString()}
                  <span className="short-hide hidden md:inline"> / {hud.sanctuaryMaxHp.toLocaleString()}</span>
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-14 overflow-hidden rounded-full bg-slate-800 sm:mt-1 sm:h-2 sm:w-24">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    hpPct > 35
                      ? 'bg-gradient-to-r from-emerald-500 to-lime-300'
                      : 'bg-gradient-to-r from-rose-600 to-amber-400'
                  }`}
                  style={{ width: `${hpPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Star Shards Counter */}
          <div
            className="flex items-center gap-1 rounded-xl border border-amber-300/30 bg-[#152035] px-2 py-1 text-xs font-bold text-amber-200 sm:px-2.5 sm:py-1.5 sm:text-sm"
            title="영구 재화: 별조각 (도감 & 성소 축복에 사용)"
          >
            <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300 sm:h-4 sm:w-4" />
            <span className="tabular-nums">{totalShards.toLocaleString()}</span>
          </div>
        </div>

        {/* Center: Active Boss HP Bar OR Enemy Base Siege HP Bar */}
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-0.5 sm:px-1">
          {hud.activeBoss ? (
            <div
              id="boss-hp-bar"
              className="flex w-full min-w-[195px] max-w-md items-center gap-1.5 rounded-xl border border-rose-400/60 bg-rose-950/75 px-2 py-1 shadow-lg sm:gap-2 sm:px-2.5 sm:py-1.5"
            >
              <ShieldAlert className="short-hide h-3.5 w-3.5 shrink-0 text-rose-300 sm:h-4 sm:w-4" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold sm:text-xs">
                  <span className="min-w-0 flex-1 truncate text-rose-100">{hud.activeBoss.name}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    {hud.activeBoss.statusImmuneRemaining > 0 && (
                      <span
                        id="boss-immune-badge"
                        className="rounded border border-amber-300/60 bg-amber-400/25 px-1 py-0.5 text-[9px] font-extrabold leading-none text-amber-200 sm:text-[10px]"
                      >
                        면역 {Math.ceil(hud.activeBoss.statusImmuneRemaining)}s
                      </span>
                    )}
                    <span className="tabular-nums text-amber-200">{hud.activeBoss.hpPercent}%</span>
                  </div>
                </div>
                <div className="mt-0.5 h-2 w-full overflow-hidden rounded-full bg-slate-900/90 sm:mt-1 sm:h-2.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300 transition-all duration-150"
                    style={{ width: `${hud.activeBoss.hpPercent}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div
              id="enemy-base-hp-bar"
              className="flex w-full min-w-[180px] max-w-md items-center gap-1.5 rounded-xl border border-purple-400/45 bg-[#1b1630]/85 px-2.5 py-1 shadow-lg sm:gap-2 sm:py-1.5"
            >
              <Castle className="short-hide h-3.5 w-3.5 shrink-0 text-rose-300 sm:h-4 sm:w-4" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold sm:text-xs">
                  <span className="min-w-0 flex-1 truncate text-rose-200">{hud.enemyBase.name}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    {hud.timeStopRemaining > 0 && (
                      <span className="flex items-center gap-0.5 rounded bg-fuchsia-500/30 px-1 py-0.5 text-[9px] text-fuchsia-100">
                        <Clock className="h-2.5 w-2.5" />
                        {hud.timeStopRemaining.toFixed(1)}s
                      </span>
                    )}
                    <span className="tabular-nums text-amber-200">
                      {hud.enemyBase.hp.toLocaleString()} ({hud.enemyBase.hpPercent}%)
                    </span>
                  </div>
                </div>
                <div className="mt-0.5 h-2 w-full overflow-hidden rounded-full bg-slate-900/90 sm:mt-1 sm:h-2.5">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      hud.enemyBase.crisisTriggered
                        ? 'bg-gradient-to-r from-rose-600 to-amber-400'
                        : 'bg-gradient-to-r from-fuchsia-500 to-rose-400'
                    }`}
                    style={{ width: `${hud.enemyBase.hpPercent}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Touch-friendly Speed, Pause, Audio, Codex, Retire */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            id="btn-speed-toggle"
            type="button"
            onClick={onToggleSpeed}
            className={`flex min-h-[32px] cursor-pointer items-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-bold transition active:scale-95 sm:min-h-[36px] sm:px-2.5 sm:text-xs ${
              hud.speedMultiplier === 2
                ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                : 'border-slate-500/40 bg-[#152035] text-slate-200 hover:border-amber-300/50'
            }`}
            title="게임 속도 전환 (단축키 F)"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span className="tabular-nums">{hud.speedMultiplier}x</span>
          </button>

          <button
            id="btn-pause-toggle"
            type="button"
            onClick={onTogglePause}
            disabled={hud.phase !== 'playing'}
            className={`flex min-h-[32px] cursor-pointer items-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-45 sm:min-h-[36px] sm:px-2.5 sm:text-xs ${
              hud.isPaused
                ? 'border-emerald-300 bg-emerald-500/25 text-emerald-100'
                : 'border-slate-500/40 bg-[#152035] text-slate-200 hover:border-amber-300/50'
            }`}
            title="일시정지 (단축키 Space)"
          >
            {hud.isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span className="short-hide hidden sm:inline">{hud.isPaused ? '재개' : '일시정지'}</span>
          </button>

          <button
            id="btn-bgm-toggle"
            type="button"
            onClick={onToggleBgm}
            className={`flex min-h-[32px] cursor-pointer items-center gap-1 rounded-xl border px-2 py-1 text-[10px] font-bold transition active:scale-95 sm:min-h-[36px] sm:px-2 sm:text-[11px] ${
              bgmEnabled
                ? 'border-sky-400/45 bg-sky-500/15 text-sky-200 hover:border-sky-300'
                : 'border-slate-600/50 bg-[#152035] text-slate-400 hover:border-slate-400'
            }`}
            title={bgmEnabled ? '배경음악(BGM) 끄기' : '배경음악(BGM) 켜기'}
          >
            <Music className={`h-3.5 w-3.5 ${bgmEnabled ? 'text-sky-300' : 'text-slate-500'}`} />
            <span className="short-hide hidden sm:inline">BGM</span>
          </button>

          <button
            id="btn-sfx-toggle"
            type="button"
            onClick={onToggleSfx}
            className={`flex min-h-[32px] cursor-pointer items-center gap-1 rounded-xl border px-2 py-1 text-[10px] font-bold transition active:scale-95 sm:min-h-[36px] sm:px-2 sm:text-[11px] ${
              sfxEnabled
                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:border-emerald-300'
                : 'border-slate-600/50 bg-[#152035] text-slate-400 hover:border-slate-400'
            }`}
            title={sfxEnabled ? '효과음(SFX) 끄기' : '효과음(SFX) 켜기'}
          >
            {sfxEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-rose-400" />
            )}
            <span className="short-hide hidden sm:inline">SFX</span>
          </button>

          <button
            id="btn-open-codex"
            type="button"
            onClick={onOpenCodex}
            className="flex min-h-[32px] cursor-pointer items-center gap-1 rounded-xl border border-amber-300/40 bg-amber-500/15 px-2 py-1 text-[11px] font-bold text-amber-100 transition hover:bg-amber-500/25 active:scale-95 sm:min-h-[36px] sm:px-2.5 sm:text-xs"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-300" />
            <span>도감</span>
          </button>

          {hud.phase === 'playing' && (
            <button
              id="btn-retire-run"
              type="button"
              onClick={onRetire}
              className="flex min-h-[32px] cursor-pointer items-center gap-1 rounded-xl border border-slate-500/35 bg-[#152035] px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-rose-400/50 hover:text-rose-200 active:scale-95 sm:min-h-[36px] sm:text-xs"
              title="현재 기록 정산 및 결과 카드 보기"
            >
              <Flag className="h-3.5 w-3.5" />
              <span className="short-hide hidden lg:inline">정산</span>
            </button>
          )}
        </div>
      </div>

      {/* Stage Environmental Gimmick Banner + Collected Relics Strip */}
      <div className="mx-auto mt-1 flex max-w-[1360px] items-center justify-between gap-2 overflow-x-auto pb-0.5 game-scroll">
        {/* Environmental Gimmick Pill */}
        <div
          id="stage-gimmick-banner"
          title={hud.stageFailures >= 3 ? hud.gimmick.tip : undefined}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-0.5 text-[11px] font-bold shadow-sm"
          style={{
            borderColor: `${hud.gimmick.badgeColor}70`,
            backgroundColor: 'rgba(18, 28, 48, 0.92)',
          }}
        >
          <Sparkles className="h-3 w-3 shrink-0" style={{ color: hud.gimmick.badgeColor }} />
          <span style={{ color: hud.gimmick.badgeColor }}>[{hud.gimmick.name}]</span>
          <span className="text-slate-200">{hud.gimmick.summary}</span>
          {hud.stageFailures >= 3 && (
            <span className="border-l border-white/15 pl-1.5 text-amber-200/95">
              {hud.gimmick.tip}
            </span>
          )}
        </div>

        {/* Collected Roguelike Relics */}
        {hud.activeRelics.length > 0 && (
          <div id="active-relics-strip" className="flex shrink-0 items-center gap-1">
            <span className="short-hide text-[11px] font-bold text-amber-200/80">보유 유물</span>
            {hud.activeRelics.map((item) => {
              const relic = RELIC_MAP[item.id]
              if (!relic) return null
              return (
                <div
                  key={item.id}
                  title={`${relic.name}: ${relic.shortEffect}`}
                  className="flex shrink-0 items-center gap-1 rounded-lg border border-amber-300/30 bg-[#1a253b]/90 px-2 py-0.5 text-[11px] font-medium text-amber-50"
                >
                  <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: relic.accent }} />
                  <span>{relic.name}</span>
                  {item.stacks > 1 && <span className="font-bold text-amber-300">x{item.stacks}</span>}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </header>
  )
}
