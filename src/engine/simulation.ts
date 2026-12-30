import { ENEMY_MAP, generateStagePlan, getStageGoldReward, MAX_STAGE, type StagePlan } from '../data/enemies'
import { computeRelicStats, RELIC_MAP } from '../data/relics'
import { MANA_SPRING_LEVELS, RARITY_ORDER, UNIT_MAP, UNITS } from '../data/units'
import type {
  ActiveRelic,
  BossShockwaveFx,
  ChainLightningFx,
  EnemyEntity,
  EnemyId,
  FloatingText,
  GamePhase,
  GroundRingFx,
  HitImpactFx,
  HudSnapshot,
  MagicCircleFx,
  Particle,
  ProjectileFx,
  RainbowLaserFx,
  RelicDef,
  RunSummary,
  SaveData,
  StageClearResult,
  SummonBannerEvent,
  TidalWaveFx,
  UnitEntity,
  UnitId,
} from '../types/game'
import { soundEngine } from './audio'
import { getUnitLevelMultiplier, markTacticalHintShown, persistSaveData, recordStageVictory, recordUnitSummon } from './storage'

export const WORLD_WIDTH = 1200
export const WORLD_HEIGHT = 480
export const GROUND_Y = 392
export const SANCTUARY_X = 96
export const RIFT_X = 1108

const MAX_PARTICLES = 90
const MAX_HIT_IMPACTS = 32

export class GameSimulation {
  public phase: GamePhase = 'title'
  public isPaused = false
  public speedMultiplier: 1 | 2 = 1

  public worldTime = 0
  public runDuration = 0
  public wave = 1 // Current Stage (1..10)
  public waveElapsed = 0
  public stagePlan: StagePlan = generateStagePlan(1)
  public spawnTimer = 0.8
  public spawnIndex = 0

  public sanctuaryMaxHp = 1200
  public sanctuaryHp = 1200
  public sanctuaryHitFlash = 0
  public sanctuaryUpgradeFlash = 0

  public enemyBaseMaxHp = 1400
  public enemyBaseHp = 1400
  public enemyBaseHitFlash = 0
  public baseCrisisTriggered = false

  public mana = 200
  public manaLevel = 1

  public unitCooldowns: Record<UnitId, number> = {
    water_jelly: 0,
    pebble_shield: 0,
    lightning_fox: 0,
    galaxy_whale: 0,
    time_goddess: 0,
  }

  public units: UnitEntity[] = []
  public enemies: EnemyEntity[] = []
  public particles: Particle[] = []
  public chainLightnings: ChainLightningFx[] = []
  public tidalWaves: TidalWaveFx[] = []
  public bossShockwaves: BossShockwaveFx[] = []
  public groundRings: GroundRingFx[] = []
  public projectiles: ProjectileFx[] = []
  public hitImpacts: HitImpactFx[] = []
  public rainbowLasers: RainbowLaserFx[] = []
  public magicCircles: MagicCircleFx[] = []
  public floatingTexts: FloatingText[] = []

  public activeRelics: ActiveRelic[] = []
  public relicChoices: RelicDef[] = []

  public timeStopGlobalTimer = 0
  public hitStopTimer = 0
  public screenShake = 0
  public screenFlash = 0
  public screenFlashColor = '#fde047'
  public tacticalHintText: string | null = null
  private tacticalHintTimer = 0

  public runShards = 0
  public enemiesDefeated = 0
  public totalDamageDealt = 0
  public highestRarityUnit: UnitId = 'water_jelly'
  public summonCounts: Record<UnitId, number> = {
    water_jelly: 0,
    pebble_shield: 0,
    lightning_fox: 0,
    galaxy_whale: 0,
    time_goddess: 0,
  }

  public bannerEvent: SummonBannerEvent | null = null
  public stageClearResult: StageClearResult | null = null
  public summary: RunSummary | null = null

  private nextUid = 1
  private nextBannerId = 1
  private bannerTimer = 0
  private lastBossSeen: { name: string; hp: number; maxHp: number } | null = null

  public saveData: SaveData
  private onSaveUpdated: (save: SaveData) => void
  private onHudSync: (snapshot: HudSnapshot) => void
  private hudSyncAccum = 0

  constructor(
    initialSave: SaveData,
    onSaveUpdated: (save: SaveData) => void,
    onHudSync: (snapshot: HudSnapshot) => void,
  ) {
    this.saveData = initialSave
    this.onSaveUpdated = onSaveUpdated
    this.onHudSync = onHudSync
  }

  public updateSaveRef(save: SaveData): void {
    this.saveData = save
  }

  private getRelicStats() {
    return computeRelicStats(this.activeRelics)
  }

  private getShrinePowerMult(): number {
    return 1 + this.saveData.shrine.spiritPowerLv * 0.06
  }

  public getManaConfig() {
    const base = MANA_SPRING_LEVELS[Math.min(this.manaLevel - 1, MANA_SPRING_LEVELS.length - 1)]
    const relicStats = this.getRelicStats()
    const gimmickMult = this.stagePlan.gimmick.manaRegenMult ?? 1
    return {
      maxMana: Math.round(base.maxMana + relicStats.maxManaBonus),
      regenPerSec: Math.round(base.regenPerSec * relicStats.manaRegenMult * gimmickMult),
      upgradeCost: base.upgradeCost,
      unlockHint: base.unlockHint ?? null,
    }
  }

  public getUnitCost(unitId: UnitId): number {
    const def = UNIT_MAP[unitId]
    const relicStats = this.getRelicStats()
    return Math.max(40, Math.round((def.cost * relicStats.costMult) / 5) * 5)
  }

  public getUnitMaxCooldown(unitId: UnitId): number {
    const def = UNIT_MAP[unitId]
    const relicStats = this.getRelicStats()
    const gimmickCdMult = this.stagePlan.gimmick.cooldownMult ?? 1
    return Math.max(0.5, Number((def.cooldown * relicStats.cooldownMult * gimmickCdMult).toFixed(2)))
  }

  public getActiveUnitCount(unitId: UnitId): number {
    let count = 0
    for (const u of this.units) {
      if (u.defId === unitId && u.hp > 0) count += 1
    }
    return count
  }

  public openWorldMap(): void {
    soundEngine.unlock()
    this.phase = 'world_map'
    this.isPaused = false
    this.stageClearResult = null
    this.summary = null
    this.bannerEvent = null
    this.pushHudSnapshot()
  }

  public startStage(stageNum: number): void {
    const clamped = Math.max(1, Math.min(MAX_STAGE, Math.round(stageNum)))
    soundEngine.unlock()
    this.phase = 'playing'
    this.isPaused = false
    this.runDuration = 0
    this.activeRelics = []
    this.relicChoices = []

    this.sanctuaryMaxHp = 1200 + this.saveData.shrine.sanctuaryHpLv * 150
    this.sanctuaryHp = this.sanctuaryMaxHp

    this.bannerEvent = null
    this.bannerTimer = 0
    this.stageClearResult = null
    this.summary = null

    this.runShards = 0
    this.enemiesDefeated = 0
    this.totalDamageDealt = 0
    this.highestRarityUnit = this.saveData.equippedDeck[0] ?? 'water_jelly'
    this.summonCounts = {
      water_jelly: 0,
      pebble_shield: 0,
      lightning_fox: 0,
      galaxy_whale: 0,
      time_goddess: 0,
    }

    this.setupStage(clamped)
  }

  public startNewRun(): void {
    this.startStage(1)
  }

  private setupStage(stageNum: number): void {
    this.wave = stageNum
    this.waveElapsed = 0
    this.stagePlan = generateStagePlan(stageNum)
    this.spawnTimer = 1.6
    this.spawnIndex = 0
    this.lastBossSeen = null
    this.tacticalHintText = null
    this.tacticalHintTimer = 0

    // Stage-by-stage clean reset:
    // 1) Clear all allied and enemy units & transient VFX
    this.units = []
    this.enemies = []
    this.particles = []
    this.chainLightnings = []
    this.tidalWaves = []
    this.bossShockwaves = []
    this.groundRings = []
    this.projectiles = []
    this.hitImpacts = []
    this.rainbowLasers = []
    this.magicCircles = []
    this.floatingTexts = []

    // 2) Reset Mana Spring to Lv.1 & initial starting mana (scales gently with stage)
    this.manaLevel = 1
    const cfg = this.getManaConfig()
    const relicStats = this.getRelicStats()
    const stageStartBonus = (stageNum - 1) * 15
    this.mana = Math.min(
      cfg.maxMana,
      210 + stageStartBonus + this.saveData.shrine.startingManaLv * 25 + relicStats.waveStartManaBonus,
    )

    // 3) Reset cooldowns & restore Sanctuary / Enemy Base positions and HP
    for (const u of UNITS) {
      this.unitCooldowns[u.id] = 0
    }
    this.sanctuaryHp = this.sanctuaryMaxHp
    this.sanctuaryHitFlash = 0
    this.sanctuaryUpgradeFlash = 0
    this.enemyBaseMaxHp = this.stagePlan.baseMaxHp
    this.enemyBaseHp = this.stagePlan.baseMaxHp
    this.enemyBaseHitFlash = 0
    this.baseCrisisTriggered = false

    this.timeStopGlobalTimer = 0
    this.hitStopTimer = 0
    this.screenShake = 0
    this.screenFlash = 0

    this.spawnBurst(SANCTUARY_X, GROUND_Y - 70, 22, '#fde047', 'star', 170)
    this.spawnFloatingText(
      WORLD_WIDTH * 0.5,
      128,
      `STAGE ${stageNum} · [${this.stagePlan.gimmick.name}]`,
      this.stagePlan.gimmick.badgeColor,
      1.35,
    )

    this.pushHudSnapshot()
  }

  public togglePause(): void {
    if (this.phase !== 'playing') return
    this.isPaused = !this.isPaused
    this.pushHudSnapshot()
  }

  public toggleSpeed(): void {
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1
    this.pushHudSnapshot()
  }

