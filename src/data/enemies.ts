import type { EnemyDef, EnemyId, StageGimmickDef, StageGimmickId } from '../types/game'

export const MAX_STAGE = 10

export const STAGE_GIMMICKS: Record<StageGimmickId, StageGimmickDef> = {
  mana_surge: {
    id: 'mana_surge',
    name: '마나 폭주',
    badgeColor: '#38bdf8',
    summary: '마나 회복속도 +50% · 적 출격 속도 +40%',
    tip: '팁: 마나 샘 Lv.2 후 푸딩슬라임을 빠르게 연타해 물량으로 밀어붙이세요!',
    manaRegenMult: 1.5,
    spawnRateMult: 1.4,
  },
  iron_fortress: {
    id: 'iron_fortress',
    name: '철벽의 전장',
    badgeColor: '#34d399',
    summary: '모든 적 넉백 저항 +35% · 아군 원거리 피해 +30%',
    tip: '팁: 넉백 저항이 높은 조약돌 방패를 앞에 세우고 푸딩슬라임을 여러 마리 겹쳐 돌파하세요!',
    enemyKnockbackResistAdd: 0.35,
    rangedAtkMult: 1.3,
  },
  assassin_ambush: {
    id: 'assassin_ambush',
    name: '암살자 습격',
    badgeColor: '#f43f5e',
    summary: '빠른 적이 후열(원거리)을 우선 추격 · 적 이속 +12%',
    tip: '팁: 시작하자마자 번개 여우를 뽑지 말고, 방패·슬라임으로 전선을 굳힌 뒤 여우를 소환하세요!',
    enemySpeedMult: 1.12,
    assassinBacklinePriority: true,
  },
  titan_march: {
    id: 'titan_march',
    name: '거신 행진',
    badgeColor: '#f59e0b',
    summary: '적 이속 -30% · 적 체력 +45% · 적 공격력 +30%',
    tip: '팁: 적이 느리니 초반에 마나 샘을 먼저 업그레이드하고 방패+번개 여우 조합을 갖추세요!',
    enemySpeedMult: 0.7,
    enemyHpMult: 1.45,
    enemyAtkMult: 1.3,
  },
  sanctuary_blessing: {
    id: 'sanctuary_blessing',
    name: '성소의 축복',
    badgeColor: '#4ade80',
    summary: '아군 최대 체력 +30% · 적 공격력 +15%',
    tip: '팁: 체력이 30% 오른 조약돌 방패가 보스 공격을 버티는 동안 푸딩슬라임을 꾸준히 보충하세요!',
    allyHpMult: 1.3,
    enemyAtkMult: 1.15,
  },
  thunder_storm: {
    id: 'thunder_storm',
    name: '번개 폭풍',
    badgeColor: '#fde047',
    summary: '소환 쿨타임 -25% · 치명타 +15% · 적 출격 +20%',
    tip: '팁: 쿨타임이 25% 줄어드니 조약돌 방패로 버티며 번개 여우 4마리를 빠르게 모으세요!',
    cooldownMult: 0.75,
    critBonus: 0.15,
    spawnRateMult: 1.2,
  },
  chrono_distortion: {
    id: 'chrono_distortion',
    name: '시공 왜곡',
    badgeColor: '#c084fc',
    summary: '아군 이동속도 +30% · 적 기지 체력 +20% · 마나 회복 +25%',
    tip: '팁: 루나 웨일의 광역 넉백 해일로 적을 밀어내고 빠른 이속으로 성문을 공략하세요!',
    allySpeedMult: 1.3,
    baseHpMult: 1.2,
    manaRegenMult: 1.25,
  },
}

