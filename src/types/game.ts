export type Rarity = 'normal' | 'rare' | 'sr' | 'usr' | 'legendary'

export type UnitId =
  | 'water_jelly'
  | 'pebble_shield'
  | 'lightning_fox'
  | 'galaxy_whale'
  | 'time_goddess'

export type EnemyId =
  | 'ink_slime'
  | 'spiky_hog'
  | 'dark_turtle'
  | 'nightmare_bat'
  | 'boss_cloud_king'
  | 'boss_iron_shell'
  | 'boss_clockwork_golem'
  | 'boss_star_eater'
  | 'boss_void_emperor'

export type UnlockConditionType = 'starter' | 'stage_clear' | 'star_milestone' | 'gacha'

export interface UnlockCondition {
  type: UnlockConditionType
  targetValue?: number
  description: string
}

export interface UnitDef {
  id: UnitId
  name: string
  title: string
  rarity: Rarity
  rarityLabel: string
  rarityShort: string
  cost: number
  cooldown: number // seconds
  hp: number
  atk: number
  attackInterval: number // seconds
  range: number // px in virtual world (1200w)
  speed: number // px/sec
  knockbackResist: number // 0 to 1
  knockbackPower: number // px pushed on hit
  radius: number // visual & collision scale
  roleTag: string
  specialName: string
  specialDesc: string
  lore: string
  accentColor: string
  secondaryColor: string
  badgeBg: string
  hotkey: string
  maxActive: number | null // battlefield population cap (null = unlimited)
  unlockCondition: UnlockCondition
}

export interface EnemyDef {
  id: EnemyId
  name: string
  title?: string
  isBoss: boolean
  hp: number
  atk: number
  attackInterval: number
  range: number
  speed: number
  knockbackResist: number
  knockbackPower: number
  radius: number
  manaReward: number
  shardReward: number
  primaryColor: string
  accentColor: string
}

export type RelicCategory = 'mana' | 'offense' | 'defense' | 'special'

export interface RelicModifiers {
  manaRegenPct?: number
  maxManaBonus?: number
  costDiscountPct?: number
  cooldownReducePct?: number
  allAtkPct?: number
  allHpPct?: number
  lowTierHpPct?: number // normal & rare
  highTierAtkPct?: number // usr & legendary
  critChance?: number // 0..1
  critMultiplierBonus?: number
  chainExtraTargets?: number
  whaleShockwavePct?: number
  timeStopBonusSec?: number
  sanctuaryHealImmediate?: number
  sanctuaryRegenPerSec?: number
  sanctuaryMaxHpBonus?: number
  enemySlowPct?: number
  jellyDoubleChance?: number
  pebbleThornsPct?: number
  shardDropPct?: number
  waveStartManaBonus?: number
}

export interface RelicDef {
  id: string
  name: string
  rarity: 'common' | 'rare' | 'epic'
  category: RelicCategory
  icon: string // lucide icon key or glyph tag
  accent: string
  shortEffect: string
  description: string
  maxStacks: number
  modifiers: RelicModifiers
}

export interface ActiveRelic {
  id: string
  stacks: number
}

export interface ManaSpringLevel {
  level: number
  maxMana: number
  regenPerSec: number
  upgradeCost: number | null
  unlockHint?: string
}

export interface UnitEntity {
  uid: number
  defId: UnitId
  rarity: Rarity
  x: number
  y: number
  hp: number
  maxHp: number
  atk: number
  range: number
  speed: number
  attackInterval: number
  attackTimer: number
  windupTimer: number // 0.12s anticipation before strike
  windupDuration: number
  attackAnim: number // 0..1 decay
  hitFlash: number // 0..1 decay
  knockbackResist: number
  knockbackPower: number
  radius: number
  age: number
  spawnAnim: number // 0..1 intro scale/glow
  knockbackVel: number
  visualKnockbackOffset: number // purely visual spring-back offset
  hitResidueTimer: number // 0.4s lingering elemental hit residue
  hitResidueKind: 'none' | 'electric' | 'water' | 'starlight' | 'fire' | 'void'
  isMoving: boolean
  stepTimer: number
}