  public upgradeManaSpring(): boolean {
    if (this.phase !== 'playing' || this.isPaused) return false
    const cfg = this.getManaConfig()
    if (cfg.upgradeCost === null || this.mana < cfg.upgradeCost) return false

    soundEngine.unlock()
    this.mana -= cfg.upgradeCost
    this.manaLevel = Math.min(MANA_SPRING_LEVELS.length, this.manaLevel + 1)
    soundEngine.playUpgrade()

    this.sanctuaryUpgradeFlash = 1
    this.magicCircles.push({
      x: SANCTUARY_X + 6,
      y: GROUND_Y + 4,
      radius: 78,
      color: '#fde047',
      secondaryColor: '#38bdf8',
      life: 0.65,
      maxLife: 0.65,
      isLegendary: this.manaLevel >= 4,
    })
    this.groundRings.push({
      x: SANCTUARY_X + 6,
      y: GROUND_Y + 4,
      maxRadius: 118,
      color: '#38bdf8',
      life: 0.55,
      maxLife: 0.55,
    })
    this.spawnBurst(SANCTUARY_X + 6, GROUND_Y - 75, 18, '#38bdf8', 'star', 175)
    this.spawnBurst(SANCTUARY_X + 6, GROUND_Y - 95, 12, '#fde047', 'star', 195)
    this.spawnFloatingText(SANCTUARY_X + 6, GROUND_Y - 135, `마나 샘 Lv.${this.manaLevel}!`, '#7dd3fc', 1.2)
    this.pushHudSnapshot()
    return true
  }

  public summonUnit(unitId: UnitId): boolean {
    if (this.phase !== 'playing' || this.isPaused) return false
    if (!this.saveData.equippedDeck.includes(unitId)) return false
    const def = UNIT_MAP[unitId]
    const cost = this.getUnitCost(unitId)
    if (def.maxActive !== null && this.getActiveUnitCount(unitId) >= def.maxActive) return false
    if (this.mana < cost || this.unitCooldowns[unitId] > 0) return false

    soundEngine.unlock()
    this.mana -= cost
    this.unitCooldowns[unitId] = this.getUnitMaxCooldown(unitId)

    this.spawnSingleUnit(unitId, SANCTUARY_X + 36)

    // Relic: Twin Water Jelly mirror
    const relicStats = this.getRelicStats()
    if (unitId === 'water_jelly' && relicStats.jellyDoubleChance > 0 && Math.random() < relicStats.jellyDoubleChance) {
      this.spawnSingleUnit('water_jelly', SANCTUARY_X + 18)
      this.spawnFloatingText(SANCTUARY_X + 44, GROUND_Y - 78, '쌍둥이 출격!', '#bae6fd', 1.0)
    }

    // Track highest rarity summoned in run & codex persistence
    this.summonCounts[unitId] = (this.summonCounts[unitId] ?? 0) + 1
    if (RARITY_ORDER[def.rarity] >= RARITY_ORDER[UNIT_MAP[this.highestRarityUnit].rarity]) {
      this.highestRarityUnit = unitId
    }
    this.saveData = recordUnitSummon(this.saveData, unitId)
    this.onSaveUpdated(this.saveData)

    // Summon audio & high-tier grand entrance cinematics
    soundEngine.playSummon(def.rarity)

    if (def.rarity === 'usr' || def.rarity === 'legendary') {
      const isLegendary = def.rarity === 'legendary'
      this.bannerEvent = {
        id: this.nextBannerId++,
        unitId: def.id,
        rarity: def.rarity,
        unitName: def.name,
        unitTitle: def.title,
        specialName: def.specialName,
      }
      this.bannerTimer = 3.45

      this.magicCircles.push({
        x: SANCTUARY_X + 54,
        y: GROUND_Y - 6,
        radius: isLegendary ? 128 : 104,
        color: isLegendary ? '#fde047' : '#60a5fa',
        secondaryColor: isLegendary ? '#f472b6' : '#fde047',
        life: isLegendary ? 1.8 : 1.45,
        maxLife: isLegendary ? 1.8 : 1.45,
        isLegendary,
      })

      this.spawnBurst(
        SANCTUARY_X + 54,
        GROUND_Y - (isLegendary ? 75 : 58),
        isLegendary ? 56 : 38,
        '#fde047',
        'star',
        isLegendary ? 280 : 220,
      )
      this.spawnBurst(
        SANCTUARY_X + 54,
        GROUND_Y - 50,
        isLegendary ? 32 : 24,
        isLegendary ? '#f472b6' : '#38bdf8',
        'spark',
        240,
      )

      this.screenShake = isLegendary ? 14 : 10
      this.screenFlash = isLegendary ? 0.55 : 0.36
      this.screenFlashColor = isLegendary ? '#fff3b0' : '#bae6fd'

      if (unitId === 'galaxy_whale') {
        this.triggerWhaleSummonShockwave()
      }
      if (unitId === 'time_goddess') {
        this.triggerGoddessArrivalPulse()
      }
    } else {
      this.spawnBurst(SANCTUARY_X + 36, GROUND_Y - 26, def.rarity === 'sr' ? 16 : 9, def.accentColor, 'star', 110)
    }

    this.pushHudSnapshot()
    return true
  }

  private spawnSingleUnit(unitId: UnitId, x: number): void {
    const def = UNIT_MAP[unitId]
    const relicStats = this.getRelicStats()
    const shrineMult = this.getShrinePowerMult()
    const levelMult = getUnitLevelMultiplier(this.saveData.unitLevels[unitId] ?? 1)
    const gimmick = this.stagePlan.gimmick

    const isLow = def.rarity === 'normal' || def.rarity === 'rare'
    const isHigh = def.rarity === 'usr' || def.rarity === 'legendary'
    const isRanged = unitId === 'lightning_fox' || unitId === 'time_goddess'

    const maxHp = Math.round(
      def.hp *
        levelMult *
        shrineMult *
        relicStats.allHpMult *
        (isLow ? relicStats.lowTierHpMult : 1) *
        (gimmick.allyHpMult ?? 1),
    )
    const atk = Math.round(
      def.atk *
        levelMult *
        shrineMult *
        relicStats.allAtkMult *
        (isHigh ? relicStats.highTierAtkMult : 1) *
        (isRanged ? (gimmick.rangedAtkMult ?? 1) : 1),
    )

    this.units.push({
      uid: this.nextUid++,
      defId: unitId,
      rarity: def.rarity,
      x,
      y: GROUND_Y + (Math.random() - 0.5) * 10,
      hp: maxHp,
      maxHp,
      atk,
      range: def.range,
      speed: Math.round(def.speed * (gimmick.allySpeedMult ?? 1)),
      attackInterval: def.attackInterval,
      attackTimer: 0.25,
      windupTimer: 0,
      windupDuration: 0.12,
      attackAnim: 0,
      hitFlash: 0,
      knockbackResist: def.knockbackResist,
      knockbackPower: def.knockbackPower,
      radius: def.radius,
      age: 0,
      spawnAnim: 1,
      knockbackVel: 0,
      visualKnockbackOffset: 0,
      hitResidueTimer: 0,
      hitResidueKind: 'none',
      isMoving: true,
      stepTimer: 0.1,
    })
  }

  private triggerWhaleSummonShockwave(): void {
    const relicStats = this.getRelicStats()
    const shrineMult = this.getShrinePowerMult()
    const waveDmg = Math.round(270 * shrineMult * relicStats.allAtkMult * relicStats.highTierAtkMult * relicStats.whaleShockwaveMult)
    const waveKb = 195 * relicStats.whaleShockwaveMult

    soundEngine.playTidalShockwave()
    this.tidalWaves.push({
      x: SANCTUARY_X + 30,
      speed: 980,
      width: 170,
      life: 1.35,
      maxLife: 1.35,
      isUltimate: true,
    })

    for (const enemy of this.enemies) {
      this.damageEnemy(enemy, waveDmg, waveKb, '#7dd3fc', true)
      this.spawnBurst(enemy.x, enemy.y - enemy.radius * 0.7, 10, '#93c5fd', 'circle', 150)
    }

    // Also splash the Enemy Base
    this.damageEnemyBase(Math.round(waveDmg * 0.65), '#7dd3fc')

    if (this.enemies.length > 0) {
      this.spawnFloatingText(WORLD_WIDTH * 0.5, GROUND_Y - 175, '은하 해일 충격파!!', '#7dd3fc', 1.4)
    }
  }

  private applyTimeStopToEnemy(enemy: EnemyEntity, baseDuration: number): void {
    if (!enemy.isBoss) {
      enemy.freezeTimer = Math.max(enemy.freezeTimer, baseDuration)
      return
    }

    if (enemy.statusImmuneTimer > 0) {
      this.spawnFloatingText(enemy.x, enemy.y - enemy.radius * 2.1, '상태이상 면역!', '#fcd34d', 1.0)
      return
    }

    const bossFreeze = Number((baseDuration * 0.5).toFixed(2))
    enemy.freezeTimer = Math.max(enemy.freezeTimer, bossFreeze)
    enemy.statusImmuneTimer = 6.0
    this.spawnFloatingText(enemy.x, enemy.y - enemy.radius * 2.2, `보스 저항! ${bossFreeze}s 빙결`, '#e9d5ff', 1.08)
  }

  private triggerGoddessArrivalPulse(): void {
    const relicStats = this.getRelicStats()
    const freezeDur = 1.0 + relicStats.timeStopBonusSec * 0.5
    this.timeStopGlobalTimer = Math.max(this.timeStopGlobalTimer, freezeDur)
    for (const enemy of this.enemies) {
      this.applyTimeStopToEnemy(enemy, freezeDur)
    }
    this.spawnFloatingText(SANCTUARY_X + 120, GROUND_Y - 175, '크로노아 강림!', '#ffe07d', 1.45)
  }

