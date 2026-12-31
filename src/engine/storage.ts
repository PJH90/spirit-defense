import { MAX_STAGE } from '../data/enemies'
import { UNIT_MAP, UNITS } from '../data/units'
import type { GachaPityState, GachaPullResult, Rarity, SaveData, ShrineUpgrades, UnitId } from '../types/game'

export const BASE_MAX_UNIT_LEVEL = 10
export const MAX_TRANSCENDENCE = 5
export const ABSOLUTE_MAX_UNIT_LEVEL = BASE_MAX_UNIT_LEVEL + MAX_TRANSCENDENCE * 2 // Lv.20 at ★5
export const GACHA_SINGLE_COST = 100
export const GACHA_MULTI_COST = 1000 // 10+1 pulls
export const GACHA_MAX_TRANSCEND_PAYBACK = 50
export const PITY_UR_THRESHOLD = 30
export const PITY_LR_THRESHOLD = 50

const STORAGE_KEY = 'tiny_spirit_defense_save_v2'
const LEGACY_STORAGE_KEY = 'tiny_spirit_defense_save_v1'

const DEFAULT_STAGE_STARS: Record<number, number> = Object.fromEntries(
  Array.from({ length: MAX_STAGE }, (_, idx) => [idx + 1, 0]),
)

const DEFAULT_UNIT_LEVELS: Record<UnitId, number> = {
  water_jelly: 1,
  unit_acorn: 1,
  unit_firefly: 1,
  unit_mushroom: 1,
  pebble_shield: 1,
  unit_ember: 1,
  unit_coral: 1,
  lightning_fox: 1,
  unit_hawk: 1,
  galaxy_whale: 1,
  unit_tortoise: 1,
  time_goddess: 1,
  unit_dragon: 1,
}

const DEFAULT_UNIT_TRANSCENDENCE: Record<UnitId, number> = {
  water_jelly: 0,
  unit_acorn: 0,
  unit_firefly: 0,
  unit_mushroom: 0,
  pebble_shield: 0,
  unit_ember: 0,
  unit_coral: 0,
  lightning_fox: 0,
  unit_hawk: 0,
  galaxy_whale: 0,
  unit_tortoise: 0,
  time_goddess: 0,
  unit_dragon: 0,
}

const DEFAULT_GACHA_PITY: GachaPityState = {
  totalPulls: 0,
  pullsSinceUr: 0,
  pullsSinceLr: 0,
}

const DEFAULT_SAVE: SaveData = {
  gold: 100,
  unlockedStages: 1,
  stageStars: { ...DEFAULT_STAGE_STARS },
  stageFailures: { ...DEFAULT_STAGE_STARS },
  unlockedUnits: ['water_jelly'],
  unitLevels: { ...DEFAULT_UNIT_LEVELS },
  unitTranscendence: { ...DEFAULT_UNIT_TRANSCENDENCE },
  gachaPity: { ...DEFAULT_GACHA_PITY },
  equippedDeck: ['water_jelly'],
  starShards: 0,
  bestWave: 0,
  bestDamage: 0,
  totalRuns: 0,
  totalKills: 0,
  codex: {
    water_jelly: { discovered: true, summonCount: 0 },
    unit_acorn: { discovered: false, summonCount: 0 },
    unit_firefly: { discovered: false, summonCount: 0 },
    unit_mushroom: { discovered: false, summonCount: 0 },
    pebble_shield: { discovered: false, summonCount: 0 },
    unit_ember: { discovered: false, summonCount: 0 },
    unit_coral: { discovered: false, summonCount: 0 },
    lightning_fox: { discovered: false, summonCount: 0 },
    unit_hawk: { discovered: false, summonCount: 0 },
    galaxy_whale: { discovered: false, summonCount: 0 },
    unit_tortoise: { discovered: false, summonCount: 0 },
    time_goddess: { discovered: false, summonCount: 0 },
    unit_dragon: { discovered: false, summonCount: 0 },
  },
  shrine: {
    startingManaLv: 0,
    sanctuaryHpLv: 0,
    spiritPowerLv: 0,
  },
}

export function getUnitMaxLevel(transcendence = 0): number {
  const clamped = Math.max(0, Math.min(MAX_TRANSCENDENCE, Math.round(transcendence)))
  return BASE_MAX_UNIT_LEVEL + clamped * 2
}

/** +5% permanent HP & ATK per Transcendence star (★0 = 1.00x, ★5 = 1.25x) */
export function getUnitTranscendenceMultiplier(transcendence = 0): number {
  const clamped = Math.max(0, Math.min(MAX_TRANSCENDENCE, Math.round(transcendence)))
  return 1 + clamped * 0.05
}

