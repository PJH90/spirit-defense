import type { Rarity } from '../types/game'

export type BgmTrack = 'none' | 'lobby' | 'battle' | 'boss'

interface AudioSettings {
  bgmEnabled: boolean
  sfxEnabled: boolean
}

const AUDIO_SETTINGS_KEY = 'spirit_defense_audio_settings_v1'

const BGM_MP3_PATHS: Record<Exclude<BgmTrack, 'none'>, string> = {
  lobby: '/audio/bgm_lobby.mp3',
  battle: '/audio/bgm_battle.mp3',
  boss: '/audio/bgm_boss.mp3',
}

interface ActiveTrackHandle {
  track: Exclude<BgmTrack, 'none'>
  gainNode: GainNode
  stop: () => void
}

function loadAudioSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(AUDIO_SETTINGS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AudioSettings>
      return {
        bgmEnabled: parsed.bgmEnabled !== false,
        sfxEnabled: parsed.sfxEnabled !== false,
      }
    }
  } catch {
    // ignore storage errors
  }
  return { bgmEnabled: true, sfxEnabled: true }
}

function saveAudioSettings(settings: AudioSettings): void {
  try {
    localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // ignore storage errors
  }
}

class SoundManager {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private bgmBus: GainNode | null = null
  private sfxBus: GainNode | null = null
  private sfxCompressor: DynamicsCompressorNode | null = null

  private settings: AudioSettings = loadAudioSettings()
  private currentTrack: BgmTrack = 'none'
  private activeBgm: ActiveTrackHandle | null = null
  private mp3Availability = new Map<Exclude<BgmTrack, 'none'>, 'unknown' | 'mp3' | 'synth'>()
  private trackSwitchSeq = 0

  // Polyphony & per-sound cooldown throttling
  private activeVoices = 0
  private readonly maxVoices = 16
  private lastTimes = new Map<string, number>()

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()

      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 1
      this.masterGain.connect(this.ctx.destination)

      this.bgmBus = this.ctx.createGain()
      this.bgmBus.gain.value = this.settings.bgmEnabled ? 0.28 : 0
      this.bgmBus.connect(this.masterGain)

      this.sfxCompressor = this.ctx.createDynamicsCompressor()
      this.sfxCompressor.threshold.setValueAtTime(-18, this.ctx.currentTime)
      this.sfxCompressor.knee.setValueAtTime(18, this.ctx.currentTime)
      this.sfxCompressor.ratio.setValueAtTime(8, this.ctx.currentTime)
      this.sfxCompressor.attack.setValueAtTime(0.003, this.ctx.currentTime)
      this.sfxCompressor.release.setValueAtTime(0.15, this.ctx.currentTime)