export interface EnemyEntity {
  uid: number
  defId: EnemyId
  name: string
  isBoss: boolean
  x: number
  y: number
  hp: number
  maxHp: number
  atk: number
  range: number
  speed: number
  attackInterval: number
  attackTimer: number
  windupTimer: number // 0.15s crimson omen windup before strike
  windupDuration: number
  attackAnim: number
  hitFlash: number
  knockbackResist: number
  knockbackPower: number
  radius: number
  manaReward: number
  shardReward: number
  age: number
  freezeTimer: number // purple chronostasis freeze from Legendary
  statusImmuneTimer: number // 6s CC immunity for bosses after freeze or strong knockback
  knockbackVel: number
  visualKnockbackOffset: number
  hitResidueTimer: number
  hitResidueKind: 'none' | 'electric' | 'water' | 'starlight' | 'fire' | 'void'
  isMoving: boolean
  stepTimer: number
  primaryColor: string
  accentColor: string
}

export interface BossShockwaveFx {
  x: number
  speed: number
  radius: number
  life: number
  maxLife: number
}

export interface GroundRingFx {
  x: number
  y: number
  maxRadius: number
  color: string
  life: number
  maxLife: number
}

export interface ProjectileFx {
  x: number
  y: number
  targetX: number
  targetY: number
  startX: number
  startY: number
  color: string
  coreColor: string
  size: number
  life: number
  maxLife: number
  arcHeight?: number
  kind?: 'orb' | 'water_droplet' | 'star_meteor'
}

export interface HitImpactFx {
  x: number
  y: number
  radius: number
  color: string
  coreColor: string
  angle: number
  life: number
  maxLife: number
  kind:
    | 'slash'
    | 'burst'
    | 'spark'
    | 'lightning_arc'
    | 'water_ripple'
    | 'water_splash'
    | 'shield_bash'
    | 'meteor_nebula'
    | 'chrono_pillar'
    | 'claw'
    | 'shield_ripple'
    | 'void_vortex'
    | 'boss_thunderbolt'
    | 'boss_lava_slam'
    | 'boss_crimson_fist'
    | 'boss_nebula_blast'
    | 'boss_void_ray'
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  alpha: number
  life: number
  maxLife: number
  shape: 'circle' | 'star' | 'spark' | 'ring' | 'shard' | 'clock' | 'dust'
  gravity?: number
  rotation?: number
  vRot?: number
}

export interface ChainLightningFx {
  points: Array<{ x: number; y: number }>
  life: number
  maxLife: number
  color: string
}

export interface TidalWaveFx {
  x: number
  speed: number
  width: number
  life: number
  maxLife: number
  isUltimate: boolean
}

export interface RainbowLaserFx {
  startX: number
  y: number
  endX: number
  life: number
  maxLife: number
  width: number
}

export interface MagicCircleFx {
  x: number
  y: number
  radius: number
  color: string
  secondaryColor: string
  life: number
  maxLife: number
  isLegendary: boolean
  hasClockHands?: boolean
}

export interface FloatingText {
  x: number
  y: number
  vx?: number
  vy: number
  gravity?: number
  text: string
  color: string
  scale: number
  life: number
  maxLife: number
  isCrit?: boolean
}

export interface SummonBannerEvent {
  id: number
  unitId: UnitId
  rarity: 'usr' | 'legendary'
  unitName: string
  unitTitle: string
  specialName: string
}

export type StageGimmickId =
  | 'mana_surge'
  | 'iron_fortress'
  | 'assassin_ambush'
  | 'titan_march'
  | 'sanctuary_blessing'
  | 'thunder_storm'
  | 'chrono_distortion'