export function loadSaveData(): SaveData {
  if (typeof window === 'undefined') return structuredClone(DEFAULT_SAVE)
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return structuredClone(DEFAULT_SAVE)
    const parsed = JSON.parse(raw) as Partial<SaveData>

    const unlockedUnits = Array.isArray(parsed.unlockedUnits)
      ? Array.from(
          new Set(parsed.unlockedUnits.filter((id): id is UnitId => Boolean(UNIT_MAP[id as UnitId]))),
        )
      : [...DEFAULT_SAVE.unlockedUnits]
    if (!unlockedUnits.includes('water_jelly')) unlockedUnits.unshift('water_jelly')

    const equippedRaw = Array.isArray(parsed.equippedDeck)
      ? parsed.equippedDeck.filter(
          (id): id is UnitId => Boolean(UNIT_MAP[id as UnitId]) && unlockedUnits.includes(id as UnitId),
        )
      : [...DEFAULT_SAVE.equippedDeck]
    const equippedDeck = Array.from(new Set(equippedRaw)).slice(0, 5)
    if (equippedDeck.length === 0) equippedDeck.push('water_jelly')

    const mergedTranscendence: Record<UnitId, number> = { ...DEFAULT_UNIT_TRANSCENDENCE }
    if (parsed.unitTranscendence) {
      for (const u of UNITS) {
        const tr = parsed.unitTranscendence[u.id]
        if (typeof tr === 'number' && Number.isFinite(tr)) {
          mergedTranscendence[u.id] = Math.max(0, Math.min(MAX_TRANSCENDENCE, Math.round(tr)))
        }
      }
    }

    const mergedUnitLevels: Record<UnitId, number> = { ...DEFAULT_UNIT_LEVELS }
    if (parsed.unitLevels) {
      for (const u of UNITS) {
        const lv = parsed.unitLevels[u.id]
        if (typeof lv === 'number' && Number.isFinite(lv)) {
          // Preserve any already-upgraded levels cleanly up to ABSOLUTE_MAX_UNIT_LEVEL (Lv.20)
          mergedUnitLevels[u.id] = Math.max(1, Math.min(ABSOLUTE_MAX_UNIT_LEVEL, Math.round(lv)))
        }
      }
    }

    const mergedPity: GachaPityState = {
      totalPulls:
        typeof parsed.gachaPity?.totalPulls === 'number' && Number.isFinite(parsed.gachaPity.totalPulls)
          ? Math.max(0, Math.round(parsed.gachaPity.totalPulls))
          : 0,
      pullsSinceUr:
        typeof parsed.gachaPity?.pullsSinceUr === 'number' && Number.isFinite(parsed.gachaPity.pullsSinceUr)
          ? Math.max(0, Math.round(parsed.gachaPity.pullsSinceUr))
          : 0,
      pullsSinceLr:
        typeof parsed.gachaPity?.pullsSinceLr === 'number' && Number.isFinite(parsed.gachaPity.pullsSinceLr)
          ? Math.max(0, Math.round(parsed.gachaPity.pullsSinceLr))
          : 0,
    }

    const mergedStars: Record<number, number> = { ...DEFAULT_STAGE_STARS }
    if (parsed.stageStars) {
      for (let s = 1; s <= MAX_STAGE; s++) {
        const st = parsed.stageStars[s]
        if (typeof st === 'number' && Number.isFinite(st)) {
          mergedStars[s] = Math.max(0, Math.min(3, Math.round(st)))
        }
      }
    }

    const mergedFailures: Record<number, number> = { ...DEFAULT_STAGE_STARS }
    if (parsed.stageFailures) {
      for (let s = 1; s <= MAX_STAGE; s++) {
        const fl = parsed.stageFailures[s]
        if (typeof fl === 'number' && Number.isFinite(fl)) {
          mergedFailures[s] = Math.max(0, Math.round(fl))
        }
      }
    }

    // Existing players who already cleared Stage 10 automatically have Stage 11 unlocked!
    const parsedUnlocked =
      typeof parsed.unlockedStages === 'number' && Number.isFinite(parsed.unlockedStages)
        ? Math.max(1, Math.min(MAX_STAGE, Math.round(parsed.unlockedStages)))
        : 1
    const unlockedStages =
      (mergedStars[10] ?? 0) > 0 ? Math.max(parsedUnlocked, 11) : parsedUnlocked

    return {
      gold: typeof parsed.gold === 'number' && Number.isFinite(parsed.gold) ? Math.max(0, parsed.gold) : 100,
      unlockedStages,
      stageStars: mergedStars,
      stageFailures: mergedFailures,
      unlockedUnits,
      unitLevels: mergedUnitLevels,
      unitTranscendence: mergedTranscendence,
      gachaPity: mergedPity,
      equippedDeck,
      starShards:
        typeof parsed.starShards === 'number' && Number.isFinite(parsed.starShards)
          ? Math.max(0, Math.round(parsed.starShards))
          : 0,
      bestWave: typeof parsed.bestWave === 'number' ? parsed.bestWave : 0,
      bestDamage: typeof parsed.bestDamage === 'number' ? parsed.bestDamage : 0,
      totalRuns: typeof parsed.totalRuns === 'number' ? parsed.totalRuns : 0,
      totalKills: typeof parsed.totalKills === 'number' ? parsed.totalKills : 0,
      codex: {
        ...structuredClone(DEFAULT_SAVE.codex),
        ...(parsed.codex ?? {}),
      },
      shrine: {
        ...structuredClone(DEFAULT_SAVE.shrine),
        ...(parsed.shrine ?? {}),
      },
      tutorialCompleted: Boolean(parsed.tutorialCompleted),
      tacticalHintShown: Boolean(parsed.tacticalHintShown),
    }
  } catch {
    return structuredClone(DEFAULT_SAVE)
  }
}