export const ENEMY_MAP: Record<EnemyId, EnemyDef> = {
  ink_slime: {
    id: 'ink_slime',
    name: '먹물 슬라임',
    isBoss: false,
    hp: 90,
    atk: 15,
    attackInterval: 1.15,
    range: 34,
    speed: 56,
    knockbackResist: 0.08,
    knockbackPower: 14,
    radius: 21,
    manaReward: 18,
    shardReward: 2,
    primaryColor: '#3f3b58',
    accentColor: '#fb7185',
  },
  spiky_hog: {
    id: 'spiky_hog',
    name: '가시 그림자 고슴도치',
    isBoss: false,
    hp: 145,
    atk: 24,
    attackInterval: 0.9,
    range: 38,
    speed: 88,
    knockbackResist: 0.22,
    knockbackPower: 20,
    radius: 24,
    manaReward: 26,
    shardReward: 3,
    primaryColor: '#4c2c44',
    accentColor: '#f59e0b',
  },
  dark_turtle: {
    id: 'dark_turtle',
    name: '어둠 철갑 거북',
    isBoss: false,
    hp: 400,
    atk: 32,
    attackInterval: 1.45,
    range: 42,
    speed: 38,
    knockbackResist: 0.72,
    knockbackPower: 28,
    radius: 32,
    manaReward: 40,
    shardReward: 5,
    primaryColor: '#2c3c4f',
    accentColor: '#34d399',
  },
  nightmare_bat: {
    id: 'nightmare_bat',
    name: '악몽 날개 박쥐',
    isBoss: false,
    hp: 185,
    atk: 28,
    attackInterval: 1.32,
    range: 175,
    speed: 66,
    knockbackResist: 0.15,
    knockbackPower: 12,
    radius: 25,
    manaReward: 32,
    shardReward: 4,
    primaryColor: '#432e54',
    accentColor: '#c084fc',
  },
  boss_cloud_king: {
    id: 'boss_cloud_king',
    name: '먹구름 슬라임 대왕',
    title: 'STAGE BOSS',
    isBoss: true,
    hp: 2600,
    atk: 88,
    attackInterval: 1.5,
    range: 64,
    speed: 34,
    knockbackResist: 0.65,
    knockbackPower: 46,
    radius: 54,
    manaReward: 220,
    shardReward: 35,
    primaryColor: '#373052',
    accentColor: '#fb7185',
  },
  boss_iron_shell: {
    id: 'boss_iron_shell',
    name: '가시 철갑 거북왕',
    title: 'STAGE BOSS',
    isBoss: true,
    hp: 5800,
    atk: 130,
    attackInterval: 1.52,
    range: 72,
    speed: 31,
    knockbackResist: 0.76,
    knockbackPower: 54,
    radius: 60,
    manaReward: 300,
    shardReward: 55,
    primaryColor: '#23354a',
    accentColor: '#f59e0b',
  },
  boss_clockwork_golem: {
    id: 'boss_clockwork_golem',
    name: '태엽 심연 골렘',
    title: 'STAGE BOSS',
    isBoss: true,
    hp: 10500,
    atk: 185,
    attackInterval: 1.55,
    range: 86,
    speed: 29,
    knockbackResist: 0.8,
    knockbackPower: 62,
    radius: 64,
    manaReward: 400,
    shardReward: 80,
    primaryColor: '#3c293e',
    accentColor: '#f43f5e',
  },
  boss_star_eater: {
    id: 'boss_star_eater',
    name: '별식자 그림자 용',
    title: 'STAGE BOSS',
    isBoss: true,
    hp: 16500,
    atk: 245,
    attackInterval: 1.45,
    range: 140,
    speed: 34,
    knockbackResist: 0.82,
    knockbackPower: 68,
    radius: 68,
    manaReward: 500,
    shardReward: 110,
    primaryColor: '#261e3e',
    accentColor: '#fb923c',
  },
  boss_void_emperor: {
    id: 'boss_void_emperor',
    name: '공허의 시계탑 군주',
    title: 'FINAL BOSS',
    isBoss: true,
    hp: 25000,
    atk: 310,
    attackInterval: 1.38,
    range: 165,
    speed: 33,
    knockbackResist: 0.85,
    knockbackPower: 74,
    radius: 72,
    manaReward: 650,
    shardReward: 160,
    primaryColor: '#1f1635',
    accentColor: '#e879f9',
  },
}

export interface StagePlan {
  stage: number
  gimmick: StageGimmickDef
  baseName: string
  baseMaxHp: number
  bossId: EnemyId
  bossName: string
  bossHpScale: number
  bossAtkScale: number
  spawnIntervalSec: number
  enemyPool: EnemyId[]
  enemyHpScale: number
  enemyAtkScale: number
}

