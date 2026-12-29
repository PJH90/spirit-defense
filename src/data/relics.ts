import type { ActiveRelic, RelicDef, RelicModifiers } from '../types/game'

export const RELICS: RelicDef[] = [
  {
    id: 'dew_chalice',
    name: '이슬 성배',
    rarity: 'common',
    category: 'mana',
    icon: 'Droplets',
    accent: '#38bdf8',
    shortEffect: '마나 회복 속도 +24%',
    description: '성소의 샘물에 맑은 정령 이슬이 스며들어 마나가 훨씬 빠르게 차오릅니다.',
    maxStacks: 5,
    modifiers: { manaRegenPct: 0.24 },
  },
  {
    id: 'starlight_prism',
    name: '별빛 프리즘',
    rarity: 'rare',
    category: 'mana',
    icon: 'Sparkles',
    accent: '#60a5fa',
    shortEffect: '최대 마나 +350 · 웨이브 시작 마나 +220',
    description: '고등급 수호신을 더 일찍 부를 수 있도록 마나 저장량을 넓혀줍니다.',
    maxStacks: 4,
    modifiers: { maxManaBonus: 350, waveStartManaBonus: 220 },
  },
  {
    id: 'golden_abacus',
    name: '황금 정령 주판',
    rarity: 'epic',
    category: 'mana',
    icon: 'Coins',
    accent: '#fbbf24',
    shortEffect: '모든 유닛 소환 비용 -12%',
    description: '고대 상인 정령의 축복으로 모든 정령과 수호신의 소환 마나가 줄어듭니다.',
    maxStacks: 3,
    modifiers: { costDiscountPct: 0.12 },
  },
  {
    id: 'wind_chime',
    name: '바람의 소환 풍경',
    rarity: 'rare',
    category: 'mana',
    icon: 'Wind',
    accent: '#2dd4bf',
    shortEffect: '모든 유닛 소환 쿨타임 -18%',
    description: '청아한 풍경 소리가 정령들을 빠르게 불러내어 전선 배치가 매끄러워집니다.',
    maxStacks: 3,
    modifiers: { cooldownReducePct: 0.18 },
  },
  {
    id: 'sun_crest',
    name: '태양의 용기 문장',
    rarity: 'common',
    category: 'offense',
    icon: 'Sun',
    accent: '#fb923c',
    shortEffect: '모든 아군 공격력 +22%',
    description: '따뜻한 태양빛이 정령들의 공격에 뜨거운 기운을 실어줍니다.',
    maxStacks: 5,
    modifiers: { allAtkPct: 0.22 },
  },
  {
    id: 'star_lens',
    name: '유성 치명타 렌즈',
    rarity: 'rare',
    category: 'offense',
    icon: 'Crosshair',
    accent: '#f43f5e',
    shortEffect: '치명타 확률 +20% · 치명타 피해 +35%',
    description: '정령의 일격이 황금 별빛 치명타로 폭발하며 막대한 피해를 입힙니다.',
    maxStacks: 4,
    modifiers: { critChance: 0.2, critMultiplierBonus: 0.35 },
  },
  {
    id: 'guardian_crown',
    name: '수호신의 황금 왕관',
    rarity: 'epic',
    category: 'offense',
    icon: 'Crown',
    accent: '#facc15',
    shortEffect: '울트라레어 · 전설 공격력 +38%',
    description: '루나 웨일과 크로노아의 위력을 압도적으로 끌어올립니다.',
    maxStacks: 4,
    modifiers: { highTierAtkPct: 0.38 },
  },
  {
    id: 'moss_heart',
    name: '고대 이끼 심장',
    rarity: 'common',
    category: 'defense',
    icon: 'Shield',
    accent: '#34d399',
    shortEffect: '일반 · 레어 정령 체력 +45%',
    description: '푸딩슬라임과 조약돌 방패가 전선을 강철처럼 버텨냅니다.',
    maxStacks: 4,
    modifiers: { lowTierHpPct: 0.45 },
  },
  {
    id: 'world_tree_sap',
    name: '세계수 수액 병',
    rarity: 'common',
    category: 'defense',
    icon: 'Heart',
    accent: '#4ade80',
    shortEffect: '성소 체력 즉시 450 회복 · 최대 체력 +300',
    description: '성소의 상처를 즉시 치유하고, 더 큰 충격을 견딜 수 있게 강화합니다.',
    maxStacks: 5,
    modifiers: { sanctuaryHealImmediate: 450, sanctuaryMaxHpBonus: 300 },
  },
  {
    id: 'blessing_lantern',
    name: '성소 치유의 등불',
    rarity: 'rare',
    category: 'defense',
    icon: 'Flame',
    accent: '#fcd34d',
    shortEffect: '성소 초당 체력 재생 +18 · 아군 체력 +18%',
    description: '성소에 꺼지지 않는 등불을 밝혀 전투 중에도 꾸준히 체력을 회복합니다.',
    maxStacks: 4,
    modifiers: { sanctuaryRegenPerSec: 18, allHpPct: 0.18 },
  },
  {
    id: 'thorn_moss_ring',
    name: '가시 이끼 반지',
    rarity: 'rare',
    category: 'defense',
    icon: 'Hexagon',
    accent: '#10b981',
    shortEffect: '조약돌 방패 피격 시 공격력 65% 반사',
    description: '조약돌 방패를 때린 적에게 날카로운 이끼 가시로 반격 피해를 되돌려줍니다.',
    maxStacks: 3,
    modifiers: { pebbleThornsPct: 0.65 },
  },
  {
    id: 'thunder_bell',
    name: '뇌운 여우 방울',
    rarity: 'rare',
    category: 'special',
    icon: 'Zap',
    accent: '#eab308',
    shortEffect: '번개 여우 연쇄 타격 +2명 · 공격력 +15%',
    description: '번개 여우의 연쇄 번개가 더 많은 적에게 뻗어나갑니다.',
    maxStacks: 3,
    modifiers: { chainExtraTargets: 2, allAtkPct: 0.15 },
  },
  {
    id: 'nebula_conch',
    name: '은하수 소라 나팔',
    rarity: 'epic',
    category: 'special',
    icon: 'Waves',
    accent: '#38bdf8',
    shortEffect: '루나 웨일 해일 피해 & 넉백 +45%',
    description: '루나 웨일이 일으키는 별빛 해일이 전장 끝까지 적을 쓸어버립니다.',
    maxStacks: 3,
    modifiers: { whaleShockwavePct: 0.45 },
  },
  {
    id: 'chrono_hourglass',
    name: '영원의 시계태엽 모래시계',
    rarity: 'epic',
    category: 'special',
    icon: 'Hourglass',
    accent: '#e879f9',
    shortEffect: '크로노아 시간 정지 +0.6초 · 쿨타임 -10%',
    description: '크로노아가 일으키는 보라색 시간 정지가 더욱 길어집니다.',
    maxStacks: 3,
    modifiers: { timeStopBonusSec: 0.6, cooldownReducePct: 0.1 },
  },
  {
    id: 'jelly_mirror',
    name: '말랑 쌍둥이 거울',
    rarity: 'rare',
    category: 'special',
    icon: 'Copy',
    accent: '#7dd3fc',
    shortEffect: '푸딩슬라임 소환 시 45% 확률로 1+1 출격',
    description: '거울 속에서 귀여운 쌍둥이 푸딩슬라임이 함께 튀어나옵니다!',
    maxStacks: 2,
    modifiers: { jellyDoubleChance: 0.45 },
  },
  {
    id: 'frost_bellflower',
    name: '서리 초롱꽃',
    rarity: 'common',
    category: 'special',
    icon: 'Snowflake',
    accent: '#93c5fd',
    shortEffect: '모든 적 이동 속도 -14%',
    description: '전장에 흩날리는 차가운 별서리가 적들의 진군을 늦춥니다.',
    maxStacks: 3,
    modifiers: { enemySlowPct: 0.14 },
  },
  {
    id: 'meteor_pouch',
    name: '별조각 행운 주머니',
    rarity: 'common',
    category: 'special',
    icon: 'Star',
    accent: '#fde047',
    shortEffect: '별조각 획득량 +45% · 공격력 +10%',
    description: '적을 처치할 때 떨어지는 별조각이 쏟아져 영구 성장이 빨라집니다.',
    maxStacks: 4,
    modifiers: { shardDropPct: 0.45, allAtkPct: 0.1 },
  },
  {
    id: 'celestial_harp',
    name: '천상의 성좌 하프',
    rarity: 'epic',
    category: 'offense',
    icon: 'Music',
    accent: '#f9a8d4',
    shortEffect: '모든 아군 공격력 +16% · 체력 +16% · 마나 +16%',
    description: '별자리의 화음이 전장 전체에 울려 퍼져 모든 능력을 고르게 축복합니다.',
    maxStacks: 3,
    modifiers: { allAtkPct: 0.16, allHpPct: 0.16, manaRegenPct: 0.16 },
  },
]