export function persistSaveData(data: SaveData): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
}

export function recordUnitSummon(data: SaveData, unitId: UnitId): SaveData {
  const prev = data.codex[unitId] ?? { discovered: false, summonCount: 0 }
  const next: SaveData = {
    ...data,
    codex: {
      ...data.codex,
      [unitId]: {
        discovered: true,
        summonCount: prev.summonCount + 1,
      },
    },
  }
  persistSaveData(next)
  return next
}

/** Lv.1~10: +6.5%/Lv (1.585x at Lv.10), Lv.11~20: +3.5%/Lv (1.935x at Lv.20) × Transcendence (max 1.25x) */
export function getUnitLevelMultiplier(level: number, transcendence = 0): number {
  const clamped = Math.max(1, Math.min(ABSOLUTE_MAX_UNIT_LEVEL, Math.round(level)))
  const levelBase =
    clamped <= 10
      ? 1 + (clamped - 1) * 0.065
      : 1.585 + (clamped - 10) * 0.035
  return levelBase * getUnitTranscendenceMultiplier(transcendence)
}

export function getUnitUpgradeCost(unitId: UnitId, currentLv: number, transcendence = 0): number | null {
  const maxLv = getUnitMaxLevel(transcendence)
  if (currentLv >= maxLv) return null
  const def = UNIT_MAP[unitId]
  const base = Math.round(60 + def.cost * 0.25)
  const growth =
    currentLv <= 10
      ? Math.pow(1.4, currentLv - 1)
      : Math.pow(1.4, 9) * Math.pow(1.22, currentLv - 10)
  return Math.round((base * growth) / 5) * 5
}

export function upgradeUnitLevel(data: SaveData, unitId: UnitId): SaveData | null {
  if (!data.unlockedUnits.includes(unitId)) return null
  const curLv = data.unitLevels[unitId] ?? 1
  const tr = data.unitTranscendence[unitId] ?? 0
  const cost = getUnitUpgradeCost(unitId, curLv, tr)
  if (cost === null || data.gold < cost) return null

  const next: SaveData = {
    ...data,
    gold: data.gold - cost,
    unitLevels: {
      ...data.unitLevels,
      [unitId]: curLv + 1,
    },
  }
  persistSaveData(next)
  return next
}

const GACHA_POOL_BY_RARITY: Record<Rarity, UnitId[]> = {
  normal: ['water_jelly', 'unit_acorn', 'unit_firefly', 'unit_mushroom'],
  rare: ['pebble_shield', 'unit_ember', 'unit_coral'],
  sr: ['lightning_fox', 'unit_hawk'],
  usr: ['galaxy_whale', 'unit_tortoise'],
  legendary: ['time_goddess', 'unit_dragon'],
}

function pickRandomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/**
 * 별빛 제단 소환 (1회 = 100★, 10+1연속 = 1,000★)
 * 확률: N 45% | R 30% | SR 17% | UR 6.5% | LR 1.5%
 * 천장: 30회 UR 이상 확정, 50회 LR 확정 (배출 시 리셋)
 * 중복 획득 시 초월 ★+1 (최대 ★5, 초과 시 별빛 조각 50개 페이백)
 */