const STAGE_GIMMICK_ROTATION: StageGimmickId[] = [
  'mana_surge',       // Stage 1: Fast mana & fast spawns intro
  'iron_fortress',    // Stage 2: High knockback resist + ranged boost
  'sanctuary_blessing', // Stage 3: +30% ally HP (2-unit frontline friendly before Fox unlocks)
  'assassin_ambush',  // Stage 4: Fast backline-diving assassins (after Fox unlocks)
  'titan_march',      // Stage 5: Slow 2x HP/ATK giants
  'thunder_storm',    // Stage 6: -25% CD + +15% crit + faster spawns
  'chrono_distortion',// Stage 7: +30% ally speed + 20% base HP
  'assassin_ambush',  // Stage 8
  'titan_march',      // Stage 9
  'chrono_distortion',// Stage 10 Finale
]

const STAGE_BOSS_CYCLE: EnemyId[] = [
  'boss_cloud_king',
  'boss_cloud_king',
  'boss_iron_shell',
  'boss_iron_shell',
  'boss_clockwork_golem',
  'boss_clockwork_golem',
  'boss_star_eater',
  'boss_star_eater',
  'boss_void_emperor',
  'boss_void_emperor',
]

const STAGE_TIPS_BY_STAGE: Record<number, string> = {
  1: '팁: 마나 샘 Lv.2 후 푸딩슬라임을 빠르게 연타해 물량으로 밀어붙이세요!',
  2: '팁: 넉백 저항이 높은 조약돌 방패를 앞에 세우고 푸딩슬라임을 여러 마리 겹쳐 돌파하세요!',
  3: '팁: 체력이 30% 오른 조약돌 방패가 보스 공격을 버티는 동안 푸딩슬라임을 꾸준히 보충하세요!',
  4: '팁: 시작하자마자 번개 여우를 뽑지 말고, 방패·슬라임으로 전선을 굳힌 뒤 여우를 소환하세요!',
  5: '팁: 적이 느리니 초반에 마나 샘을 먼저 업그레이드하고 방패+번개 여우 조합을 갖추세요!',
  6: '팁: 쿨타임이 25% 줄어드니 조약돌 방패로 버티며 번개 여우 4마리를 빠르게 모으세요!',
  7: '팁: 새로 합류한 루나 웨일의 광역 넉백 해일로 적을 밀어내고 빠른 이속으로 성문을 공략하세요!',
  8: '팁: 암살자가 후열을 노리니 전위 탱커와 루나 웨일의 넉백 충격파로 번개 여우를 보호하세요!',
  9: '팁: 적이 느린 틈에 마나 샘을 최대로 올리고 루나 웨일·크로노아까지 총동원해 진격하세요!',
  10: '팁: 루나 웨일의 해일 넉백과 크로노아의 시간 정지를 번갈아 걸어 최종 보스를 묶고 성문을 부수세요!',
}

