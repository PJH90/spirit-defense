import type { EnemyDef, EnemyId, StageGimmickDef, StageGimmickId } from '../types/game'

export const MAX_STAGE = 20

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
  enemy_crystal_golem: {
    id: 'enemy_crystal_golem',
    name: '수정 골렘',
    isBoss: false,
    hp: 620,
    atk: 42,
    attackInterval: 1.55,
    range: 46,
    speed: 34,
    knockbackResist: 0.78,
    knockbackPower: 30,
    radius: 34,
    manaReward: 52,
    shardReward: 7,
    primaryColor: '#3b3355',
    accentColor: '#a855f7',
  },
  enemy_fire_imp: {
    id: 'enemy_fire_imp',
    name: '화염 임프',
    isBoss: false,
    hp: 240,
    atk: 36,
    attackInterval: 0.85,
    range: 40,
    speed: 102,
    knockbackResist: 0.18,
    knockbackPower: 22,
    radius: 23,
    manaReward: 38,
    shardReward: 5,
    primaryColor: '#7f1d1d',
    accentColor: '#f97316',
  },
  enemy_sky_warden: {
    id: 'enemy_sky_warden',
    name: '천공 파수꾼',
    isBoss: false,
    hp: 340,
    atk: 46,
    attackInterval: 1.28,
    range: 195,
    speed: 62,
    knockbackResist: 0.25,
    knockbackPower: 18,
    radius: 28,
    manaReward: 48,
    shardReward: 6,
    primaryColor: '#fef3c7',
    accentColor: '#facc15',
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
    title: 'ACT 1 BOSS',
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
  boss_crystal_lord: {
    id: 'boss_crystal_lord',
    name: '수정 군주',
    title: 'CRYSTAL BOSS',
    isBoss: true,
    hp: 16000,
    atk: 255,
    attackInterval: 1.52,
    range: 118,
    speed: 28,
    knockbackResist: 0.84,
    knockbackPower: 58,
    radius: 68,
    manaReward: 520,
    shardReward: 130,
    primaryColor: '#312554',
    accentColor: '#a855f7',
  },
  boss_hydra: {
    id: 'boss_hydra',
    name: '용암 히드라',
    title: 'VOLCANO BOSS',
    isBoss: true,
    hp: 22000,
    atk: 310,
    attackInterval: 1.48,
    range: 165,
    speed: 32,
    knockbackResist: 0.84,
    knockbackPower: 64,
    radius: 74,
    manaReward: 620,
    shardReward: 170,
    primaryColor: '#451a1a',
    accentColor: '#f97316',
  },
  boss_colossus: {
    id: 'boss_colossus',
    name: '천공의 수호석상',
    title: 'SKY TEMPLE BOSS',
    isBoss: true,
    hp: 29000,
    atk: 360,
    attackInterval: 1.55,
    range: 195,
    speed: 27,
    knockbackResist: 0.88,
    knockbackPower: 72,
    radius: 76,
    manaReward: 720,
    shardReward: 210,
    primaryColor: '#fef3c7',
    accentColor: '#38bdf8',
  },
  boss_omega: {
    id: 'boss_omega',
    name: '차원 파괴자 오메가',
    title: 'ACT 2 FINAL BOSS',
    isBoss: true,
    hp: 38000,
    atk: 420,
    attackInterval: 1.4,
    range: 205,
    speed: 34,
    knockbackResist: 0.9,
    knockbackPower: 78,
    radius: 80,
    manaReward: 950,
    shardReward: 320,
    primaryColor: '#1e1136',
    accentColor: '#c084fc',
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
  'mana_surge',         // Stage 1: Fast mana & fast spawns intro
  'iron_fortress',      // Stage 2: High knockback resist + ranged boost
  'sanctuary_blessing', // Stage 3: +30% ally HP (2-unit frontline friendly before Fox unlocks)
  'assassin_ambush',    // Stage 4: Fast backline-diving assassins (after Fox unlocks)
  'titan_march',        // Stage 5: Slow giants
  'thunder_storm',      // Stage 6: -25% CD + +15% crit + faster spawns
  'chrono_distortion',  // Stage 7: +30% ally speed + 20% base HP
  'assassin_ambush',    // Stage 8
  'titan_march',        // Stage 9
  'chrono_distortion',  // Stage 10: Act 1 Finale
  'iron_fortress',      // Stage 11: Crystal Cave intro
  'mana_surge',         // Stage 12: Crystal Cave rush
  'titan_march',        // Stage 13: Crystal Lord boss
  'assassin_ambush',    // Stage 14: Volcano Gorge fire imp dive
  'thunder_storm',      // Stage 15: Volcano Gorge storm
  'sanctuary_blessing', // Stage 16: Lava Hydra boss
  'chrono_distortion',  // Stage 17: Sky Temple aerial skirmish
  'thunder_storm',      // Stage 18: Sky Temple barrage
  'iron_fortress',      // Stage 19: Sky Guardian Colossus boss
  'chrono_distortion',  // Stage 20: Astral Rift — Omega Finale
]

const STAGE_BOSS_CYCLE: EnemyId[] = [
  'boss_cloud_king',      // 1
  'boss_cloud_king',      // 2
  'boss_iron_shell',      // 3
  'boss_iron_shell',      // 4
  'boss_clockwork_golem', // 5
  'boss_clockwork_golem', // 6
  'boss_star_eater',      // 7
  'boss_star_eater',      // 8
  'boss_void_emperor',    // 9
  'boss_void_emperor',    // 10
  'boss_crystal_lord',    // 11
  'boss_crystal_lord',    // 12
  'boss_crystal_lord',    // 13 (지하 수정 동굴 보스)
  'boss_hydra',           // 14
  'boss_hydra',           // 15
  'boss_hydra',           // 16 (화산 협곡 보스)
  'boss_colossus',        // 17
  'boss_colossus',        // 18
  'boss_colossus',        // 19 (천공 유적 신전 보스)
  'boss_omega',           // 20 (우주 성좌 최종 보스)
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
  11: '팁: 수정 골렘은 물리 방어력이 높습니다! 불꽃 화상(이그니스 드래곤)이나 원거리 집중 화력으로 녹이세요!',
  12: '팁: 마나가 빠르게 차오르니 대지 거북장로의 보호막으로 수정 골렘의 반격을 버티며 밀어붙이세요!',
  13: '팁: 수정 군주의 전방 수정 가시는 광역 피해입니다! 대지 거북장로의 에메랄드 보호막이 핵심이에요!',
  14: '팁: 화염 임프는 매우 빠르게 돌진합니다! 불꽃 고슴도치의 반사 가시로 임프를 카운터 치세요!',
  15: '팁: 쿨타임이 짧아지니 새싹 도토리·불꽃 고슴도치로 전열을 유지하며 광역 딜러를 쌓아보세요!',
  16: '팁: 용암 히드라의 3갈래 화염구와 바닥 용암 장판에 대비해 대지 거북장로와 루나 웨일로 라인을 밀어내세요!',
  17: '팁: 공중 유닛 천공 파수꾼이 등장합니다! SR 바람 매의 대공 우선 요격으로 빛창 공격을 차단하세요!',
  18: '팁: 바람 매 + 번개 여우 조합으로 천공 파수꾼과 수정 골렘을 동시에 관통 처치하세요!',
  19: '팁: 천공의 수호석상은 광선과 전체 밀쳐내기를 씁니다! 넉백 저항이 높은 탱커와 크로노아 시간 정지를 활용하세요!',
  20: '팁: 차원 파괴자 오메가는 체력 50% 이하에서 분노합니다! 대지 거북장로 보호막 + 크로노아 + 이그니스 드래곤을 총동원하세요!',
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

  const baseHpRaw =
    stage <= 10
      ? Math.round(1350 * Math.pow(1.26, stage - 1) * (gimmick.baseHpMult ?? 1))
      : Math.round(13500 * Math.pow(1.135, stage - 10) * (gimmick.baseHpMult ?? 1))

  const finaleTempoMult = stage >= 19 ? 1.08 : stage >= 9 ? 1.02 : 1
  const spawnRateMult = (gimmick.spawnRateMult ?? 1) * finaleTempoMult
  const baseInterval = stage <= 10 ? Math.max(2.05, 3.6 - stage * 0.14) : Math.max(1.75, 2.25 - (stage - 10) * 0.045)
  const spawnIntervalSec = Number((baseInterval / spawnRateMult).toFixed(2))

  let enemyPool: EnemyId[] = ['ink_slime', 'spiky_hog', 'dark_turtle']
  if (stage === 1) {
    enemyPool = ['ink_slime', 'ink_slime', 'spiky_hog']
  } else if (stage <= 3) {
    enemyPool = ['ink_slime', 'spiky_hog', 'ink_slime', 'dark_turtle']
  } else if (stage <= 10) {
    if (gimmick.id === 'assassin_ambush') {
      enemyPool = ['ink_slime', 'spiky_hog', 'nightmare_bat', 'ink_slime']
    } else if (gimmick.id === 'titan_march') {
      enemyPool = ['ink_slime', 'dark_turtle', 'spiky_hog', 'dark_turtle']
    } else {
      enemyPool = ['ink_slime', 'spiky_hog', 'dark_turtle', 'nightmare_bat']
    }
  } else if (stage <= 13) {
    // 지하 수정 동굴 (Stage 11~13)
    enemyPool = ['enemy_crystal_golem', 'spiky_hog', 'nightmare_bat', 'enemy_crystal_golem']
  } else if (stage <= 16) {
    // 화산 협곡 (Stage 14~16)
    enemyPool = ['enemy_fire_imp', 'enemy_crystal_golem', 'enemy_fire_imp', 'nightmare_bat']
  } else if (stage <= 19) {
    // 천공 유적 신전 (Stage 17~19)
    enemyPool = ['enemy_sky_warden', 'enemy_crystal_golem', 'enemy_fire_imp', 'enemy_sky_warden']
  } else {
    // 우주 성좌 결전장 (Stage 20)
    enemyPool = ['enemy_crystal_golem', 'enemy_fire_imp', 'enemy_sky_warden', 'nightmare_bat']
  }

  let enemyHpScale: number
  let enemyAtkScale: number
  let bossHpScale: number
  let bossAtkScale: number

  if (stage <= 10) {
    // Act 1: Smooth region-tiered scaling aligned with Lv.1~10 progression
    const regionHpBoost =
      stage === 1 ? 1.08 : stage === 2 ? 1.24 : stage === 3 ? 1.38 : stage === 4 ? 1.74 : stage === 5 ? 1.76 : stage <= 8 ? 1.34 : 1.38
    const regionAtkBoost =
      stage === 1 ? 1.06 : stage === 2 ? 1.22 : stage === 3 ? 1.36 : stage === 4 ? 1.66 : stage === 5 ? 1.68 : stage <= 8 ? 1.3 : 1.34
    const regionBossHpBoost =
      stage === 1 ? 1.08 : stage === 2 ? 1.18 : stage === 3 ? 1.16 : stage === 4 ? 1.12 : stage === 5 ? 0.66 : stage === 6 ? 0.25 : stage <= 8 ? 0.28 : stage === 9 ? 0.3 : 0.27

    enemyHpScale =
      (stage === 1 ? 0.94 : Math.pow(1.06, stage - 1)) * (gimmick.enemyHpMult ?? 1) * regionHpBoost
    enemyAtkScale =
      (stage === 1 ? 0.95 : Math.pow(1.045, stage - 1)) * (gimmick.enemyAtkMult ?? 1) * regionAtkBoost

    bossHpScale =
      (stage <= 2 ? 0.82 + (stage - 1) * 0.24 : Math.pow(1.06, Math.floor((stage - 1) / 2))) *
      regionBossHpBoost
    bossAtkScale =
      (stage <= 2 ? 0.88 + (stage - 1) * 0.15 : Math.pow(1.03, Math.floor((stage - 1) / 2))) *
      (stage >= 6 ? 0.44 : stage === 5 ? 0.65 : 1) *
      regionAtkBoost
  } else {
    // Act 2 (Stage 11~20): Balanced for 10-guardian roster + Lv.10~20 + ★1~5 Transcendence + Active Ultimates
    const act2Step = stage - 11 // 0..9
    enemyHpScale = Number((2.05 * Math.pow(1.09, act2Step) * (gimmick.enemyHpMult ?? 1)).toFixed(3))
    enemyAtkScale = Number((1.7 * Math.pow(1.06, act2Step) * (gimmick.enemyAtkMult ?? 1)).toFixed(3))

    const act2BossHpTable: Record<number, number> = {
      11: 0.78,
      12: 0.88,
      13: 1.04,
      14: 0.92,
      15: 1.02,
      16: 1.16,
      17: 1.06,
      18: 1.16,
      19: 1.28,
      20: 1.38,
    }
    const act2BossAtkTable: Record<number, number> = {
      11: 0.82,
      12: 0.88,
      13: 0.96,
      14: 0.92,
      15: 0.98,
      16: 1.06,
      17: 1.02,
      18: 1.1,
      19: 1.18,
      20: 1.28,
    }
    bossHpScale = act2BossHpTable[stage] ?? 1.05
    bossAtkScale = act2BossAtkTable[stage] ?? 1.0
  }

  const baseName =
    stage <= 5
      ? `어둠의 문 Lv.${stage}`
      : stage <= 8
        ? `수정 동굴문 Lv.${stage}`
        : stage <= 10
          ? `용암 요새문 Lv.${stage}`
          : stage <= 13
            ? `그림자 숲문 Lv.${stage}`
            : stage <= 16
              ? `천공 성소문 Lv.${stage}`
              : stage <= 19
                ? `오로라 심연문 Lv.${stage}`
                : `차원 균열의 핵 Lv.${stage}`

  const bossName =
    stage === 10
      ? `${baseBoss.name} [1부 최종]`
      : stage === 20
        ? `${baseBoss.name} [최종]`
        : stage === 13 || stage === 16 || stage === 19
          ? `${baseBoss.name} [지역 보스]`
          : baseBoss.name

  return {
    stage,
    gimmick,
    baseName,
    baseMaxHp: baseHpRaw,
    bossId,
    bossName,
    bossHpScale,
    bossAtkScale,
    spawnIntervalSec,
    enemyPool,
    enemyHpScale,
    enemyAtkScale,
  }
}

export interface WorldRegionDef {
  id:
    | 'meadow'
    | 'sunset'
    | 'twilight'
    | 'aurora'
    | 'crystal_cave'
    | 'volcano_gorge'
    | 'sky_temple'
    | 'astral_rift'
  act: 1 | 2
  name: string
  stages: number[]
  bgImage: string
  accentColor: string
  badgeClass: string
}

export const WORLD_REGIONS: WorldRegionDef[] = [
  {
    id: 'meadow',
    act: 1,
    name: '아침 정령 초원',
    stages: [1, 2],
    bgImage: '/assets/backgrounds/bg_meadow_day.png',
    accentColor: '#4ade80',
    badgeClass: 'border-emerald-300/60 bg-emerald-500/20 text-emerald-100',
  },
  {
    id: 'sunset',
    act: 1,
    name: '노을 협곡 요새',
    stages: [3, 4, 5],
    bgImage: '/assets/backgrounds/bg_sunset_fortress.png',
    accentColor: '#fb923c',
    badgeClass: 'border-orange-300/60 bg-orange-500/20 text-orange-100',
  },
  {
    id: 'crystal_cave',
    act: 1,
    name: '신비의 지하 수정 동굴',
    stages: [6, 7, 8],
    bgImage: '/assets/bg_crystal_cave.png',
    accentColor: '#a855f7',
    badgeClass: 'border-fuchsia-300/60 bg-fuchsia-500/20 text-fuchsia-100',
  },
  {
    id: 'volcano_gorge',
    act: 1,
    name: '붉은 용암 화산 협곡',
    stages: [9, 10],
    bgImage: '/assets/bg_volcano_gorge.png',
    accentColor: '#f97316',
    badgeClass: 'border-rose-300/60 bg-rose-500/20 text-rose-100',
  },
  {
    id: 'twilight',
    act: 2,
    name: '황혼 별빛 그림자 숲',
    stages: [11, 12, 13],
    bgImage: '/assets/backgrounds/bg_twilight_shadow.png',
    accentColor: '#c084fc',
    badgeClass: 'border-purple-300/60 bg-purple-500/20 text-purple-100',
  },
  {
    id: 'sky_temple',
    act: 2,
    name: '황금 구름 천공 유적 신전',
    stages: [14, 15, 16],
    bgImage: '/assets/bg_sky_temple.png',
    accentColor: '#facc15',
    badgeClass: 'border-amber-300/60 bg-amber-500/20 text-amber-100',
  },
  {
    id: 'aurora',
    act: 2,
    name: '오로라와 심연의 별빛 평원',
    stages: [17, 18, 19],
    bgImage: '/assets/backgrounds/bg_aurora_void.png',
    accentColor: '#38bdf8',
    badgeClass: 'border-cyan-300/60 bg-cyan-500/20 text-cyan-100',
  },
  {
    id: 'astral_rift',
    act: 2,
    name: '우주 성좌 차원 결전장',
    stages: [20],
    bgImage: '/assets/bg_astral_rift.png',
    accentColor: '#c084fc',
    badgeClass: 'border-violet-300/60 bg-violet-500/25 text-violet-100',
  },
]

export const STAGE_UNLOCK_UNIT_MAP: Partial<Record<number, import('../types/game').UnitId>> = {
  1: 'pebble_shield',
  2: 'unit_acorn',
  3: 'lightning_fox',
  4: 'unit_ember',
  5: 'unit_hawk',
  6: 'unit_firefly',
  7: 'unit_mushroom',
  8: 'unit_coral',
}

export function getStageRegion(stage: number): WorldRegionDef {
  return WORLD_REGIONS.find((r) => r.stages.includes(stage)) ?? WORLD_REGIONS[0]
}

export function getStageGoldReward(stage: number, isFirstClear: boolean): number {
  if (stage === 20) {
    return isFirstClear ? 5000 : 1200
  }
  if (stage > 10) {
    return isFirstClear ? 450 + stage * 115 : 150 + stage * 38
  }
  return isFirstClear ? 190 + stage * 80 : 70 + stage * 28
}

/** Stage 1~20 별빛 조각(Star Shards) 클리어 보상: 최초 100~300개(Stage 20 특별 500개), 반복 30~80개 */
export function getStageShardReward(stage: number, isFirstClear: boolean): number {
  const s = Math.max(1, Math.min(MAX_STAGE, stage))
  if (isFirstClear) {
    if (s === MAX_STAGE) return 500
    return Math.round(100 + ((s - 1) / (MAX_STAGE - 1)) * 200)
  }
  return Math.round(30 + ((s - 1) / (MAX_STAGE - 1)) * 50)
}