  public selectRelic(relicId: string): void {
    if (this.phase !== 'relic_select') return
    const def = RELIC_MAP[relicId]
    if (!def) return

    soundEngine.playRelicPick()

    const existing = this.activeRelics.find((r) => r.id === relicId)
    if (existing) {
      existing.stacks += 1
    } else {
      this.activeRelics.push({ id: relicId, stacks: 1 })
    }

    if (def.modifiers.sanctuaryMaxHpBonus) {
      this.sanctuaryMaxHp += def.modifiers.sanctuaryMaxHpBonus
    }

    // Advance to next Stage with full reset (units, mana Lv.1, base HP), keeping all Relics!
    this.relicChoices = []
    this.phase = 'playing'
    this.setupStage(this.wave + 1)
  }

  public retireRun(): void {
    if (this.phase !== 'playing' && this.phase !== 'relic_select') return
    this.finishRunAsGameOver(true)
  }

  public step(rawDt: number): void {
    const clampedDt = Math.min(rawDt, 0.05)
    this.worldTime += clampedDt

    // Decay banner timer in real-time
    if (this.bannerTimer > 0) {
      this.bannerTimer -= clampedDt
      if (this.bannerTimer <= 0) {
        this.bannerEvent = null
        this.pushHudSnapshot()
      }
    }

    if (this.phase !== 'playing' || this.isPaused) {
      // Keep gentle ambient particles ticking on title/modals if any
      this.updateVisualFx(clampedDt * 0.35)
      return
    }

    // 0.04~0.05s crisp hit-stop freeze on crits & heavy impacts
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - clampedDt)
      this.updateVisualFx(clampedDt * 0.25)
      return
    }

    const dt = clampedDt * this.speedMultiplier
    this.runDuration += dt
    this.waveElapsed += dt

    const relicStats = this.getRelicStats()
    const manaCfg = this.getManaConfig()

    // 1. Mana regeneration & Sanctuary regeneration
    this.mana = Math.min(manaCfg.maxMana, this.mana + manaCfg.regenPerSec * dt)
    if (relicStats.sanctuaryRegenPerSec > 0 && this.sanctuaryHp < this.sanctuaryMaxHp) {
      this.sanctuaryHp = Math.min(this.sanctuaryMaxHp, this.sanctuaryHp + relicStats.sanctuaryRegenPerSec * dt)
    }

    // 2. Unit cooldowns
    for (const u of UNITS) {
      if (this.unitCooldowns[u.id] > 0) {
        this.unitCooldowns[u.id] = Math.max(0, this.unitCooldowns[u.id] - dt)
      }
    }

    // 3. Global time-stop & tactical hint timer decay
    if (this.timeStopGlobalTimer > 0) {
      this.timeStopGlobalTimer = Math.max(0, this.timeStopGlobalTimer - dt)
    }
    if (this.tacticalHintTimer > 0) {
      this.tacticalHintTimer = Math.max(0, this.tacticalHintTimer - clampedDt)
      if (this.tacticalHintTimer <= 0) {
        this.tacticalHintText = null
      }
    }

    // 4. Continuous stage enemy spawning with balanced early-to-late pacing ramp
    this.spawnTimer -= dt
    if (this.spawnTimer <= 0 && this.enemyBaseHp > 0) {
      // Early stage (0..24s): 85%->100% stat ramp
      // Mid-late stage (>35s or crisis): tighter spawns & up to +15% stats so late wave stays tense
      const earlyFrac = Math.min(1, this.waveElapsed / 24)
      const lateFrac = Math.max(0, Math.min(1, (this.waveElapsed - 35) / 40))
      const intervalMult = (1.16 - 0.16 * earlyFrac) * (this.baseCrisisTriggered ? 0.85 : 1 - 0.08 * lateFrac)
      const statRamp = (0.85 + 0.15 * earlyFrac) * (1 + 0.15 * lateFrac)

      this.spawnTimer = this.stagePlan.spawnIntervalSec * intervalMult
      const pool = this.stagePlan.enemyPool
      // First spawn uses lighter front of pool if available
      const enemyId = this.spawnIndex < 1 && pool.includes('ink_slime') ? 'ink_slime' : pool[this.spawnIndex % pool.length]
      this.spawnIndex += 1
      this.spawnEnemy(enemyId, this.stagePlan.enemyHpScale * statRamp, this.stagePlan.enemyAtkScale * statRamp)
    }

    // 5. Update Units (movement & attacks against enemies or Enemy Base)
    this.updateUnits(dt)

    // 6. Update Enemies (freeze, assassin backline priority, movement & attacks)
    const gimmickEnemySpeed = this.stagePlan.gimmick.enemySpeedMult ?? 1
    this.updateEnemies(dt, relicStats.enemySpeedMult * gimmickEnemySpeed, relicStats.pebbleThornsPct)

    // 7. Clean up dead units/enemies
    this.cleanupDeadEntities(relicStats.shardDropMult)

    // 8. Update VFX
    this.updateVisualFx(dt)

    // 9. Check Defeat or Stage Clear (Enemy Base destroyed!)
    if (this.sanctuaryHp <= 0) {
      this.sanctuaryHp = 0
      this.screenShake = 14
      this.screenFlash = 0.34
      this.screenFlashColor = '#fb7185'
      this.groundRings.push({
        x: SANCTUARY_X + 6,
        y: GROUND_Y + 4,
        maxRadius: 155,
        color: '#f43f5e',
        life: 0.6,
        maxLife: 0.6,
      })
      this.spawnBurst(SANCTUARY_X + 6, GROUND_Y - 82, 40, '#fb7185', 'star', 240)
      this.spawnBurst(SANCTUARY_X + 6, GROUND_Y - 60, 24, '#94a3b8', 'spark', 190)
      this.finishRunAsGameOver(false, false)
      return
    }

    if (this.enemyBaseHp <= 0) {
      this.enemyBaseHp = 0
      this.handleStageCleared()
      return
    }

    // Throttled HUD sync (~15fps)
    this.hudSyncAccum += clampedDt
    if (this.hudSyncAccum >= 0.066) {
      this.hudSyncAccum = 0
      this.pushHudSnapshot()
    }
  }

  private spawnEnemy(enemyId: EnemyId, hpScale: number, atkScale: number): void {
    const def = ENEMY_MAP[enemyId]
    const maxHp = Math.round(def.hp * hpScale)
    const atk = Math.round(def.atk * atkScale)
    const name = def.isBoss ? this.stagePlan.bossName : def.name
    const kbResistAdd = this.stagePlan.gimmick.enemyKnockbackResistAdd ?? 0

    const enemy: EnemyEntity = {
      uid: this.nextUid++,
      defId: enemyId,
      name,
      isBoss: def.isBoss,
      x: RIFT_X - 18,
      y: GROUND_Y + (def.isBoss ? 0 : (Math.random() - 0.5) * 14),
      hp: maxHp,
      maxHp,
      atk,
      range: def.range,
      speed: def.speed,
      attackInterval: def.attackInterval,
      attackTimer: 0.4,
      windupTimer: 0,
      windupDuration: 0.15,
      attackAnim: 0,
      hitFlash: 0,
      knockbackResist: Math.min(0.95, def.knockbackResist + kbResistAdd),
      knockbackPower: def.knockbackPower,
      radius: def.radius,
      manaReward: def.manaReward,
      shardReward: def.shardReward,
      age: 0,
      freezeTimer: 0,
      statusImmuneTimer: 0,
      knockbackVel: 0,
      visualKnockbackOffset: 0,
      hitResidueTimer: 0,
      hitResidueKind: 'none',
      isMoving: true,
      stepTimer: 0.25,
      primaryColor: def.primaryColor,
      accentColor: def.accentColor,
    }

    this.enemies.push(enemy)
    this.spawnBurst(RIFT_X - 20, GROUND_Y - def.radius, def.isBoss ? 28 : 8, def.accentColor, 'ring', def.isBoss ? 180 : 90)
    this.groundRings.push({
      x: RIFT_X - 10,
      y: GROUND_Y + 4,
      maxRadius: def.isBoss ? 140 : 62,
      color: def.isBoss ? '#fb7185' : this.baseCrisisTriggered ? '#f43f5e' : '#a855f7',
      life: def.isBoss ? 0.55 : 0.36,
      maxLife: def.isBoss ? 0.55 : 0.36,
    })

    if (def.isBoss) {
      this.lastBossSeen = { name, hp: maxHp, maxHp }
      this.pushHudSnapshot()
    }
  }

  private triggerBaseCrisis(bossName: string): void {
    soundEngine.playBossWarningShockwave()
    this.bossShockwaves.push({
      x: RIFT_X - 24,
      speed: 1120,
      radius: 175,
      life: 1.1,
      maxLife: 1.1,
    })

    this.screenShake = 15
    this.screenFlash = 0.45
    this.screenFlashColor = '#f43f5e'

    // Huge Crisis Shockwave pushes back ALL allied units in front of the base!
    const centerLeftClamp = WORLD_WIDTH * 0.46
    for (const unit of this.units) {
      if (unit.x > WORLD_WIDTH * 0.42) {
        unit.x = Math.min(unit.x, centerLeftClamp)
        unit.knockbackVel = -600
        unit.hitFlash = 0.85
        this.spawnBurst(unit.x, unit.y - unit.radius * 0.7, 10, '#fb7185', 'spark', 180)
      }
    }

    this.spawnFloatingText(WORLD_WIDTH * 0.5, 132, `⚠ BOSS! ${bossName}`, '#fb7185', 1.42, false, 2.6, -12)

    // Spawn Stage Boss + 2 Escorts
    this.spawnEnemy(this.stagePlan.bossId, this.stagePlan.bossHpScale, this.stagePlan.bossAtkScale)
    this.spawnEnemy(this.wave >= 4 ? 'dark_turtle' : 'spiky_hog', this.stagePlan.enemyHpScale, this.stagePlan.enemyAtkScale)
  }

  private updateUnits(dt: number): void {
    const baseHitX = RIFT_X - 26

    for (const unit of this.units) {
      unit.age += dt
      unit.spawnAnim = Math.max(0, unit.spawnAnim - dt * 2.5)
      unit.attackAnim = Math.max(0, unit.attackAnim - dt * 3.6)
      unit.hitFlash = Math.max(0, unit.hitFlash - dt * 16.5)
      unit.hitResidueTimer = Math.max(0, unit.hitResidueTimer - dt)
      if (Math.abs(unit.visualKnockbackOffset) > 0.2) {
        unit.visualKnockbackOffset *= Math.pow(0.0015, dt)
      } else {
        unit.visualKnockbackOffset = 0
      }

      if (Math.abs(unit.knockbackVel) > 1) {
        unit.x = Math.max(SANCTUARY_X + 16, unit.x + unit.knockbackVel * dt)
        unit.knockbackVel *= Math.pow(0.05, dt)
      }

      // Find nearest enemy in front (or slightly overlapping)
      let target: EnemyEntity | null = null
      let bestDist = Infinity
      for (const e of this.enemies) {
        if (e.hp <= 0) continue
        const dist = e.x - unit.x
        if (dist >= -unit.radius - e.radius && dist <= unit.range + e.radius) {
          if (dist < bestDist) {
            bestDist = dist
            target = e
          }
        }
      }

      const distToBase = baseHitX - unit.x
      const inBaseRange = distToBase <= unit.range + 22

      if (unit.windupTimer > 0) {
        unit.isMoving = false
        unit.windupTimer -= dt
        if (unit.windupTimer <= 0) {
          unit.windupTimer = 0
          unit.attackAnim = 1
          if (target) {
            this.performUnitAttack(unit, target)
          } else if (inBaseRange && this.enemyBaseHp > 0) {
            this.performUnitAttackOnBase(unit)
          }
        }
        continue
      }

      if (target) {
        unit.isMoving = false
        unit.attackTimer -= dt
        if (unit.attackTimer <= 0) {
          unit.attackTimer = unit.attackInterval
          unit.windupTimer = unit.windupDuration
        }
      } else if (inBaseRange && this.enemyBaseHp > 0) {
        unit.isMoving = false
        unit.attackTimer -= dt
        if (unit.attackTimer <= 0) {
          unit.attackTimer = unit.attackInterval
          unit.windupTimer = unit.windupDuration
        }
      } else {
        // March forward toward the Enemy Base (어둠의 문)
        const maxWalkX = baseHitX - 24
        if (unit.x < maxWalkX) {
          unit.x = Math.min(maxWalkX, unit.x + unit.speed * dt)
          unit.isMoving = true

          // [지상 질주형] Lightning Fox kicks up heel dust particles while sprinting!
          if (unit.defId === 'lightning_fox') {
            unit.stepTimer -= dt
            if (unit.stepTimer <= 0) {
              unit.stepTimer = 0.14
              this.spawnHeelDust(unit.x - 24, unit.y - 2, -1)
            }
          }
        } else {
          unit.isMoving = false
        }
      }
    }
  }

  private performUnitAttackOnBase(unit: UnitEntity): void {
    const relicStats = this.getRelicStats()
    if (unit.defId === 'lightning_fox') {
      soundEngine.playChainLightning()
      this.spawnProjectile(unit.x + 28, unit.y - 54, RIFT_X - 16, GROUND_Y - 68, '#38bdf8', '#fef08a', 11, 0.2)
      this.chainLightnings.push({
        points: [
          { x: unit.x + unit.radius * 0.5, y: unit.y - unit.radius * 0.9 },
          { x: RIFT_X - 10, y: GROUND_Y - 68 },
        ],
        life: 0.25,
        maxLife: 0.25,
        color: '#fde047',
      })
    } else if (unit.defId === 'galaxy_whale') {
      soundEngine.playTidalShockwave()
      this.spawnProjectile(unit.x + 56, unit.y - 98, RIFT_X - 16, GROUND_Y - 72, '#60a5fa', '#fef08a', 18, 0.26)
      this.tidalWaves.push({
        x: unit.x + unit.radius * 0.5,
        speed: 440,
        width: 90,
        life: 0.42,
        maxLife: 0.42,
        isUltimate: false,
      })
    } else if (unit.defId === 'time_goddess') {
      soundEngine.playTimeStopLaser()
      this.spawnProjectile(unit.x + 56, unit.y - 122, RIFT_X - 16, GROUND_Y - 90, '#f472b6', '#fffbeb', 20, 0.24)
      this.rainbowLasers.push({
        startX: unit.x + unit.radius * 0.75,
        y: unit.y - unit.radius * 1.05,
        endX: WORLD_WIDTH + 40,
        life: 0.52,
        maxLife: 0.52,
        width: 72,
      })
      for (const e of this.enemies) {
        if (e.hp > 0 && e.x >= unit.x - 40) {
          this.damageEnemy(e, unit.atk, unit.knockbackPower, '#ffe07d', true)
        }
      }
    } else if (unit.defId === 'water_jelly') {
      soundEngine.playWaterBubble()
    } else {
      soundEngine.playMeleeHit(unit.defId === 'pebble_shield')
    }

    const isCrit = Math.random() < relicStats.critChance + (this.stagePlan.gimmick.critBonus ?? 0)
    const dmg = Math.max(1, Math.round(unit.atk * (isCrit ? relicStats.critMultiplier : 1)))
    this.damageEnemyBase(dmg, isCrit ? '#fde047' : '#fb7185', isCrit)
  }

  private damageEnemyBase(dmg: number, color: string, isCrit = false): void {
    if (this.enemyBaseHp <= 0 || dmg <= 0) return
    this.enemyBaseHp = Math.max(0, this.enemyBaseHp - dmg)
    this.enemyBaseHitFlash = 1
    this.totalDamageDealt += dmg

    this.spawnBurst(RIFT_X - 18, GROUND_Y - 68, isCrit ? 12 : 6, color, 'spark', 130)
    this.spawnFloatingText(
      RIFT_X - 18 + (Math.random() - 0.5) * 26,
      GROUND_Y - 120,
      isCrit ? `${dmg}!` : `${dmg}`,
      color,
      isCrit ? 1.25 : 0.98,
      isCrit,
    )

    // Enemy Base 50% HP Crisis Trigger!
    if (!this.baseCrisisTriggered && this.enemyBaseHp > 0 && this.enemyBaseHp <= this.enemyBaseMaxHp * 0.5) {
      this.baseCrisisTriggered = true
      this.triggerBaseCrisis(this.stagePlan.bossName)
    }
  }

  private performUnitAttack(unit: UnitEntity, primaryTarget: EnemyEntity): void {
    const relicStats = this.getRelicStats()

    if (unit.defId === 'water_jelly' || unit.defId === 'pebble_shield') {
      const heavy = unit.defId === 'pebble_shield'
      if (heavy) {
        soundEngine.playMeleeHit(true)
      } else {
        soundEngine.playWaterBubble()
      }
      const hitX = primaryTarget.x - primaryTarget.radius * 0.45
      const hitY = primaryTarget.y - primaryTarget.radius * 0.65

      if (heavy) {
        // 조약돌 방패: 전방 부채꼴 황토·백색 충격파 아크 + 시각적 넉백 반동
        this.spawnHitImpact(unit.x + 26, unit.y - 34, 48, '#fbbf24', '#fffbeb', 0.05, 0.24, 'shield_bash')
        this.spawnBurst(hitX, hitY, 5, '#fef3c7', 'shard', 140)
      } else {
        // 푸딩슬라임: 포물선 물방울 탄 + 착탄 동심원 물파동 & 물방울 4개 튐
        this.spawnProjectile(
          unit.x + 14,
          unit.y - 26,
          primaryTarget.x,
          hitY,
          '#38bdf8',
          '#e0f2fe',
          10,
          0.18,
          36,
          'water_droplet',
        )
        this.spawnHitImpact(primaryTarget.x, primaryTarget.y - 4, 34, '#38bdf8', '#e0f2fe', 0, 0.28, 'water_splash')
        this.spawnBurst(hitX, hitY, 4, '#7dd3fc', 'circle', 115)
        primaryTarget.hitResidueTimer = 0.4
        primaryTarget.hitResidueKind = 'water'
      }

      this.damageEnemy(
        primaryTarget,
        unit.atk,
        unit.knockbackPower,
        heavy ? '#fde68a' : '#7dd3fc',
        heavy,
      )
      if (heavy) {
        const splashTarget = this.enemies.find(
          (e) =>
            e.uid !== primaryTarget.uid &&
            e.hp > 0 &&
            Math.abs(e.x - primaryTarget.x) <= 64,
        )
        if (splashTarget) {
          this.damageEnemy(
            splashTarget,
            Math.round(unit.atk * 0.7),
            Math.round(unit.knockbackPower * 0.8),
            '#fde68a',
            false,
          )
        }
      }
      return
    }

    if (unit.defId === 'lightning_fox') {
      soundEngine.playChainLightning()
      this.spawnProjectile(
        unit.x + 28,
        unit.y - 54,
        primaryTarget.x,
        primaryTarget.y - primaryTarget.radius * 0.85,
        '#38bdf8',
        '#fef08a',
        12,
        0.18,
      )
      // 번개 여우: 황금빛 전격 잔상 + 지그재그 참격
      this.spawnHitImpact(unit.x + 34, unit.y - 46, 42, '#fbbf24', '#fef08a', -0.08, 0.24, 'lightning_arc')

      const maxTargets = 3 + relicStats.chainExtraTargets
      const sorted = this.enemies
        .filter((e) => e.hp > 0 && e.x >= unit.x - 40)
        .sort((a, b) => Math.abs(a.x - primaryTarget.x) - Math.abs(b.x - primaryTarget.x))
        .slice(0, maxTargets)

      const points: Array<{ x: number; y: number }> = [
        { x: unit.x + unit.radius * 0.5, y: unit.y - unit.radius * 0.9 },
      ]

      sorted.forEach((enemy, idx) => {
        const dmgScale = idx === 0 ? 1 : 0.86
        this.damageEnemy(enemy, Math.round(unit.atk * dmgScale), unit.knockbackPower, '#fde047', false)
        enemy.hitResidueTimer = 0.4
        enemy.hitResidueKind = 'electric'
        points.push({ x: enemy.x, y: enemy.y - enemy.radius * 0.85 })
        this.spawnHitImpact(enemy.x, enemy.y - enemy.radius * 0.7, 26, '#fde047', '#ffffff', 0.35, 0.2, 'lightning_arc')
        this.spawnBurst(enemy.x, enemy.y - enemy.radius * 0.85, 5, '#fde047', 'spark', 150)
      })

      // Chain also arcs to Enemy Base if within range!
      if (sorted.length < maxTargets && RIFT_X - 24 - unit.x <= unit.range + 45) {
        this.damageEnemyBase(Math.round(unit.atk * 0.85), '#fde047')
        points.push({ x: RIFT_X - 10, y: GROUND_Y - 68 })
      }

      this.chainLightnings.push({
        points,
        life: 0.26,
        maxLife: 0.26,
        color: '#fde047',
      })
      return
    }

    if (unit.defId === 'galaxy_whale') {
      soundEngine.playTidalShockwave()
      // 루나 웨일: 하늘 위에서 사선으로 쏟아지는 은하수 별빛 유성 3줄기 (데미지는 기존 1회 공격력과 동일)
      for (let m = 0; m < 3; m++) {
        const offsetX = (m - 1) * 34
        this.spawnProjectile(
          primaryTarget.x - 115 + offsetX,
          Math.max(40, primaryTarget.y - 250 - m * 22),
          primaryTarget.x + offsetX,
          primaryTarget.y - 18,
          '#a855f7',
          '#7dd3fc',
          15,
          0.22 + m * 0.03,
          12,
          'star_meteor',
        )
      }
      const aoeRadius = 155
      const kb = unit.knockbackPower * relicStats.whaleShockwaveMult
      this.tidalWaves.push({
        x: unit.x + unit.radius * 0.6,
        speed: 440,
        width: 96,
        life: 0.48,
        maxLife: 0.48,
        isUltimate: false,
      })

      for (const e of this.enemies) {
        if (e.hp <= 0) continue
        if (Math.abs(e.x - primaryTarget.x) <= aoeRadius) {
          this.damageEnemy(e, unit.atk, kb, '#60a5fa', true)
          e.hitResidueTimer = 0.4
          e.hitResidueKind = 'starlight'
          this.spawnHitImpact(e.x, e.y - e.radius * 0.5, 42, '#a855f7', '#7dd3fc', 0, 0.3, 'meteor_nebula')
          this.spawnBurst(e.x, e.y - e.radius * 0.6, 5, '#fde047', 'star', 135)
        }
      }

      if (Math.abs(RIFT_X - 20 - primaryTarget.x) <= aoeRadius + 30) {
        this.damageEnemyBase(unit.atk, '#60a5fa')
      }

      this.screenShake = Math.max(this.screenShake, 5)
      return
    }

    if (unit.defId === 'time_goddess') {
      soundEngine.playTimeStopLaser()
      // 크로노아: 대상 발밑 황금 로마숫자 시계 마법진(0.2초 회전) + 하늘에서 황금·에메랄드 시간의 빛기둥
      this.magicCircles.push({
        x: primaryTarget.x,
        y: GROUND_Y - 4,
        radius: 68,
        color: '#fde047',
        secondaryColor: '#34d399',
        life: 0.24,
        maxLife: 0.24,
        isLegendary: true,
        hasClockHands: true,
      })
      this.spawnHitImpact(primaryTarget.x, GROUND_Y - 12, 62, '#fde047', '#34d399', 0, 0.36, 'chrono_pillar')

      const freezeDuration = 1.5 + relicStats.timeStopBonusSec
      this.timeStopGlobalTimer = Math.max(this.timeStopGlobalTimer, freezeDuration)

      for (const e of this.enemies) {
        if (e.hp <= 0) continue
        this.applyTimeStopToEnemy(e, freezeDuration)
      }

      const beamY = unit.y - unit.radius * 1.05
      const beamStartX = unit.x + unit.radius * 0.75
      this.rainbowLasers.push({
        startX: beamStartX,
        y: beamY,
        endX: WORLD_WIDTH + 40,
        life: 0.56,
        maxLife: 0.56,
        width: 78,
      })

      for (const e of this.enemies) {
        if (e.hp <= 0) continue
        if (e.x >= unit.x - 40) {
          this.damageEnemy(e, unit.atk, unit.knockbackPower, '#ffe07d', true)
          e.hitResidueTimer = 0.4
          e.hitResidueKind = 'starlight'
          this.spawnHitImpact(e.x, e.y - e.radius * 0.75, 40, '#f472b6', '#fffbeb', 0, 0.25, 'water_ripple')
          this.spawnBurst(e.x, e.y - e.radius * 0.75, 6, '#f472b6', 'star', 180)
        }
      }

      // Rainbow Laser reaches Enemy Base too!
      this.damageEnemyBase(Math.round(unit.atk * 0.75), '#ffe07d', true)

      this.screenShake = Math.max(this.screenShake, 9)
      this.screenFlash = Math.max(this.screenFlash, 0.22)
      this.screenFlashColor = '#e9d5ff'
      this.spawnFloatingText(unit.x + 120, beamY - 58, '시간 정지 · 무지개 별빛 폭격!', '#f5d0fe', 1.2)
    }
  }

  private damageEnemy(
    enemy: EnemyEntity,
    rawDamage: number,
    knockback: number,
    color: string,
    isHeavyFx: boolean,
  ): void {
    const critRate = 0.15 + (this.stagePlan.gimmick.critBonus ?? 0)
    const isCrit = Math.random() < critRate
    const dmg = Math.max(1, Math.round(rawDamage * (isCrit ? 1.3 : 1)))

    enemy.hp -= dmg
    enemy.hitFlash = 1
    this.totalDamageDealt += dmg

    // Restrained hit-stop (0.04~0.05s) + radial sparks + micro screen shake on crit/heavy
    const hitX = enemy.x - enemy.radius * 0.3
    const hitY = enemy.y - enemy.radius * 0.72
    if (isCrit || isHeavyFx) {
      this.hitStopTimer = Math.max(this.hitStopTimer, isCrit ? 0.045 : 0.04)
      if (isCrit) {
        this.screenShake = Math.max(this.screenShake, 3.4)
        soundEngine.playMeleeHit(true)
      }
      this.spawnHitImpact(hitX, hitY, isCrit ? 36 : 26, isCrit ? '#fde047' : color, '#ffffff', 0, 0.23, 'burst')
      this.spawnBurst(hitX, hitY, isCrit ? 6 : 4, isCrit ? '#fde047' : color, 'spark', 155)
    } else {
      this.spawnBurst(hitX, hitY, 4, color, 'spark', 120)
    }

    // [고기방패 탱커형] Dark Turtle emits emerald hexagonal shield ripple in front of its tower shield!
    if (enemy.defId === 'dark_turtle' || enemy.defId === 'boss_iron_shell') {
      this.spawnHitImpact(
        enemy.x - enemy.radius * 0.92,
        enemy.y - enemy.radius * 0.85,
        enemy.isBoss ? 48 : 34,
        '#34d399',
        '#d1fae5',
        0,
        0.25,
        'shield_ripple',
      )
    }

    const isStrongKnockback = knockback >= 45
    let effectiveKb = knockback * (1 - enemy.knockbackResist)

    if (enemy.isBoss && isStrongKnockback) {
      if (enemy.statusImmuneTimer > 0) {
        effectiveKb = 0
        if (isHeavyFx) {
          this.spawnFloatingText(enemy.x, enemy.y - enemy.radius * 2.15, '넉백 면역!', '#fcd34d', 0.95)
        }
      } else if (effectiveKb > 2) {
        enemy.statusImmuneTimer = 6.0
        this.spawnFloatingText(enemy.x, enemy.y - enemy.radius * 2.2, '보스 상태이상 면역 6s!', '#fde68a', 0.98)
      }
    }

    // Minimal real knockback (5~10px on normal hits) + expressive visual spring-back offset
    if (effectiveKb > 2) {
      if (isStrongKnockback) {
        enemy.knockbackVel = Math.min(540, enemy.knockbackVel + effectiveKb * 4.2)
      } else {
        enemy.knockbackVel = Math.min(95, enemy.knockbackVel + effectiveKb * 1.4)
      }
      enemy.visualKnockbackOffset = Math.min(26, enemy.visualKnockbackOffset + (isHeavyFx ? 20 : 10))
    } else if (isHeavyFx) {
      enemy.visualKnockbackOffset = Math.min(18, enemy.visualKnockbackOffset + 12)
    }

    if (enemy.isBoss) {
      this.lastBossSeen = {
        name: enemy.name,
        hp: Math.max(0, enemy.hp),
        maxHp: enemy.maxHp,
      }
    }

    this.spawnFloatingText(
      enemy.x + (Math.random() - 0.5) * 18,
      enemy.y - enemy.radius * 1.65,
      isCrit ? `${dmg}!` : `${dmg}`,
      isCrit ? '#fde047' : color,
      isCrit ? 1.4 : isHeavyFx ? 1.05 : 0.94,
      isCrit,
      isCrit ? 0.92 : 0.72,
      isCrit ? -155 : -128,
      (Math.random() - 0.5) * 68,
      340,
    )
  }

  private updateEnemies(dt: number, slowMult: number, pebbleThornsPct: number): void {
    const isAssassinGimmick = Boolean(this.stagePlan.gimmick.assassinBacklinePriority)

    // Precompute whether any backline (ranged/high-tier) ally exists for Assassin Ambush gimmick
    const hasBacklineAlly = isAssassinGimmick
      ? this.units.some(
          (u) =>
            u.hp > 0 &&
            (u.defId === 'lightning_fox' || u.defId === 'time_goddess' || u.defId === 'galaxy_whale'),
        )
      : false

    for (const enemy of this.enemies) {
      enemy.age += dt
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt * 16.5)
      enemy.attackAnim = Math.max(0, enemy.attackAnim - dt * 3.4)
      enemy.hitResidueTimer = Math.max(0, enemy.hitResidueTimer - dt)
      if (Math.abs(enemy.visualKnockbackOffset) > 0.2) {
        enemy.visualKnockbackOffset *= Math.pow(0.0015, dt)
      } else {
        enemy.visualKnockbackOffset = 0
      }
      if (enemy.statusImmuneTimer > 0) {
        enemy.statusImmuneTimer = Math.max(0, enemy.statusImmuneTimer - dt)
      }

      if (Math.abs(enemy.knockbackVel) > 1) {
        enemy.x = Math.min(RIFT_X - 10, enemy.x + enemy.knockbackVel * dt)
        enemy.knockbackVel *= Math.pow(0.04, dt)
      }

      if (enemy.freezeTimer > 0) {
        enemy.isMoving = false
        enemy.windupTimer = 0
        enemy.freezeTimer = Math.max(0, enemy.freezeTimer - dt)
        continue
      }

      const isAssassin =
        isAssassinGimmick && (enemy.defId === 'spiky_hog' || enemy.defId === 'nightmare_bat')

      // Find nearest eligible ally unit in range
      let targetUnit: UnitEntity | null = null
      let bestDist = Infinity
      for (const u of this.units) {
        if (u.hp <= 0) continue

        // In [암살자 습격], fast assassins bypass frontline Jelly/Shield to dive backline ranged/high-tier units!
        if (
          isAssassin &&
          hasBacklineAlly &&
          (u.defId === 'water_jelly' || u.defId === 'pebble_shield')
        ) {
          continue
        }

        const dist = enemy.x - u.x
        if (dist >= -enemy.radius - u.radius && dist <= enemy.range + u.radius) {
          if (dist < bestDist) {
            bestDist = dist
            targetUnit = u
          }
        }
      }

      const distToSanctuary = enemy.x - (SANCTUARY_X + 26)
      const inSanctuaryRange = distToSanctuary <= enemy.range
      const isRangedEnemy =
        enemy.defId === 'nightmare_bat' ||
        enemy.defId === 'boss_star_eater' ||
        enemy.defId === 'boss_void_emperor'

      const executeEnemyStrikeOnUnit = (unit: UnitEntity) => {
        enemy.attackAnim = 1
        const incomingDmg =
          unit.defId === 'pebble_shield' ? Math.max(1, Math.round(enemy.atk * 0.75)) : enemy.atk
        unit.hp -= incomingDmg
        unit.hitFlash = 1
        unit.hitResidueTimer = 0.4
        unit.hitResidueKind =
          enemy.defId === 'nightmare_bat' || enemy.defId === 'boss_void_emperor' ? 'void' : 'fire'
        const kb = enemy.knockbackPower * (1 - unit.knockbackResist)
        if (kb > 2) {
          if (enemy.isBoss) {
            unit.knockbackVel = Math.max(-240, unit.knockbackVel - kb * 2.4)
            unit.visualKnockbackOffset = Math.max(-28, unit.visualKnockbackOffset - 24)
            // Boss slam shockwave also shoves nearby squishy allies within 65px
            for (const ally of this.units) {
              if (ally.uid !== unit.uid && ally.hp > 0 && Math.abs(ally.x - unit.x) <= 65) {
                const splashKb = enemy.knockbackPower * 0.45 * (1 - ally.knockbackResist)
                if (splashKb > 2) {
                  ally.knockbackVel = Math.max(-180, ally.knockbackVel - splashKb * 2.1)
                  ally.visualKnockbackOffset = Math.max(-16, ally.visualKnockbackOffset - 12)
                }
              }
            }
          } else {
            unit.knockbackVel = Math.max(-110, unit.knockbackVel - kb * 1.35)
            unit.visualKnockbackOffset = Math.max(-24, unit.visualKnockbackOffset - 12)
          }
        }
        soundEngine.playHit(enemy.isBoss)
        const hitX = unit.x + unit.radius * 0.35
        const hitY = unit.y - unit.radius * 0.7
        if (enemy.isBoss) {
          this.spawnBossAttackFx(enemy, unit.x, hitY)
        } else if (isRangedEnemy) {
          this.spawnProjectile(
            enemy.x - enemy.radius * 0.6,
            enemy.y - enemy.radius * 0.9,
            unit.x,
            hitY,
            enemy.defId === 'nightmare_bat' ? '#ec4899' : enemy.accentColor,
            '#fdf4ff',
            9,
            0.2,
          )
          if (enemy.defId === 'nightmare_bat') {
            this.spawnHitImpact(unit.x, hitY, 34, '#c084fc', '#f472b6', 0, 0.3, 'void_vortex')
          }
        } else if (enemy.defId === 'spiky_hog') {
          this.spawnHitImpact(hitX, hitY, 34, '#fb923c', '#fef3c7', -0.25, 0.22, 'claw')
        } else if (enemy.defId === 'dark_turtle') {
          this.spawnHitImpact(hitX, hitY, 36, '#34d399', '#d1fae5', 0, 0.24, 'shield_bash')
        }
        this.spawnBurst(hitX, hitY, 4, enemy.defId === 'spiky_hog' ? '#fb923c' : '#fb7185', 'spark', 100)

        if (unit.defId === 'pebble_shield' && pebbleThornsPct > 0) {
          const reflect = Math.round(enemy.atk * pebbleThornsPct)
          this.damageEnemy(enemy, reflect, 10, '#34d399', false)
        }
      }

      const executeEnemyStrikeOnSanctuary = () => {
        enemy.attackAnim = 1
        this.sanctuaryHp = Math.max(0, this.sanctuaryHp - enemy.atk)
        this.sanctuaryHitFlash = 1
        if (enemy.isBoss) {
          this.screenShake = Math.max(this.screenShake, 9)
        }
        soundEngine.playBaseWarning()
        if (enemy.isBoss) {
          this.spawnBossAttackFx(enemy, SANCTUARY_X + 20, GROUND_Y - 62)
        } else if (isRangedEnemy) {
          this.spawnProjectile(
            enemy.x - enemy.radius * 0.6,
            enemy.y - enemy.radius * 0.9,
            SANCTUARY_X + 20,
            GROUND_Y - 62,
            enemy.defId === 'nightmare_bat' ? '#ec4899' : enemy.accentColor,
            '#fdf4ff',
            9,
            0.2,
          )
          if (enemy.defId === 'nightmare_bat') {
            this.spawnHitImpact(SANCTUARY_X + 20, GROUND_Y - 62, 36, '#c084fc', '#f472b6', 0, 0.3, 'void_vortex')
          }
        } else if (enemy.defId === 'spiky_hog') {
          this.spawnHitImpact(SANCTUARY_X + 22, GROUND_Y - 60, 34, '#fb923c', '#fef3c7', -0.2, 0.22, 'claw')
        }
        this.spawnFloatingText(
          SANCTUARY_X + 12,
          GROUND_Y - 115,
          `-${enemy.atk}`,
          '#fb7185',
          1.1,
          false,
          0.78,
          -125,
          (Math.random() - 0.5) * 45,
          320,
        )
        this.spawnBurst(SANCTUARY_X + 22, GROUND_Y - 60, 5, '#fb7185', 'spark', 120)
      }

      if (enemy.windupTimer > 0) {
        enemy.isMoving = false
        enemy.windupTimer -= dt
        if (enemy.windupTimer <= 0) {
          enemy.windupTimer = 0
          if (targetUnit) {
            executeEnemyStrikeOnUnit(targetUnit)
          } else if (inSanctuaryRange) {
            executeEnemyStrikeOnSanctuary()
          }
        }
        continue
      }

      if (targetUnit) {
        enemy.isMoving = false
        enemy.attackTimer -= dt
        if (enemy.attackTimer <= 0) {
          enemy.attackTimer = enemy.attackInterval
          enemy.windupTimer = enemy.windupDuration
        }
      } else if (inSanctuaryRange) {
        enemy.isMoving = false
        enemy.attackTimer -= dt
        if (enemy.attackTimer <= 0) {
          enemy.attackTimer = enemy.attackInterval
          enemy.windupTimer = enemy.windupDuration
        }
      } else {
        enemy.isMoving = true
        enemy.x = Math.max(SANCTUARY_X + 26, enemy.x - enemy.speed * slowMult * dt)

        // [지상 질주형] Spiky Shadow Assassin kicks up heel dust while sprinting!
        if (enemy.defId === 'spiky_hog') {
          enemy.stepTimer -= dt
          if (enemy.stepTimer <= 0) {
            enemy.stepTimer = 0.15
            this.spawnHeelDust(enemy.x + 18, enemy.y - 2, 1)
          }
        }

        // [묵직한 보행형 보스] Heavy Boss Golem emits ground shockwave rings per footstep!
        if (
          enemy.defId === 'boss_clockwork_golem' ||
          enemy.defId === 'boss_iron_shell' ||
          enemy.defId === 'boss_void_emperor'
        ) {
          enemy.stepTimer -= dt
          if (enemy.stepTimer <= 0) {
            enemy.stepTimer = 0.56
            this.groundRings.push({
              x: enemy.x,
              y: enemy.y + 3,
              maxRadius: enemy.radius * 1.45,
              color: enemy.accentColor,
              life: 0.48,
              maxLife: 0.48,
            })
            this.spawnHeelDust(enemy.x + 12, enemy.y - 2, 1)
          }
        }
      }
    }
  }

  private spawnBossAttackFx(enemy: EnemyEntity, targetX: number, targetY: number): void {
    switch (enemy.defId) {
      case 'boss_cloud_king':
        // 먹구름 슬라임 대왕: 분홍빛 낙뢰 기둥 + 바닥 전류 파동
        this.spawnHitImpact(targetX, GROUND_Y, 64, '#f472b6', '#fdf2f8', 0, 0.36, 'boss_thunderbolt')
        this.groundRings.push({
          x: targetX,
          y: GROUND_Y + 2,
          maxRadius: 72,
          color: '#f472b6',
          life: 0.34,
          maxLife: 0.34,
        })
        this.screenShake = Math.max(this.screenShake, 4.5)
        break

      case 'boss_iron_shell':
        // 가시 철갑 거북왕: 방패로 땅을 내려찍는 주황빛 용암 충격파 + 짧은 카메라 흔들림
        this.spawnHitImpact(targetX, GROUND_Y, 82, '#f97316', '#fef08a', 0, 0.38, 'boss_lava_slam')
        this.groundRings.push({
          x: targetX,
          y: GROUND_Y + 3,
          maxRadius: 94,
          color: '#fb923c',
          life: 0.38,
          maxLife: 0.38,
        })
        this.screenShake = Math.max(this.screenShake, 7.5)
        break

      case 'boss_clockwork_golem':
        // 태엽 심연 골렘: 붉은 코어 에너지 폭주 + 거대한 진홍색 주먹 강타 파동
        this.spawnHitImpact(enemy.x - 16, enemy.y - 125, 44, '#ef4444', '#fecaca', 0, 0.3, 'burst')
        this.spawnHitImpact(targetX, targetY, 78, '#dc2626', '#fef2f2', 0, 0.36, 'boss_crimson_fist')
        this.groundRings.push({
          x: targetX,
          y: GROUND_Y + 2,
          maxRadius: 88,
          color: '#ef4444',
          life: 0.36,
          maxLife: 0.36,
        })
        this.screenShake = Math.max(this.screenShake, 8)
        break

      case 'boss_star_eater':
        // 별식자 그림자 용: 주황·보라 우주 브레스 구체 발사 + 착탄 시 성운 폭발
        this.spawnProjectile(
          enemy.x - 86,
          enemy.y - 135,
          targetX,
          targetY,
          '#f97316',
          '#e879f9',
          17,
          0.22,
        )
        this.spawnHitImpact(targetX, targetY, 74, '#a855f7', '#fb923c', 0, 0.38, 'boss_nebula_blast')
        this.screenShake = Math.max(this.screenShake, 5.5)
        break

      case 'boss_void_emperor': {
        // 공허의 시계탑 군주: 지팡이에서 보라색 공허 번개 광선 + 회전하는 로마숫자 마법진
        const staffX = enemy.x - 78
        const staffY = enemy.y - 168
        const dx = targetX - staffX
        const dy = targetY - staffY
        const dist = Math.hypot(dx, dy)
        const angle = Math.atan2(dy, dx)
        this.spawnHitImpact(staffX, staffY, dist, '#a855f7', '#f5d0fe', angle, 0.35, 'boss_void_ray')
        this.spawnHitImpact(targetX, targetY, 62, '#c084fc', '#fde047', 0, 0.4, 'void_vortex')
        this.screenShake = Math.max(this.screenShake, 6.5)
        break
      }

      default:
        break
    }
  }

  private cleanupDeadEntities(shardDropMult: number): void {
    const manaCfg = this.getManaConfig()

    const hasFrontlineTank = this.units.some(
      (u) => u.hp > 0 && (u.defId === 'water_jelly' || u.defId === 'pebble_shield'),
    )

    this.units = this.units.filter((u) => {
      if (u.hp > 0) return true
      this.spawnBurst(u.x, u.y - u.radius * 0.7, 12, '#e2e8f0', 'star', 110)

      const isRangedOrBackline =
        u.defId === 'lightning_fox' || u.defId === 'galaxy_whale' || u.defId === 'time_goddess'
      if (
        isRangedOrBackline &&
        !hasFrontlineTank &&
        u.age < 5.5 &&
        !this.saveData.tacticalHintShown &&
        !this.tacticalHintText
      ) {
        this.tacticalHintText = '원거리 정령은 체력이 약해요! 앞을 막아줄 친구를 먼저 세워보세요.'
        this.tacticalHintTimer = 5.0
        const updated = markTacticalHintShown(this.saveData)
        this.saveData = updated
        this.onSaveUpdated(updated)
      }
      return false
    })

    this.enemies = this.enemies.filter((e) => {
      if (e.hp > 0) return true
      this.enemiesDefeated += 1
      soundEngine.playEnemyDefeat(e.isBoss)
      this.mana = Math.min(manaCfg.maxMana, this.mana + e.manaReward)
      const gainedShards = Math.max(1, Math.round(e.shardReward * shardDropMult))
      this.runShards += gainedShards

      this.spawnBurst(e.x, e.y - e.radius * 0.8, e.isBoss ? 44 : 14, e.isBoss ? '#fde047' : e.accentColor, 'star', e.isBoss ? 250 : 140)
      if (e.isBoss) {
        this.screenShake = 12
        this.screenFlash = 0.32
        this.screenFlashColor = '#fde047'
        this.spawnFloatingText(e.x, e.y - e.radius * 2, `BOSS 격파! +${gainedShards} ★`, '#fde047', 1.35)
        if (this.lastBossSeen) {
          this.lastBossSeen.hp = 0
        }
      }
      return false
    })
  }

  private handleStageCleared(): void {
    soundEngine.playWaveClear()
    const stageBonusShards = Math.round((22 + this.wave * 12) * this.getRelicStats().shardDropMult)
    this.runShards += stageBonusShards

    this.spawnBurst(RIFT_X - 20, GROUND_Y - 70, 50, '#fde047', 'star', 260)

    const sanctuaryHpPct = Math.max(0, Math.min(100, Math.round((this.sanctuaryHp / Math.max(1, this.sanctuaryMaxHp)) * 100)))
    const star1Cleared = true
    const star2Hp70 = sanctuaryHpPct >= 70
    const star3Under90s = this.waveElapsed <= 90
    const stars = 1 + (star2Hp70 ? 1 : 0) + (star3Under90s ? 1 : 0)

    const isFirstClear = (this.saveData.stageStars[this.wave] ?? 0) === 0
    const goldEarned = getStageGoldReward(this.wave, isFirstClear)

    // Check which guardians unlock upon clearing this stage
    const newlyUnlockedUnits: UnitId[] = UNITS.filter(
      (u) =>
        u.unlockCondition.type === 'stage_clear' &&
        u.unlockCondition.targetValue === this.wave &&
        !this.saveData.unlockedUnits.includes(u.id),
    ).map((u) => u.id)

    const { save: nextSave, autoEquipped } = recordStageVictory(
      this.saveData,
      this.wave,
      stars,
      goldEarned,
      stageBonusShards,
      newlyUnlockedUnits,
    )
    this.saveData = nextSave
    this.onSaveUpdated(nextSave)

    this.stageClearResult = {
      stage: this.wave,
      stars,
      star1Cleared,
      star2Hp70,
      star3Under90s,
      sanctuaryHpPct,
      durationSec: Math.round(this.waveElapsed),
      goldEarned,
      shardsEarned: stageBonusShards,
      isFirstClear,
      newlyUnlockedUnits,
      autoEquippedUnits: autoEquipped,
    }

    this.phase = 'stage_clear'
    this.pushHudSnapshot()
  }

  private finishRunAsGameOver(wasRetired: boolean, isVictory = false): void {
    if (!wasRetired && !isVictory) {
      soundEngine.playDefeat()
    }

    const activeBoss = this.enemies.find((e) => e.isBoss && e.hp > 0)
    const baseDestroyedPct = Math.min(
      100,
      Math.round(((this.enemyBaseMaxHp - this.enemyBaseHp) / Math.max(1, this.enemyBaseMaxHp)) * 100),
    )
    const baseRemainingPct = Math.max(
      0,
      Number(((this.enemyBaseHp / Math.max(1, this.enemyBaseMaxHp)) * 100).toFixed(1)),
    )

    let bossName: string | null = null
    let bossRemainingPct: number | null = null
    let nearMissHeadline = ''
    let nearMissSubtext = ''

    if (isVictory) {
      nearMissHeadline = `STAGE 10 최종 정복! 어둠의 문 완전 파괴!`
      nearMissSubtext = `모든 스테이지와 최종 보스를 격파하고 정령의 숲을 지켜냈습니다!`
    } else if (activeBoss) {
      bossName = activeBoss.name
      bossRemainingPct = Math.max(0.1, Number(((activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1)))
      nearMissHeadline = `보스 체력 ${bossRemainingPct}% 남기고 패배!`
      nearMissSubtext =
        bossRemainingPct <= 15
          ? `정말 아까웠어요! ${bossName}이(가) 눈앞에서 쓰러질 뻔했습니다.`
          : `적 기지 체력 ${baseRemainingPct}%! [${this.stagePlan.gimmick.name}]에 맞춰 조합을 다듬어 보세요.`
    } else if (wasRetired) {
      nearMissHeadline = `STAGE ${this.wave} 전투 기록 정산!`
      nearMissSubtext = `모은 별조각으로 성소를 강화하고 STAGE ${MAX_STAGE} 정복에 도전해 보세요.`
    } else {
      nearMissHeadline = `STAGE ${this.wave} 적 기지 체력 ${baseRemainingPct}% 남기고 패배!`
      nearMissSubtext = `조금만 더! [${this.stagePlan.gimmick.name}] 기믹에 맞춰 전선을 재정비해 보세요.`
    }

    const isNewBestWave = this.wave > this.saveData.bestWave

    const nextFailures = { ...(this.saveData.stageFailures ?? {}) }
    if (!wasRetired && !isVictory) {
      nextFailures[this.wave] = (nextFailures[this.wave] ?? 0) + 1
    }

    const nextSave: SaveData = {
      ...this.saveData,
      stageFailures: nextFailures,
      starShards: this.saveData.starShards + this.runShards,
      bestWave: Math.max(this.saveData.bestWave, this.wave),
      bestDamage: Math.max(this.saveData.bestDamage, this.totalDamageDealt),
      totalRuns: this.saveData.totalRuns + 1,
      totalKills: this.saveData.totalKills + this.enemiesDefeated,
    }
    this.saveData = nextSave
    persistSaveData(nextSave)
    this.onSaveUpdated(nextSave)

    this.summary = {
      isVictory,
      waveReached: this.wave,
      wavesCleared: isVictory ? MAX_STAGE : Math.max(0, this.wave - 1),
      enemiesDefeated: this.enemiesDefeated,
      shardsEarned: this.runShards,
      totalDamageDealt: this.totalDamageDealt,
      highestRarityUnit: this.highestRarityUnit,
      summonCounts: { ...this.summonCounts },
      relicIds: this.activeRelics.map((r) => r.id),
      bossName,
      bossRemainingPct,
      waveProgressPct: baseDestroyedPct,
      nearMissHeadline,
      nearMissSubtext,
      isNewBestWave,
      durationSec: Math.round(this.runDuration),
    }

    this.phase = 'gameover'
    this.pushHudSnapshot()
  }

  private updateVisualFx(dt: number): void {
    this.sanctuaryHitFlash = Math.max(0, this.sanctuaryHitFlash - dt * 4)
    this.sanctuaryUpgradeFlash = Math.max(0, this.sanctuaryUpgradeFlash - dt * 1.8)
    this.enemyBaseHitFlash = Math.max(0, this.enemyBaseHitFlash - dt * 4)
    this.screenShake = Math.max(0, this.screenShake - dt * 28)
    this.screenFlash = Math.max(0, this.screenFlash - dt * 1.45)

    for (const p of this.particles) {
      p.life -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.gravity) p.vy += p.gravity * dt
      if (p.rotation !== undefined && p.vRot !== undefined) p.rotation += p.vRot * dt
      p.alpha = Math.max(0, p.life / p.maxLife)
    }
    this.particles = this.particles.filter((p) => p.life > 0)

    for (const c of this.chainLightnings) c.life -= dt
    this.chainLightnings = this.chainLightnings.filter((c) => c.life > 0)

    for (const tw of this.tidalWaves) {
      tw.x += tw.speed * dt
      tw.life -= dt
    }
    this.tidalWaves = this.tidalWaves.filter((tw) => tw.life > 0)

    for (const bs of this.bossShockwaves) {
      bs.x -= bs.speed * dt
      bs.life -= dt
    }
    this.bossShockwaves = this.bossShockwaves.filter((bs) => bs.life > 0)

    for (const gr of this.groundRings) gr.life -= dt
    this.groundRings = this.groundRings.filter((gr) => gr.life > 0)

    for (const pr of this.projectiles) {
      pr.life -= dt
      const frac = 1 - Math.max(0, pr.life / pr.maxLife)
      pr.x = pr.startX + (pr.targetX - pr.startX) * frac
      pr.y = pr.startY + (pr.targetY - pr.startY) * frac - Math.sin(frac * Math.PI) * (pr.arcHeight ?? 0)
    }
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0)

    for (const hi of this.hitImpacts) {
      hi.life -= dt
    }
    this.hitImpacts = this.hitImpacts.filter((hi) => hi.life > 0)

    for (const rl of this.rainbowLasers) rl.life -= dt
    this.rainbowLasers = this.rainbowLasers.filter((rl) => rl.life > 0)

    for (const mc of this.magicCircles) mc.life -= dt
    this.magicCircles = this.magicCircles.filter((mc) => mc.life > 0)

    for (const ft of this.floatingTexts) {
      ft.life -= dt
      ft.x += (ft.vx ?? 0) * dt
      ft.vy += (ft.gravity ?? 0) * dt
      ft.y += ft.vy * dt
    }
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0)
  }

  private spawnHitImpact(
    x: number,
    y: number,
    radius: number,
    color: string,
    coreColor: string,
    angle: number,
    duration: number,
    kind: HitImpactFx['kind'],
  ): void {
    if (this.hitImpacts.length >= MAX_HIT_IMPACTS) {
      this.hitImpacts.shift()
    }
    this.hitImpacts.push({
      x,
      y,
      radius,
      color,
      coreColor,
      angle,
      life: duration,
      maxLife: duration,
      kind,
    })
  }

  private spawnHeelDust(x: number, y: number, kickDir: -1 | 1): void {
    if (this.particles.length >= MAX_PARTICLES) return
    for (let i = 0; i < 2; i++) {
      const maxLife = 0.24 + Math.random() * 0.1
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 4,
        vx: kickDir * (35 + Math.random() * 45),
        vy: -18 - Math.random() * 26,
        size: 5 + Math.random() * 4.5,
        color: kickDir === -1 ? 'rgba(241, 229, 198, 0.85)' : 'rgba(180, 165, 150, 0.8)',
        alpha: 0.8,
        life: maxLife,
        maxLife,
        shape: 'dust',
        gravity: -15,
      })
    }
  }

  private spawnProjectile(
    startX: number,
    startY: number,
    targetX: number,
    targetY: number,
    color: string,
    coreColor: string,
    size: number,
    duration: number,
    arcHeight = 0,
    kind: ProjectileFx['kind'] = 'orb',
  ): void {
    this.projectiles.push({
      x: startX,
      y: startY,
      startX,
      startY,
      targetX,
      targetY,
      color,
      coreColor,
      size,
      life: duration,
      maxLife: duration,
      arcHeight,
      kind,
    })
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    color: string,
    shape: Particle['shape'],
    speed: number,
  ): void {
    const budget = Math.max(0, MAX_PARTICLES - this.particles.length)
    const spawnCount = Math.min(count, budget)
    for (let i = 0; i < spawnCount; i++) {
      const ang = Math.random() * Math.PI * 2
      const spd = speed * (0.4 + Math.random() * 0.75)
      const maxLife = 0.2 + Math.random() * 0.15
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        size: shape === 'star' ? 4.5 + Math.random() * 5.5 : 2.8 + Math.random() * 3.8,
        color,
        alpha: 1,
        life: maxLife,
        maxLife,
        shape,
        gravity: shape === 'circle' ? 220 : 75,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
      })
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1,
    isCrit = false,
    durationSec?: number,
    vy = -42,
    vx = 0,
    gravity = 0,
  ): void {
    const life = durationSec ?? (isCrit ? 1.05 : 0.85)
    this.floatingTexts.push({
      x,
      y,
      vx,
      vy,
      gravity,
      text,
      color,
      scale,
      life,
      maxLife: life,
      isCrit,
    })
  }

  public getHudSnapshot(): HudSnapshot {
    const manaCfg = this.getManaConfig()
    const boss = this.enemies.find((e) => e.isBoss && e.hp > 0)

    const unitCosts = {} as Record<UnitId, number>
    const unitMaxCooldowns = {} as Record<UnitId, number>
    const unitActiveCounts = {} as Record<UnitId, number>
    for (const u of UNITS) {
      unitCosts[u.id] = this.getUnitCost(u.id)
      unitMaxCooldowns[u.id] = this.getUnitMaxCooldown(u.id)
      unitActiveCounts[u.id] = this.getActiveUnitCount(u.id)
    }

    const baseDamageRatio = Math.max(
      0,
      Math.min(1, (this.enemyBaseMaxHp - this.enemyBaseHp) / Math.max(1, this.enemyBaseMaxHp)),
    )

    return {
      phase: this.phase,
      isPaused: this.isPaused,
      speedMultiplier: this.speedMultiplier,
      wave: this.wave,
      maxStage: MAX_STAGE,
      stageFailures: this.saveData.stageFailures?.[this.wave] ?? 0,
      gimmick: this.stagePlan.gimmick,
      isBossWave: this.baseCrisisTriggered,
      nextBossWave: this.wave,
      waveProgress: baseDamageRatio,
      sanctuaryHp: Math.ceil(this.sanctuaryHp),
      sanctuaryMaxHp: this.sanctuaryMaxHp,
      enemyBase: {
        name: this.stagePlan.baseName,
        hp: Math.ceil(this.enemyBaseHp),
        maxHp: this.enemyBaseMaxHp,
        hpPercent: Math.max(0, Number(((this.enemyBaseHp / Math.max(1, this.enemyBaseMaxHp)) * 100).toFixed(1))),
        crisisTriggered: this.baseCrisisTriggered,
      },
      mana: Math.floor(this.mana),
      maxMana: manaCfg.maxMana,
      manaRegen: manaCfg.regenPerSec,
      manaLevel: this.manaLevel,
      manaUpgradeCost: manaCfg.upgradeCost,
      manaNextHint: manaCfg.unlockHint,
      unitCooldowns: { ...this.unitCooldowns },
      unitMaxCooldowns,
      unitCosts,
      unitActiveCounts,
      activeBoss: boss
        ? {
            name: boss.name,
            hp: Math.max(0, Math.ceil(boss.hp)),
            maxHp: boss.maxHp,
            hpPercent: Number(((Math.max(0, boss.hp) / boss.maxHp) * 100).toFixed(1)),
            statusImmuneRemaining: Number(boss.statusImmuneTimer.toFixed(1)),
          }
        : null,
      timeStopRemaining: Number(this.timeStopGlobalTimer.toFixed(1)),
      activeRelics: [...this.activeRelics],
      relicChoices: [...this.relicChoices],
      runShards: this.runShards,
      enemiesDefeated: this.enemiesDefeated,
      alliesCount: this.units.length,
      enemiesCount: this.enemies.length,
      bannerEvent: this.bannerEvent,
      tacticalHintText: this.tacticalHintText,
      stageClearResult: this.stageClearResult,
      summary: this.summary,
    }
  }

  public pushHudSnapshot(): void {
    this.onHudSync(this.getHudSnapshot())
  }
}