export interface StageGimmickDef {
  id: StageGimmickId
  name: string
  badgeColor: string
  summary: string
  tip: string
  manaRegenMult?: number
  spawnRateMult?: number
  enemyKnockbackResistAdd?: number
  rangedAtkMult?: number
  enemySpeedMult?: number
  assassinBacklinePriority?: boolean
  enemyHpMult?: number
  enemyAtkMult?: number
  allyHpMult?: number
  allySpeedMult?: number
  cooldownMult?: number
  critBonus?: number
  baseHpMult?: number
}

export type GamePhase = 'title' | 'world_map' | 'playing' | 'relic_select' | 'stage_clear' | 'gameover'

export interface StageClearResult {
  stage: number
  stars: number
  star1Cleared: boolean
  star2Hp70: boolean
  star3Under90s: boolean
  sanctuaryHpPct: number
  durationSec: number
  goldEarned: number
  shardsEarned: number
  isFirstClear: boolean
  newlyUnlockedUnits: UnitId[]
  autoEquippedUnits: UnitId[]
}

export interface BossHudInfo {
  name: string
  hp: number
  maxHp: number
  hpPercent: number
  statusImmuneRemaining: number
}

export interface EnemyBaseHudInfo {
  name: string
  hp: number
  maxHp: number
  hpPercent: number
  crisisTriggered: boolean
}

export interface RunSummary {
  isVictory: boolean
  waveReached: number
  wavesCleared: number
  enemiesDefeated: number
  shardsEarned: number
  totalDamageDealt: number
  highestRarityUnit: UnitId
  summonCounts: Record<UnitId, number>
  relicIds: string[]
  bossName: string | null
  bossRemainingPct: number | null
  waveProgressPct: number
  nearMissHeadline: string
  nearMissSubtext: string
  isNewBestWave: boolean
  durationSec: number
}

export interface HudSnapshot {
  phase: GamePhase
  isPaused: boolean
  speedMultiplier: 1 | 2
  wave: number // Stage number 1..10
  maxStage: number
  stageFailures: number
  gimmick: StageGimmickDef
  isBossWave: boolean
  nextBossWave: number
  waveProgress: number // Enemy base destruction progress 0..1
  sanctuaryHp: number
  sanctuaryMaxHp: number
  enemyBase: EnemyBaseHudInfo
  mana: number
  maxMana: number
  manaRegen: number
  manaLevel: number
  manaUpgradeCost: number | null
  manaNextHint: string | null
  unitCooldowns: Record<UnitId, number>
  unitMaxCooldowns: Record<UnitId, number>
  unitCosts: Record<UnitId, number>
  unitActiveCounts: Record<UnitId, number>
  activeBoss: BossHudInfo | null
  timeStopRemaining: number
  activeRelics: ActiveRelic[]
  relicChoices: RelicDef[]
  runShards: number
  enemiesDefeated: number
  alliesCount: number
  enemiesCount: number
  bannerEvent: SummonBannerEvent | null
  tacticalHintText: string | null
  stageClearResult: StageClearResult | null
  summary: RunSummary | null
}

export interface CodexEntry {
  discovered: boolean
  summonCount: number
}

export interface ShrineUpgrades {
  startingManaLv: number // +25 starting mana per lv
  sanctuaryHpLv: number // +150 max sanctuary HP per lv
  spiritPowerLv: number // +6% all unit ATK & HP per lv
}

export interface SaveData {
  gold: number
  unlockedStages: number
  stageStars: Record<number, number>
  stageFailures: Record<number, number>
  unlockedUnits: UnitId[]
  unitLevels: Record<UnitId, number>
  equippedDeck: UnitId[]
  starShards: number
  bestWave: number
  bestDamage: number
  totalRuns: number
  totalKills: number
  codex: Record<UnitId, CodexEntry>
  shrine: ShrineUpgrades
  tutorialCompleted?: boolean
  tacticalHintShown?: boolean
}
