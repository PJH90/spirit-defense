import { UNIT_MAP, UNITS } from '../data/units'
import type { SaveData, ShrineUpgrades, UnitId } from '../types/game'

const STORAGE_KEY = 'tiny_spirit_defense_save_v2'
const LEGACY_STORAGE_KEY = 'tiny_spirit_defense_save_v1'

const DEFAULT_STAGE_STARS: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
  6: 0,
  7: 0,
  8: 0,
  9: 0,
  10: 0,
}

const DEFAULT_UNIT_LEVELS: Record<UnitId, number> = {
  water_jelly: 1,
  pebble_shield: 1,
  lightning_fox: 1,
  galaxy_whale: 1,
  time_goddess: 1,
}

const DEFAULT_SAVE: SaveData = {
  gold: 100,
  unlockedStages: 1,
  stageStars: { ...DEFAULT_STAGE_STARS },
  stageFailures: { ...DEFAULT_STAGE_STARS },
  unlockedUnits: ['water_jelly'],
  unitLevels: { ...DEFAULT_UNIT_LEVELS },
  equippedDeck: ['water_jelly'],
  starShards: 0,
  bestWave: 0,
  bestDamage: 0,
  totalRuns: 0,
  totalKills: 0,
  codex: {
    water_jelly: { discovered: true, summonCount: 0 },
    pebble_shield: { discovered: false, summonCount: 0 },
    lightning_fox: { discovered: false, summonCount: 0 },
    galaxy_whale: { discovered: false, summonCount: 0 },
    time_goddess: { discovered: false, summonCount: 0 },
  },
  shrine: {
    startingManaLv: 0,
    sanctuaryHpLv: 0,
    spiritPowerLv: 0,
  },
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

    const mergedUnitLevels: Record<UnitId, number> = { ...DEFAULT_UNIT_LEVELS }
    if (parsed.unitLevels) {
      for (const u of UNITS) {
        const lv = parsed.unitLevels[u.id]
        if (typeof lv === 'number' && Number.isFinite(lv)) {
          mergedUnitLevels[u.id] = Math.max(1, Math.min(10, Math.round(lv)))
        }
      }
    }

    const mergedStars: Record<number, number> = { ...DEFAULT_STAGE_STARS }
    if (parsed.stageStars) {
      for (let s = 1; s <= 10; s++) {
        const st = parsed.stageStars[s]
        if (typeof st === 'number' && Number.isFinite(st)) {
          mergedStars[s] = Math.max(0, Math.min(3, Math.round(st)))
        }
      }
    }

    const mergedFailures: Record<number, number> = { ...DEFAULT_STAGE_STARS }
    if (parsed.stageFailures) {
      for (let s = 1; s <= 10; s++) {
        const fl = parsed.stageFailures[s]
        if (typeof fl === 'number' && Number.isFinite(fl)) {
          mergedFailures[s] = Math.max(0, Math.round(fl))
        }
      }
    }

    return {
      gold: typeof parsed.gold === 'number' && Number.isFinite(parsed.gold) ? Math.max(0, parsed.gold) : 100,
      unlockedStages:
        typeof parsed.unlockedStages === 'number' && Number.isFinite(parsed.unlockedStages)
          ? Math.max(1, Math.min(10, Math.round(parsed.unlockedStages)))
          : 1,
      stageStars: mergedStars,
      stageFailures: mergedFailures,
      unlockedUnits,
      unitLevels: mergedUnitLevels,
      equippedDeck,
      starShards: typeof parsed.starShards === 'number' ? parsed.starShards : 0,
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

/** +7.5% HP & ATK per level (Lv.1 = 1.00x, Lv.5 = 1.34x, Lv.10 = 1.92x) — preserves strict rarity tier hierarchy */
export function getUnitLevelMultiplier(level: number): number {
  const clamped = Math.max(1, Math.min(10, Math.round(level)))
  return Math.pow(1.075, clamped - 1)
}

export function getUnitUpgradeCost(unitId: UnitId, currentLv: number): number | null {
  if (currentLv >= 10) return null
  const def = UNIT_MAP[unitId]
  const base = Math.round(60 + def.cost * 0.25)
  return Math.round((base * Math.pow(1.42, currentLv - 1)) / 5) * 5
}

export function upgradeUnitLevel(data: SaveData, unitId: UnitId): SaveData | null {
  if (!data.unlockedUnits.includes(unitId)) return null
  const curLv = data.unitLevels[unitId] ?? 1
  const cost = getUnitUpgradeCost(unitId, curLv)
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
    unlockedStages: Math.min(10, Math.max(data.unlockedStages, stage + 1)),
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
    gold: data.gold + 1000,
    unlockedStages: 10,
    unlockedUnits: allIds,
    equippedDeck: allIds.slice(0, 5),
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