export function performGachaSummon(
  data: SaveData,
  mode: 'single' | 'multi',
): { save: SaveData; results: GachaPullResult[] } | null {
  const cost = mode === 'multi' ? GACHA_MULTI_COST : GACHA_SINGLE_COST
  const pullCount = mode === 'multi' ? 11 : 1
  if (data.starShards < cost) return null

  let shards = data.starShards - cost
  const unlockedUnits = [...data.unlockedUnits]
  const unitTranscendence: Record<UnitId, number> = { ...data.unitTranscendence }
  const equippedDeck = [...data.equippedDeck]
  const codex = { ...data.codex }
  let totalPulls = data.gachaPity.totalPulls
  let pullsSinceUr = data.gachaPity.pullsSinceUr
  let pullsSinceLr = data.gachaPity.pullsSinceLr

  const results: GachaPullResult[] = []

  for (let i = 0; i < pullCount; i++) {
    totalPulls += 1
    pullsSinceUr += 1
    pullsSinceLr += 1

    let rarity: Rarity
    let triggeredPity: 'ur' | 'lr' | null = null

    if (pullsSinceLr >= PITY_LR_THRESHOLD) {
      rarity = 'legendary'
      triggeredPity = 'lr'
      pullsSinceLr = 0
      pullsSinceUr = 0
    } else if (pullsSinceUr >= PITY_UR_THRESHOLD) {
      rarity = Math.random() < 0.18 ? 'legendary' : 'usr'
      triggeredPity = 'ur'
      pullsSinceUr = 0
      if (rarity === 'legendary') pullsSinceLr = 0
    } else {
      const roll = Math.random() * 100
      if (roll < 1.5) {
        rarity = 'legendary'
        pullsSinceLr = 0
        pullsSinceUr = 0
      } else if (roll < 8.0) {
        // 1.5 + 6.5
        rarity = 'usr'
        pullsSinceUr = 0
      } else if (roll < 25.0) {
        // 8.0 + 17.0
        rarity = 'sr'
      } else if (roll < 55.0) {
        // 25.0 + 30.0
        rarity = 'rare'
      } else {
        // remaining 45%
        rarity = 'normal'
      }
    }

    const unitId = pickRandomFrom(GACHA_POOL_BY_RARITY[rarity])
    const alreadyOwned = unlockedUnits.includes(unitId)
    const prevTr = unitTranscendence[unitId] ?? 0
    let isNew = false
    let trAfter = prevTr
    let paybackShards = 0

    if (!alreadyOwned) {
      isNew = true
      unlockedUnits.push(unitId)
      const prevCodex = codex[unitId] ?? { discovered: false, summonCount: 0 }
      codex[unitId] = { ...prevCodex, discovered: true }
      if (!equippedDeck.includes(unitId) && equippedDeck.length < 5) {
        equippedDeck.push(unitId)
      }
    } else if (prevTr < MAX_TRANSCENDENCE) {
      trAfter = prevTr + 1
      unitTranscendence[unitId] = trAfter
    } else {
      paybackShards = GACHA_MAX_TRANSCEND_PAYBACK
      shards += paybackShards
    }

    results.push({
      unitId,
      rarity,
      isNew,
      transcendenceBefore: prevTr,
      transcendenceAfter: trAfter,
      paybackShards,
      triggeredPity,
    })
  }

  const next: SaveData = {
    ...data,
    starShards: shards,
    unlockedUnits,
    unitTranscendence,
    equippedDeck,
    codex,
    gachaPity: {
      totalPulls,
      pullsSinceUr,
      pullsSinceLr,
    },
  }
  persistSaveData(next)
  return { save: next, results }
}

export function addDebugStarShards(data: SaveData, amount = 3000): SaveData {
  const next: SaveData = {
    ...data,
    starShards: data.starShards + amount,
  }
  persistSaveData(next)
  return next
}

export function toggleEquipUnit(data: SaveData, unitId: UnitId): SaveData {
  if (!data.unlockedUnits.includes(unitId)) return data
  const isEquipped = data.equippedDeck.includes(unitId)

  let nextDeck: UnitId[]
  if (isEquipped) {
    if (data.equippedDeck.length <= 1) return data // Keep at least 1 guardian in deck
    nextDeck = data.equippedDeck.filter((id) => id !== unitId)
  } else {
    if (data.equippedDeck.length >= 5) return data // Max 5 slots
    nextDeck = [...data.equippedDeck, unitId]
  }

  const next: SaveData = {
    ...data,
    equippedDeck: nextDeck,
  }
  persistSaveData(next)
  return next
}