export const RELIC_MAP: Record<string, RelicDef> = RELICS.reduce(
  (acc, relic) => {
    acc[relic.id] = relic
    return acc
  },
  {} as Record<string, RelicDef>,
)

export interface ComputedRelicStats {
  manaRegenMult: number
  maxManaBonus: number
  costMult: number
  cooldownMult: number
  allAtkMult: number
  allHpMult: number
  lowTierHpMult: number
  highTierAtkMult: number
  critChance: number
  critMultiplier: number
  chainExtraTargets: number
  whaleShockwaveMult: number
  timeStopBonusSec: number
  sanctuaryRegenPerSec: number
  enemySpeedMult: number
  jellyDoubleChance: number
  pebbleThornsPct: number
  shardDropMult: number
  waveStartManaBonus: number
}

export function computeRelicStats(active: ActiveRelic[]): ComputedRelicStats {
  const sums: Required<RelicModifiers> = {
    manaRegenPct: 0,
    maxManaBonus: 0,
    costDiscountPct: 0,
    cooldownReducePct: 0,
    allAtkPct: 0,
    allHpPct: 0,
    lowTierHpPct: 0,
    highTierAtkPct: 0,
    critChance: 0,
    critMultiplierBonus: 0,
    chainExtraTargets: 0,
    whaleShockwavePct: 0,
    timeStopBonusSec: 0,
    sanctuaryHealImmediate: 0,
    sanctuaryRegenPerSec: 0,
    sanctuaryMaxHpBonus: 0,
    enemySlowPct: 0,
    jellyDoubleChance: 0,
    pebbleThornsPct: 0,
    shardDropPct: 0,
    waveStartManaBonus: 0,
  }

  for (const item of active) {
    const def = RELIC_MAP[item.id]
    if (!def) continue
    const m = def.modifiers
    const s = item.stacks
    if (m.manaRegenPct) sums.manaRegenPct += m.manaRegenPct * s
    if (m.maxManaBonus) sums.maxManaBonus += m.maxManaBonus * s
    if (m.costDiscountPct) sums.costDiscountPct += m.costDiscountPct * s
    if (m.cooldownReducePct) sums.cooldownReducePct += m.cooldownReducePct * s
    if (m.allAtkPct) sums.allAtkPct += m.allAtkPct * s
    if (m.allHpPct) sums.allHpPct += m.allHpPct * s
    if (m.lowTierHpPct) sums.lowTierHpPct += m.lowTierHpPct * s
    if (m.highTierAtkPct) sums.highTierAtkPct += m.highTierAtkPct * s
    if (m.critChance) sums.critChance += m.critChance * s
    if (m.critMultiplierBonus) sums.critMultiplierBonus += m.critMultiplierBonus * s
    if (m.chainExtraTargets) sums.chainExtraTargets += m.chainExtraTargets * s
    if (m.whaleShockwavePct) sums.whaleShockwavePct += m.whaleShockwavePct * s
    if (m.timeStopBonusSec) sums.timeStopBonusSec += m.timeStopBonusSec * s
    if (m.sanctuaryRegenPerSec) sums.sanctuaryRegenPerSec += m.sanctuaryRegenPerSec * s
    if (m.enemySlowPct) sums.enemySlowPct += m.enemySlowPct * s
    if (m.jellyDoubleChance) sums.jellyDoubleChance += m.jellyDoubleChance * s
    if (m.pebbleThornsPct) sums.pebbleThornsPct += m.pebbleThornsPct * s
    if (m.shardDropPct) sums.shardDropPct += m.shardDropPct * s
    if (m.waveStartManaBonus) sums.waveStartManaBonus += m.waveStartManaBonus * s
  }

  return {
    manaRegenMult: 1 + sums.manaRegenPct,
    maxManaBonus: sums.maxManaBonus,
    costMult: Math.max(0.45, 1 - sums.costDiscountPct),
    cooldownMult: Math.max(0.35, 1 - sums.cooldownReducePct),
    allAtkMult: 1 + sums.allAtkPct,
    allHpMult: 1 + sums.allHpPct,
    lowTierHpMult: 1 + sums.lowTierHpPct,
    highTierAtkMult: 1 + sums.highTierAtkPct,
    critChance: Math.min(0.85, 0.06 + sums.critChance),
    critMultiplier: 1.7 + sums.critMultiplierBonus,
    chainExtraTargets: sums.chainExtraTargets,
    whaleShockwaveMult: 1 + sums.whaleShockwavePct,
    timeStopBonusSec: sums.timeStopBonusSec,
    sanctuaryRegenPerSec: sums.sanctuaryRegenPerSec,
    enemySpeedMult: Math.max(0.45, 1 - sums.enemySlowPct),
    jellyDoubleChance: Math.min(0.95, sums.jellyDoubleChance),
    pebbleThornsPct: sums.pebbleThornsPct,
    shardDropMult: 1 + sums.shardDropPct,
    waveStartManaBonus: sums.waveStartManaBonus,
  }
}

export function drawRandomRelics(active: ActiveRelic[], count = 3): RelicDef[] {
  const stackMap = new Map(active.map((a) => [a.id, a.stacks]))
  const eligible = RELICS.filter((r) => (stackMap.get(r.id) ?? 0) < r.maxStacks)
  const pool = [...eligible]
  const picked: RelicDef[] = []

  while (picked.length < count && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length)
    picked.push(pool[idx])
    pool.splice(idx, 1)
  }

  return picked
}