export function generateStagePlan(stage: number): StagePlan {
  const idx = Math.max(0, Math.min(MAX_STAGE - 1, stage - 1))
  const baseGimmick = STAGE_GIMMICKS[STAGE_GIMMICK_ROTATION[idx]]
  const gimmick: StageGimmickDef = {
    ...baseGimmick,
    tip: STAGE_TIPS_BY_STAGE[stage] ?? baseGimmick.tip,
  }
  const bossId = STAGE_BOSS_CYCLE[idx]
  const baseBoss = ENEMY_MAP[bossId]

  const baseHpRaw = Math.round(1350 * Math.pow(1.26, stage - 1) * (gimmick.baseHpMult ?? 1))
  const finaleTempoMult = stage >= 9 ? 1.02 : 1
  const spawnRateMult = (gimmick.spawnRateMult ?? 1) * finaleTempoMult
  const baseInterval = Math.max(2.05, 3.6 - stage * 0.14)
  const spawnIntervalSec = Number((baseInterval / spawnRateMult).toFixed(2))

  let enemyPool: EnemyId[] = ['ink_slime', 'spiky_hog', 'dark_turtle']
  if (stage === 1) {
    enemyPool = ['ink_slime', 'ink_slime', 'spiky_hog']
  } else if (stage <= 3) {
    enemyPool = ['ink_slime', 'spiky_hog', 'ink_slime', 'dark_turtle']
  } else if (gimmick.id === 'assassin_ambush') {
    enemyPool = ['ink_slime', 'spiky_hog', 'nightmare_bat', 'ink_slime']
  } else if (gimmick.id === 'titan_march') {
    enemyPool = ['ink_slime', 'dark_turtle', 'spiky_hog', 'dark_turtle']
  } else {
    enemyPool = ['ink_slime', 'spiky_hog', 'dark_turtle', 'nightmare_bat']
  }

  // Smooth region-tiered scaling aligned with unit unlock & level-up progression (+7.5%/lv)
  const regionHpBoost =
    stage === 1 ? 1.08 : stage === 2 ? 1.24 : stage === 3 ? 1.38 : stage === 4 ? 1.74 : stage === 5 ? 1.76 : stage <= 8 ? 1.34 : 1.38
  const regionAtkBoost =
    stage === 1 ? 1.06 : stage === 2 ? 1.22 : stage === 3 ? 1.36 : stage === 4 ? 1.66 : stage === 5 ? 1.68 : stage <= 8 ? 1.3 : 1.34
  const regionBossHpBoost =
    stage === 1 ? 1.08 : stage === 2 ? 1.18 : stage === 3 ? 1.16 : stage === 4 ? 1.12 : stage === 5 ? 0.66 : stage === 6 ? 0.25 : stage <= 8 ? 0.28 : stage === 9 ? 0.3 : 0.27

  const enemyHpScale =
    (stage === 1 ? 0.94 : Math.pow(1.06, stage - 1)) * (gimmick.enemyHpMult ?? 1) * regionHpBoost
  const enemyAtkScale =
    (stage === 1 ? 0.95 : Math.pow(1.045, stage - 1)) * (gimmick.enemyAtkMult ?? 1) * regionAtkBoost

  const bossHpScale =
    (stage <= 2 ? 0.82 + (stage - 1) * 0.24 : Math.pow(1.06, Math.floor((stage - 1) / 2))) *
    regionBossHpBoost
  const bossAtkScale =
    (stage <= 2 ? 0.88 + (stage - 1) * 0.15 : Math.pow(1.03, Math.floor((stage - 1) / 2))) *
    (stage >= 6 ? 0.44 : stage === 5 ? 0.65 : 1) *
    regionAtkBoost

  return {
    stage,
    gimmick,
    baseName: `어둠의 문 Lv.${stage}`,
    baseMaxHp: baseHpRaw,
    bossId,
    bossName: stage === 10 ? `${baseBoss.name} [최종]` : baseBoss.name,
    bossHpScale,
    bossAtkScale,
    spawnIntervalSec,
    enemyPool,
    enemyHpScale,
    enemyAtkScale,
  }
}

export interface WorldRegionDef {
  id: 'meadow' | 'sunset' | 'twilight' | 'aurora'
  name: string
  stages: number[]
  bgImage: string
  accentColor: string
  badgeClass: string
}

export const WORLD_REGIONS: WorldRegionDef[] = [
  {
    id: 'meadow',
    name: '아침 정령 초원',
    stages: [1, 2],
    bgImage: '/assets/backgrounds/bg_meadow_day.png',
    accentColor: '#4ade80',
    badgeClass: 'border-emerald-300/60 bg-emerald-500/20 text-emerald-100',
  },
  {
    id: 'sunset',
    name: '노을 협곡 요새',
    stages: [3, 4, 5],
    bgImage: '/assets/backgrounds/bg_sunset_fortress.png',
    accentColor: '#fb923c',
    badgeClass: 'border-orange-300/60 bg-orange-500/20 text-orange-100',
  },
  {
    id: 'twilight',
    name: '황혼 별빛 그림자 숲',
    stages: [6, 7, 8],
    bgImage: '/assets/backgrounds/bg_twilight_shadow.png',
    accentColor: '#c084fc',
    badgeClass: 'border-purple-300/60 bg-purple-500/20 text-purple-100',
  },
  {
    id: 'aurora',
    name: '오로라와 심연의 별빛 평원',
    stages: [9, 10],
    bgImage: '/assets/backgrounds/bg_aurora_void.png',
    accentColor: '#38bdf8',
    badgeClass: 'border-cyan-300/60 bg-cyan-500/20 text-cyan-100',
  },
]

export const STAGE_UNLOCK_UNIT_MAP: Partial<Record<number, import('../types/game').UnitId>> = {
  1: 'pebble_shield',
  3: 'lightning_fox',
  6: 'galaxy_whale',
  8: 'time_goddess',
}

export function getStageRegion(stage: number): WorldRegionDef {
  return WORLD_REGIONS.find((r) => r.stages.includes(stage)) ?? WORLD_REGIONS[0]
}

export function getStageGoldReward(stage: number, isFirstClear: boolean): number {
  return isFirstClear ? 190 + stage * 80 : 70 + stage * 28
}