export function reorderEquippedDeck(data: SaveData, fromIdx: number, toIdx: number): SaveData {
  if (
    fromIdx === toIdx ||
    fromIdx < 0 ||
    toIdx < 0 ||
    fromIdx >= data.equippedDeck.length ||
    toIdx >= data.equippedDeck.length
  ) {
    return data
  }

  const nextDeck = [...data.equippedDeck]
  const temp = nextDeck[fromIdx]
  nextDeck[fromIdx] = nextDeck[toIdx]
  nextDeck[toIdx] = temp

  const next: SaveData = {
    ...data,
    equippedDeck: nextDeck,
  }
  persistSaveData(next)
  return next
}

export function recordStageVictory(
  data: SaveData,
  stage: number,
  stars: number,
  goldEarned: number,
  shardsEarned: number,
  newlyUnlocked: UnitId[],
): { save: SaveData; autoEquipped: UnitId[] } {
  const prevStars = data.stageStars[stage] ?? 0
  const nextUnlockedUnits = [...data.unlockedUnits]
  const nextCodex = { ...data.codex }
  const nextDeck = [...data.equippedDeck]
  const autoEquipped: UnitId[] = []

  for (const uid of newlyUnlocked) {
    if (!nextUnlockedUnits.includes(uid)) {
      nextUnlockedUnits.push(uid)
    }
    const prevCodex = nextCodex[uid] ?? { discovered: false, summonCount: 0 }
    nextCodex[uid] = { ...prevCodex, discovered: true }
    if (!nextDeck.includes(uid) && nextDeck.length < 5) {
      nextDeck.push(uid)
      autoEquipped.push(uid)
    }
  }

  const next: SaveData = {
    ...data,
    gold: data.gold + goldEarned,
    starShards: data.starShards + shardsEarned,
    bestWave: Math.max(data.bestWave, stage),
    unlockedStages: Math.min(MAX_STAGE, Math.max(data.unlockedStages, stage + 1)),
    stageStars: {
      ...data.stageStars,
      [stage]: Math.max(prevStars, stars),
    },
    unlockedUnits: nextUnlockedUnits,
    equippedDeck: nextDeck,
    codex: nextCodex,
  }
  persistSaveData(next)
  return { save: next, autoEquipped }
}

export function addDebugGold(data: SaveData, amount = 1000): SaveData {
  const next: SaveData = {
    ...data,
    gold: data.gold + amount,
  }
  persistSaveData(next)
  return next
}

export function unlockAllForDebug(data: SaveData): SaveData {
  const allIds = UNITS.map((u) => u.id)
  const nextCodex = { ...data.codex }
  for (const id of allIds) {
    const prev = nextCodex[id] ?? { discovered: false, summonCount: 0 }
    nextCodex[id] = { ...prev, discovered: true }
  }
  const next: SaveData = {
    ...data,
    gold: data.gold + 3000,
    unlockedStages: MAX_STAGE,
    unlockedUnits: allIds,
    equippedDeck: data.equippedDeck.length >= 5 ? data.equippedDeck : allIds.slice(0, 5),
    codex: nextCodex,
  }
  persistSaveData(next)
  return next
}

export function getShrineUpgradeCost(key: keyof ShrineUpgrades, currentLv: number): number | null {
  if (currentLv >= 8) return null
  const base = key === 'spiritPowerLv' ? 40 : 30
  return Math.round(base * Math.pow(1.45, currentLv))
}

export function buyShrineUpgrade(data: SaveData, key: keyof ShrineUpgrades): SaveData | null {
  const currentLv = data.shrine[key]
  const cost = getShrineUpgradeCost(key, currentLv)
  if (cost === null || data.gold < cost && data.starShards < cost) {
    // Shrine blessings use starShards
    if (cost === null || data.starShards < cost) return null
  }
  if (cost === null || data.starShards < cost) return null

  const next: SaveData = {
    ...data,
    starShards: data.starShards - cost,
    shrine: {
      ...data.shrine,
      [key]: currentLv + 1,
    },
  }
  persistSaveData(next)
  return next
}

export function markTutorialCompleted(data: SaveData): SaveData {
  if (data.tutorialCompleted) return data
  const next: SaveData = { ...data, tutorialCompleted: true }
  persistSaveData(next)
  return next
}

export function markTacticalHintShown(data: SaveData): SaveData {
  if (data.tacticalHintShown) return data
  const next: SaveData = { ...data, tacticalHintShown: true }
  persistSaveData(next)
  return next
}