      this.sfxBus = this.ctx.createGain()
      this.sfxBus.gain.value = this.settings.sfxEnabled ? 0.85 : 0
      this.sfxCompressor.connect(this.sfxBus)
      this.sfxBus.connect(this.masterGain)
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  public unlock(): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    if (this.settings.bgmEnabled && this.currentTrack !== 'none' && !this.activeBgm) {
      void this.startTrack(this.currentTrack)
    }
  }

  // --- Settings API ---
  public isBgmEnabled(): boolean {
    return this.settings.bgmEnabled
  }

  public isSfxEnabled(): boolean {
    return this.settings.sfxEnabled
  }

  public setBgmEnabled(enabled: boolean): void {
    this.settings.bgmEnabled = enabled
    saveAudioSettings(this.settings)
    const ctx = this.ensureContext()
    if (ctx && this.bgmBus) {
      const now = ctx.currentTime
      this.bgmBus.gain.cancelScheduledValues(now)
      this.bgmBus.gain.setValueAtTime(this.bgmBus.gain.value, now)
      this.bgmBus.gain.linearRampToValueAtTime(enabled ? 0.28 : 0, now + 0.25)
    }
    if (enabled && this.currentTrack !== 'none' && !this.activeBgm) {
      void this.startTrack(this.currentTrack)
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.settings.sfxEnabled = enabled
    saveAudioSettings(this.settings)
    const ctx = this.ensureContext()
    if (ctx && this.sfxBus) {
      const now = ctx.currentTime
      this.sfxBus.gain.cancelScheduledValues(now)
      this.sfxBus.gain.setValueAtTime(this.sfxBus.gain.value, now)
      this.sfxBus.gain.linearRampToValueAtTime(enabled ? 0.85 : 0, now + 0.08)
    }
  }

  public toggleBgm(): boolean {
    const next = !this.settings.bgmEnabled
    this.setBgmEnabled(next)
    return next
  }

  public toggleSfx(): boolean {
    const next = !this.settings.sfxEnabled
    this.setSfxEnabled(next)
    return next
  }

  // Backward-compatible mute helpers
  public setMuted(muted: boolean): void {
    this.setBgmEnabled(!muted)
    this.setSfxEnabled(!muted)
  }

  public isMuted(): boolean {
    return !this.settings.bgmEnabled && !this.settings.sfxEnabled
  }

  // --- Dynamic BGM Controller ---
  public setBgmTrack(track: BgmTrack): void {
    if (this.currentTrack === track) return
    this.currentTrack = track
    const seq = ++this.trackSwitchSeq

    if (track === 'none') {
      this.fadeOutActiveBgm(0.45)
      return
    }

    const ctx = this.ctx
    if (!ctx || ctx.state === 'suspended') {
      // Will auto-start on first user interaction via unlock()
      return
    }

    void this.startTrack(track, seq)
  }

  private fadeOutActiveBgm(durationSec = 0.55): void {
    const prev = this.activeBgm
    this.activeBgm = null
    if (!prev || !this.ctx) return
    const now = this.ctx.currentTime
    prev.gainNode.gain.cancelScheduledValues(now)
    prev.gainNode.gain.setValueAtTime(prev.gainNode.gain.value, now)
    prev.gainNode.gain.linearRampToValueAtTime(0.0001, now + durationSec)
    window.setTimeout(() => {
      prev.stop()
    }, Math.ceil(durationSec * 1000) + 60)
  }

  private async probeMp3(track: Exclude<BgmTrack, 'none'>): Promise<'mp3' | 'synth'> {
    const cached = this.mp3Availability.get(track)
    if (cached && cached !== 'unknown') return cached
    const url = BGM_MP3_PATHS[track]
    try {
      const res = await fetch(url, { method: 'HEAD' })
      const contentType = res.headers.get('content-type') ?? ''
      if (res.ok && !contentType.includes('text/html') && (contentType.includes('audio') || contentType.includes('octet-stream') || contentType === '')) {
        this.mp3Availability.set(track, 'mp3')
        return 'mp3'
      }
    } catch {
      // fallback to synth
    }
    this.mp3Availability.set(track, 'synth')
    return 'synth'
  }

  private async startTrack(track: Exclude<BgmTrack, 'none'>, expectedSeq = this.trackSwitchSeq): Promise<void> {
    const ctx = this.ensureContext()
    if (!ctx || !this.bgmBus) return

    const mode = await this.probeMp3(track)
    if (expectedSeq !== this.trackSwitchSeq || this.currentTrack !== track) return

    this.fadeOutActiveBgm(0.55)

    const trackGain = ctx.createGain()
    const now = ctx.currentTime
    trackGain.gain.setValueAtTime(0.0001, now)
    trackGain.gain.linearRampToValueAtTime(1.0, now + 0.55)
    trackGain.connect(this.bgmBus)

    if (mode === 'mp3') {
      const handle = this.createMp3TrackHandle(ctx, track, trackGain)
      if (handle) {
        this.activeBgm = handle
        return
      }
    }

    this.activeBgm = this.createSynthTrackHandle(ctx, track, trackGain)
  }

  private createMp3TrackHandle(
    ctx: AudioContext,
    track: Exclude<BgmTrack, 'none'>,
    trackGain: GainNode,
  ): ActiveTrackHandle | null {
    try {
      const audioEl = new Audio(BGM_MP3_PATHS[track])
      audioEl.loop = true
      audioEl.crossOrigin = 'anonymous'
      const source = ctx.createMediaElementSource(audioEl)
      source.connect(trackGain)
      audioEl.play().catch(() => {
        // Fallback if play blocked
      })
      return {
        track,
        gainNode: trackGain,
        stop: () => {
          audioEl.pause()
          audioEl.src = ''
          source.disconnect()
          trackGain.disconnect()
        },
      }
    } catch {
      trackGain.disconnect()
      return null
    }
  }

  private createSynthTrackHandle(
    ctx: AudioContext,
    track: Exclude<BgmTrack, 'none'>,
    trackGain: GainNode,
  ): ActiveTrackHandle {
    let stopped = false
    let step = 0
    const stepDuration =
      track === 'lobby' ? 0.285 : track === 'battle' ? 0.22 : 0.175
    let nextNoteTime = ctx.currentTime + 0.05

    const playBgmNote = (
      freq: number,
      start: number,
      dur: number,
      type: OscillatorType,
      vol: number,
      freqEnd?: number,
    ) => {
      if (stopped || freq <= 0) return
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, start)
      if (freqEnd !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + dur)
      }
      g.gain.setValueAtTime(0.0001, start)
      g.gain.linearRampToValueAtTime(vol, start + Math.min(0.025, dur * 0.25))
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
      osc.connect(g)
      g.connect(trackGain)
      osc.start(start)
      osc.stop(start + dur + 0.02)
    }

    // Melodies (frequencies in Hz, 0 = rest)
    // 1. Lobby: bright dreamy fantasy arpeggio (Cmaj7 -> Am7 -> Fmaj7 -> G6)
    const lobbyArp = [
      523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 523.25, 659.25,
      440.0, 523.25, 659.25, 783.99, 659.25, 523.25, 440.0, 523.25,
      349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 349.23, 440.0,
      392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 392.0, 493.88,
    ]
    const lobbyBass = [
      261.63, 0, 0, 0, 0, 0, 0, 0,
      220.0, 0, 0, 0, 0, 0, 0, 0,
      174.61, 0, 0, 0, 0, 0, 0, 0,
      196.0, 0, 0, 0, 0, 0, 0, 0,
    ]

    // 2. Battle: upbeat cheerful adventure loop
    const battleLead = [
      523.25, 0, 659.25, 783.99, 659.25, 523.25, 587.33, 0,
      659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 0,
      440.0, 523.25, 659.25, 0, 587.33, 523.25, 440.0, 392.0,
      349.23, 440.0, 523.25, 587.33, 659.25, 587.33, 493.88, 392.0,
    ]
    const battleBass = [
      130.81, 130.81, 196.0, 130.81, 146.83, 146.83, 196.0, 146.83,
      164.81, 164.81, 196.0, 164.81, 130.81, 130.81, 196.0, 130.81,
      110.0, 110.0, 164.81, 110.0, 110.0, 110.0, 164.81, 110.0,
      87.31, 87.31, 130.81, 87.31, 98.0, 98.0, 146.83, 98.0,
    ]

    // 3. Boss: urgent heroic minor loop with driving bass pulse
    const bossLead = [
      440.0, 440.0, 523.25, 440.0, 659.25, 0, 587.33, 523.25,
      440.0, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25,
      349.23, 440.0, 523.25, 440.0, 587.33, 523.25, 440.0, 392.0,
      329.63, 392.0, 440.0, 493.88, 587.33, 493.88, 440.0, 392.0,
    ]
    const bossBass = [
      110.0, 220.0, 110.0, 220.0, 110.0, 220.0, 110.0, 220.0,
      110.0, 220.0, 110.0, 220.0, 130.81, 261.63, 146.83, 293.66,
      87.31, 174.61, 87.31, 174.61, 87.31, 174.61, 87.31, 174.61,
      82.41, 164.81, 82.41, 164.81, 98.0, 196.0, 82.41, 164.81,
    ]

    const schedule = () => {
      if (stopped) return
      while (nextNoteTime < ctx.currentTime + 0.16) {
        if (track === 'lobby') {
          const i = step % lobbyArp.length
          playBgmNote(lobbyArp[i], nextNoteTime, stepDuration * 1.4, 'sine', 0.16)
          playBgmNote(lobbyArp[i] * 2, nextNoteTime + 0.01, stepDuration * 0.7, 'triangle', 0.04)
          if (lobbyBass[i] > 0) {
            playBgmNote(lobbyBass[i], nextNoteTime, stepDuration * 6.5, 'sine', 0.14)
          }
        } else if (track === 'battle') {
          const i = step % battleLead.length
          if (battleLead[i] > 0) {
            playBgmNote(battleLead[i], nextNoteTime, stepDuration * 0.9, 'triangle', 0.16)
          }
          playBgmNote(battleBass[i], nextNoteTime, stepDuration * 0.75, 'sine', 0.18)
          if (i % 4 === 2) {
            playBgmNote(820, nextNoteTime, 0.045, 'triangle', 0.04, 240)
          }
        } else {
          const i = step % bossLead.length
          playBgmNote(bossLead[i], nextNoteTime, stepDuration * 0.85, 'sawtooth', 0.085)
          playBgmNote(bossLead[i] * 0.5, nextNoteTime, stepDuration * 0.85, 'triangle', 0.1)
          playBgmNote(bossBass[i], nextNoteTime, stepDuration * 0.72, 'triangle', 0.22)
          if (i % 2 === 0) {
            playBgmNote(110, nextNoteTime, 0.06, 'sine', 0.14, 48)
          }
        }
        nextNoteTime += stepDuration
        step++
      }
    }

    const timerId = window.setInterval(schedule, 55)
    schedule()

    return {
      track,
      gainNode: trackGain,
      stop: () => {
        stopped = true
        window.clearInterval(timerId)
        trackGain.disconnect()
      },
    }
  }

  // --- Low-level SFX Primitives (Compressor + Polyphony Guard) ---
  private canPlay(tag: string, minIntervalSec: number): AudioContext | null {
    if (!this.settings.sfxEnabled) return null
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxCompressor) return null
    if (this.activeVoices >= this.maxVoices) return null

    const now = ctx.currentTime
    const last = this.lastTimes.get(tag) ?? -1
    if (now - last < minIntervalSec) return null
    this.lastTimes.set(tag, now)
    return ctx
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    freqEnd?: number,
  ): void {
    if (!this.sfxCompressor || this.activeVoices >= this.maxVoices + 4) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, startTime)
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration)
    }

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.025, duration * 0.25))
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(gain)
    gain.connect(this.sfxCompressor)

    this.activeVoices++
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1)
    }
    osc.start(startTime)
    osc.stop(startTime + duration + 0.02)
  }

  private playNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    volume: number,
    filterFreqStart: number,
    filterFreqEnd: number,
  ): void {
    if (!this.sfxCompressor || this.activeVoices >= this.maxVoices + 4) return
    const sampleRate = ctx.sampleRate
    const frameCount = Math.max(1, Math.floor(sampleRate * duration))
    const buffer = ctx.createBuffer(1, frameCount, sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const src = ctx.createBufferSource()
    src.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(filterFreqStart, startTime)
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, filterFreqEnd), startTime + duration)
    filter.Q.value = 1.6

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, startTime)
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    src.connect(filter)
    filter.connect(gain)
    gain.connect(this.sfxCompressor)

    this.activeVoices++
    src.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1)
    }
    src.start(startTime)
    src.stop(startTime + duration + 0.02)
  }

  // --- 10 Specialized Game SFX ---

  /** 1. UI 버튼 클릭: 맑고 경쾌한 나무/마나 '톡' 소리 */
  public playUiClick(): void {
    const ctx = this.canPlay('ui_click', 0.03)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 560, now, 0.045, 'sine', 0.09, 940)
    this.playTone(ctx, 1220, now + 0.008, 0.032, 'triangle', 0.045, 780)
  }

  /** 2. 아군 유닛 소환: 마나 소모 + '뾱~띠링' 소환음 (USR/전설은 웅장한 팡파르) */
  public playSummon(rarity: Rarity): void {
    const ctx = this.canPlay('summon', 0.04)
    if (!ctx) return
    const now = ctx.currentTime

    // '뾱' mana pop
    this.playTone(ctx, 360, now, 0.065, 'sine', 0.11, 740)

    if (rarity === 'normal') {
      this.playTone(ctx, 587.33, now + 0.04, 0.14, 'triangle', 0.1, 880)
      return
    }
    if (rarity === 'rare') {
      ;[493.88, 659.25, 783.99].forEach((n, idx) => {
        this.playTone(ctx, n, now + 0.04 + idx * 0.045, 0.2, 'triangle', 0.1)
      })
      return
    }
    if (rarity === 'sr') {
      ;[523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
        this.playTone(ctx, n, now + 0.04 + idx * 0.045, 0.26, 'triangle', 0.11)
        this.playTone(ctx, n * 1.5, now + 0.06 + idx * 0.045, 0.16, 'sine', 0.05)
      })
      return
    }
    if (rarity === 'usr') {
      this.playGrandFanfare(false)
      return
    }
    this.playGrandFanfare(true)
  }

  public playGrandFanfare(isLegendary: boolean): void {
    const ctx = this.canPlay('fanfare', 0.15)
    if (!ctx) return
    const now = ctx.currentTime

    this.playTone(ctx, isLegendary ? 65.41 : 73.42, now, 1.3, 'sine', 0.2, isLegendary ? 130.81 : 110)

    if (!isLegendary) {
      const brassChord = [293.66, 369.99, 440, 587.33]
      brassChord.forEach((freq) => {
        this.playTone(ctx, freq, now + 0.04, 0.95, 'sawtooth', 0.042)
        this.playTone(ctx, freq * 0.5, now + 0.04, 0.9, 'triangle', 0.065)
      })
      ;[587.33, 739.99, 880, 1174.66, 1318.51, 1479.98].forEach((freq, i) => {
        this.playTone(ctx, freq, now + 0.06 + i * 0.075, 0.6, 'sine', 0.095)
      })
      this.playNoiseBurst(ctx, now + 0.12, 0.8, 0.08, 280, 1400)
    } else {
      const stage1 = [261.63, 329.63, 392.0, 493.88]
      const stage2 = [293.66, 369.99, 440.0, 587.33]
      const stage3 = [329.63, 392.0, 523.25, 659.25, 783.99, 1046.5]
      stage1.forEach((f) => this.playTone(ctx, f, now + 0.02, 0.4, 'triangle', 0.065))
      stage2.forEach((f) => this.playTone(ctx, f, now + 0.28, 0.42, 'triangle', 0.07))
      stage3.forEach((f) => this.playTone(ctx, f, now + 0.54, 1.25, 'triangle', 0.075))
      ;[1046.5, 1318.51, 1567.98, 1975.53, 2093.0].forEach((f, idx) => {
        this.playTone(ctx, f, now + 0.1 + idx * 0.1, 0.75, 'sine', 0.08)
      })
      this.playNoiseBurst(ctx, now + 0.5, 0.6, 0.055, 900, 3200)
    }
  }

  /** 3. 근접 타격 (조약돌 방패 등): 묵직한 저음 타격음('퍽!') */
  public playMeleeHit(heavy = false): void {
    const ctx = this.canPlay('melee_hit', 0.055)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, heavy ? 145 : 210, now, heavy ? 0.13 : 0.08, 'triangle', heavy ? 0.12 : 0.08, heavy ? 48 : 85)
    this.playNoiseBurst(ctx, now, heavy ? 0.08 : 0.05, heavy ? 0.09 : 0.06, heavy ? 420 : 680, 120)
  }

  /** 4. 푸딩슬라임 물방울 탄: 통통 튀는 물방울 발사/착탄음('뽀글!') */
  public playWaterBubble(): void {
    const ctx = this.canPlay('water_bubble', 0.06)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 320, now, 0.085, 'sine', 0.095, 860)
    this.playTone(ctx, 540, now + 0.035, 0.07, 'sine', 0.06, 1120)
  }

  /** 5. 번개 여우 전격 공격: 날카롭고 찌릿한 고주파 스파크음('찌릿!') */
  public playChainLightning(): void {
    const ctx = this.canPlay('lightning', 0.08)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 1380, now, 0.12, 'sawtooth', 0.055, 420)
    this.playTone(ctx, 980, now + 0.035, 0.11, 'square', 0.04, 1840)
    this.playNoiseBurst(ctx, now, 0.1, 0.06, 2400, 820)
  }

  /** 6. 루나 웨일 & 크로노아 마법: 영롱하고 신비로운 하프·신스 공명음('샤라랑~') */
  public playMagicResonance(isLegendary = false): void {
    const ctx = this.canPlay('magic_res', 0.12)
    if (!ctx) return
    const now = ctx.currentTime
    const notes = isLegendary
      ? [659.25, 880, 1046.5, 1318.51, 1567.98, 2093.0]
      : [523.25, 659.25, 783.99, 1046.5, 1318.51]
    notes.forEach((freq, idx) => {
      this.playTone(ctx, freq, now + idx * 0.04, 0.38, 'sine', 0.075)
      this.playTone(ctx, freq * 1.5, now + idx * 0.04 + 0.015, 0.25, 'triangle', 0.03)
    })
  }

  public playTidalShockwave(): void {
    this.playMagicResonance(false)
    const ctx = this.canPlay('tidal', 0.15)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 140, now, 0.65, 'sine', 0.16, 48)
    this.playNoiseBurst(ctx, now, 0.7, 0.12, 220, 1250)
  }

  public playTimeStopLaser(): void {
    this.playMagicResonance(true)
    const ctx = this.canPlay('timestop', 0.18)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 420, now + 0.04, 0.32, 'triangle', 0.1, 110)
    this.playTone(ctx, 523.25, now + 0.15, 0.45, 'sawtooth', 0.05, 1567.98)
  }

  /** 7. 적군 / 보스 피격 및 처치 팝(Pop) 효과음 */
  public playHit(heavy = false): void {
    const ctx = this.canPlay('hit', 0.05)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, heavy ? 155 : 250, now, heavy ? 0.11 : 0.065, 'triangle', heavy ? 0.085 : 0.05, heavy ? 64 : 125)
  }

  public playEnemyDefeat(isBoss = false): void {
    const ctx = this.canPlay(isBoss ? 'boss_pop' : 'enemy_pop', isBoss ? 0.1 : 0.05)
    if (!ctx) return
    const now = ctx.currentTime
    if (isBoss) {
      this.playTone(ctx, 220, now, 0.25, 'triangle', 0.15, 760)
      this.playTone(ctx, 523.25, now + 0.08, 0.35, 'sine', 0.12, 1046.5)
      this.playNoiseBurst(ctx, now, 0.3, 0.12, 600, 2200)
    } else {
      this.playTone(ctx, 480, now, 0.075, 'sine', 0.085, 980)
      this.playTone(ctx, 980, now + 0.025, 0.05, 'triangle', 0.045, 1320)
    }
  }

  /** 8. 아군 기지 피격 경고: 기지 체력이 깎일 때 낮은 경고 울림음('둥-!') */
  public playBaseWarning(): void {
    const ctx = this.canPlay('base_warning', 0.45)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 130.81, now, 0.38, 'triangle', 0.16, 73.42)
    this.playTone(ctx, 196.0, now + 0.02, 0.3, 'sine', 0.11, 98.0)
  }

  /** 9. 강화 레벨업 성공: 경쾌하게 상승하는 3화음 팡파르('띠리링!') */
  public playUpgrade(): void {
    const ctx = this.canPlay('upgrade', 0.06)
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((f, i) => {
      this.playTone(ctx, f, now + i * 0.045, 0.24, 'sine', 0.095)
      this.playTone(ctx, f * 1.5, now + i * 0.045 + 0.015, 0.16, 'triangle', 0.04)
    })
  }

  /** 10. 스테이지 승리 / 패배 징글 */
  public playWaveClear(): void {
    const ctx = this.canPlay('victory', 0.2)
    if (!ctx) return
    const now = ctx.currentTime
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51]
    seq.forEach((f, i) => {
      this.playTone(ctx, f, now + i * 0.085, 0.45, 'triangle', 0.11)
      this.playTone(ctx, f * 0.5, now + i * 0.085, 0.42, 'sine', 0.07)
    })
  }

  public playDefeat(): void {
    const ctx = this.canPlay('defeat', 0.2)
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [392.0, 349.23, 311.13, 261.63]
    notes.forEach((f, i) => {
      this.playTone(ctx, f, now + i * 0.16, 0.45, 'triangle', 0.11)
    })
  }

  public playRelicPick(): void {
    const ctx = this.canPlay('relic_pick', 0.08)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 587.33, now, 0.25, 'sine', 0.1)
    this.playTone(ctx, 880, now + 0.07, 0.35, 'triangle', 0.11)
    this.playTone(ctx, 1174.66, now + 0.14, 0.45, 'sine', 0.09)
  }

  public playBossWarningShockwave(): void {
    const ctx = this.canPlay('boss_warn', 0.3)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 110, now, 0.85, 'sawtooth', 0.13, 42)
    this.playTone(ctx, 164.81, now + 0.04, 0.72, 'triangle', 0.11, 73.42)
    this.playNoiseBurst(ctx, now, 0.65, 0.14, 950, 180)
  }

  /** 플레이어 액티브 필살기 1: 천벌의 별빛 유성 (웅장한 낙하 & 다중 폭발음) */
  public playMeteorStrike(): void {
    const ctx = this.canPlay('ult_meteor', 0.2)
    if (!ctx) return
    const now = ctx.currentTime
    // Falling cosmic whistle + deep sub-bass impact
    this.playTone(ctx, 980, now, 0.26, 'sine', 0.12, 160)
    this.playNoiseBurst(ctx, now + 0.08, 0.55, 0.18, 1200, 140)
    this.playTone(ctx, 120, now + 0.12, 0.62, 'sawtooth', 0.16, 38)
    this.playTone(ctx, 82.41, now + 0.16, 0.68, 'triangle', 0.18, 32)
    // Shimmering starlight chime tail
    ;[523.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(ctx, f, now + 0.2 + i * 0.05, 0.35, 'sine', 0.08)
    })
  }

  /** 플레이어 액티브 필살기 2: 여신의 축복 (신성한 치유 하프 & 공명음) */
  public playDivineBlessing(): void {
    const ctx = this.canPlay('ult_blessing', 0.2)
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98]
    notes.forEach((f, i) => {
      this.playTone(ctx, f, now + i * 0.045, 0.48, 'sine', 0.095)
      this.playTone(ctx, f * 0.5, now + i * 0.045, 0.42, 'triangle', 0.045)
    })
  }

  /** 별빛 제단 가챠 1: 별빛 구체 낙하음 */
  public playGachaOrbDrop(): void {
    const ctx = this.canPlay('gacha_drop', 0.08)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 1320, now, 0.35, 'sine', 0.1, 440)
    this.playTone(ctx, 880, now + 0.05, 0.3, 'triangle', 0.07, 330)
  }

  /** 별빛 제단 가챠 2: 마법진 응축(기 모으기) */
  public playGachaCharge(): void {
    const ctx = this.canPlay('gacha_charge', 0.12)
    if (!ctx) return
    const now = ctx.currentTime
    this.playTone(ctx, 146.83, now, 0.85, 'sine', 0.09, 293.66)
    this.playTone(ctx, 220, now + 0.05, 0.8, 'triangle', 0.06, 440)
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(ctx, f, now + 0.18 + idx * 0.13, 0.28, 'sine', 0.045, f * 1.15)
    })
  }

  /** 별빛 제단 가챠 3: 결정 균열 & 승격 역전음 */
  public playGachaCrack(isUpgrade = false): void {
    const ctx = this.canPlay('gacha_crack', 0.06)
    if (!ctx) return
    const now = ctx.currentTime
    this.playNoiseBurst(ctx, now, 0.11, 0.14, 3400, 1200)
    this.playTone(ctx, 1480, now, 0.14, 'triangle', 0.11, 880)
    if (isUpgrade) {
      ;[659.25, 880, 1174.66, 1567.98, 2093.0].forEach((f, idx) => {
        this.playTone(ctx, f, now + 0.07 + idx * 0.045, 0.38, 'sine', 0.095)
      })
      this.playTone(ctx, 110, now + 0.06, 0.45, 'sine', 0.15, 220)
    }
  }

  /** 별빛 제단 가챠 4: 카드 순차 뒤집기 */
  public playGachaCardFlip(rarity: Rarity): void {
    const ctx = this.canPlay('gacha_flip', 0.045)
    if (!ctx) return
    const now = ctx.currentTime
    this.playNoiseBurst(ctx, now, 0.045, 0.05, 2200, 900)
    if (rarity === 'legendary' || rarity === 'usr') {
      const f = rarity === 'legendary' ? 1046.5 : 880
      this.playTone(ctx, f, now + 0.01, 0.26, 'triangle', 0.1, f * 1.25)
      this.playTone(ctx, f * 1.5, now + 0.04, 0.24, 'sine', 0.07)
    } else if (rarity === 'sr') {
      this.playTone(ctx, 659.25, now + 0.01, 0.18, 'triangle', 0.085, 880)
    } else if (rarity === 'rare') {
      this.playTone(ctx, 523.25, now + 0.01, 0.14, 'sine', 0.075, 659.25)
    } else {
      this.playTone(ctx, 440, now + 0.01, 0.1, 'sine', 0.06, 523.25)
    }
  }

  /** 별빛 제단 가챠 5: UR / LR 단독 스포트라이트 컷신 팡파르 */
  public playGachaSpotlight(rarity: Rarity): void {
    const ctx = this.canPlay('gacha_spotlight', 0.12)
    if (!ctx) return
    const now = ctx.currentTime
    const isLr = rarity === 'legendary'
    this.playTone(ctx, isLr ? 65.41 : 82.41, now, 0.9, 'sine', 0.2, 42)
    this.playNoiseBurst(ctx, now, 0.3, 0.11, 2400, 500)
    const chord = isLr
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0]
      : [440, 554.37, 659.25, 880, 1108.73, 1318.51]
    chord.forEach((f, idx) => {
      this.playTone(ctx, f, now + 0.05 + idx * 0.055, 0.65, 'triangle', 0.1)
      this.playTone(ctx, f * 0.5, now + 0.05 + idx * 0.055, 0.55, 'sine', 0.06)
    })
  }

  /** 별빛 제단 가챠: 등급별 카드 오픈 팡파르 */
  public playGachaReveal(rarity: Rarity): void {
    const ctx = this.canPlay('gacha_reveal', 0.05)
    if (!ctx) return
    const now = ctx.currentTime
    if (rarity === 'legendary') {
      const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0]
      seq.forEach((f, i) => {
        this.playTone(ctx, f, now + i * 0.05, 0.55, 'triangle', 0.12)
        this.playTone(ctx, f * 0.5, now + i * 0.05, 0.5, 'sine', 0.08)
      })
      this.playNoiseBurst(ctx, now + 0.05, 0.35, 0.08, 2600, 900)
    } else if (rarity === 'usr') {
      const seq = [587.33, 739.99, 880, 1174.66, 1479.98]
      seq.forEach((f, i) => {
        this.playTone(ctx, f, now + i * 0.055, 0.42, 'sine', 0.11)
        this.playTone(ctx, f * 1.5, now + i * 0.055 + 0.02, 0.25, 'triangle', 0.04)
      })
    } else if (rarity === 'sr') {
      const seq = [523.25, 659.25, 783.99, 1046.5]
      seq.forEach((f, i) => {
        this.playTone(ctx, f, now + i * 0.05, 0.32, 'triangle', 0.095)
      })
    } else if (rarity === 'rare') {
      this.playTone(ctx, 523.25, now, 0.18, 'sine', 0.09)
      this.playTone(ctx, 783.99, now + 0.06, 0.24, 'sine', 0.09)
    } else {
      this.playTone(ctx, 587.33, now, 0.14, 'sine', 0.08, 720)
    }
  }
}

export const soundManager = new SoundManager()
