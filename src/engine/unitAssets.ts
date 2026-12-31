import type { EnemyId, UnitId } from '../types/game'

export const UNIT_IMAGE_PATHS: Record<UnitId, string> = {
  water_jelly: '/assets/units/unit_jelly.png',
  unit_acorn: '/assets/units/unit_acorn.png',
  unit_firefly: '/assets/units/unit_firefly.png',
  unit_mushroom: '/assets/units/unit_mushroom.png',
  pebble_shield: '/assets/units/unit_pebble.png',
  unit_ember: '/assets/units/unit_ember.png',
  unit_coral: '/assets/units/unit_coral.png',
  lightning_fox: '/assets/units/unit_fox.png',
  unit_hawk: '/assets/units/unit_hawk.png',
  galaxy_whale: '/assets/units/unit_whale.png',
  unit_tortoise: '/assets/units/unit_tortoise.png',
  time_goddess: '/assets/units/unit_goddess.png',
  unit_dragon: '/assets/units/unit_dragon.png',
}

export const UNIT_SHEET_PATHS: Partial<Record<UnitId, string>> = {
  water_jelly: '/assets/units/unit_jelly_sheet.png',
  unit_acorn: '/assets/unit_acorn_sheet.png',
  unit_firefly: '/assets/unit_firefly_sheet.png',
  unit_mushroom: '/assets/unit_mushroom_sheet.png',
  pebble_shield: '/assets/units/unit_pebble_sheet.png',
  unit_ember: '/assets/unit_ember_sheet.png',
  unit_coral: '/assets/unit_coral_sheet.png',
  lightning_fox: '/assets/units/unit_fox_sheet.png',
  unit_hawk: '/assets/unit_hawk_sheet.png',
  unit_tortoise: '/assets/unit_tortoise_sheet.png',
  time_goddess: '/assets/units/unit_goddess_sheet.png',
  unit_dragon: '/assets/unit_dragon_sheet.png',
}

export const UNIT_SHEET_FRAMES: Partial<Record<UnitId, number>> = {
  water_jelly: 8,
  unit_acorn: 8,
  unit_firefly: 8,
  unit_mushroom: 8,
  pebble_shield: 8,
  unit_ember: 8,
  unit_coral: 8,
  lightning_fox: 8,
  unit_hawk: 8,
  unit_tortoise: 8,
  time_goddess: 8,
  unit_dragon: 8,
}

export const ENEMY_IMAGE_PATHS: Record<EnemyId, string> = {
  ink_slime: '/assets/enemies/enemy_ink_slime.png',
  spiky_hog: '/assets/enemies/enemy_spiky_hog.png',
  dark_turtle: '/assets/enemies/enemy_dark_turtle.png',
  nightmare_bat: '/assets/enemies/enemy_nightmare_bat.png',
  enemy_crystal_golem: '/assets/enemies/enemy_crystal_golem.png',
  enemy_fire_imp: '/assets/enemies/enemy_fire_imp.png',
  enemy_sky_warden: '/assets/enemies/enemy_sky_warden.png',
  boss_cloud_king: '/assets/enemies/boss_cloud_king.png',
  boss_iron_shell: '/assets/enemies/boss_iron_shell.png',
  boss_clockwork_golem: '/assets/enemies/boss_clockwork_golem.png',
  boss_star_eater: '/assets/enemies/boss_star_eater.png',
  boss_void_emperor: '/assets/enemies/boss_void_emperor.png',
  boss_crystal_lord: '/assets/enemies/enemy_crystal_golem.png',
  boss_hydra: '/assets/enemies/boss_hydra.png',
  boss_colossus: '/assets/enemies/boss_colossus.png',
  boss_omega: '/assets/enemies/boss_omega.png',
}

export const ENEMY_SHEET_PATHS: Partial<Record<EnemyId, string>> = {
  ink_slime: '/assets/enemies/enemy_ink_slime_sheet.png',
  spiky_hog: '/assets/enemies/enemy_spiky_hog_sheet.png',
  dark_turtle: '/assets/enemies/enemy_dark_turtle_sheet.png',
  nightmare_bat: '/assets/enemies/enemy_nightmare_bat_sheet.png',
  enemy_crystal_golem: '/assets/enemy_crystal_golem_sheet.png',
  enemy_fire_imp: '/assets/enemy_fire_imp_sheet.png',
  enemy_sky_warden: '/assets/enemy_sky_warden_sheet.png',
  boss_cloud_king: '/assets/enemies/boss_cloud_king_sheet.png',
  boss_iron_shell: '/assets/enemies/boss_iron_shell_sheet.png',
  boss_clockwork_golem: '/assets/enemies/boss_clockwork_golem_sheet.png',
  boss_star_eater: '/assets/enemies/boss_star_eater_sheet.png',
  boss_void_emperor: '/assets/enemies/boss_void_emperor_sheet.png',
  boss_crystal_lord: '/assets/enemy_crystal_golem_sheet.png',
  boss_hydra: '/assets/boss_hydra_sheet.png',
  boss_colossus: '/assets/boss_colossus_sheet.png',
  boss_omega: '/assets/boss_omega_sheet.png',
}

export const ENEMY_SHEET_FRAMES: Partial<Record<EnemyId, number>> = {
  ink_slime: 8,
  spiky_hog: 8,
  dark_turtle: 8,
  nightmare_bat: 4,
  enemy_crystal_golem: 4,
  enemy_fire_imp: 4,
  enemy_sky_warden: 4,
  boss_cloud_king: 4,
  boss_iron_shell: 4,
  boss_clockwork_golem: 4,
  boss_star_eater: 4,
  boss_void_emperor: 4,
  boss_crystal_lord: 4,
  boss_hydra: 4,
  boss_colossus: 4,
  boss_omega: 4,
}

export type BaseAssetId =
  | 'sanctuary_normal'
  | 'sanctuary_upgraded'
  | 'sanctuary_damaged'
  | 'dark_gate_normal'
  | 'dark_gate_crisis'
  | 'dark_gate_destroyed'

export const BASE_IMAGE_PATHS: Record<BaseAssetId, string> = {
  sanctuary_normal: '/assets/bases/sanctuary_normal.png',
  sanctuary_upgraded: '/assets/bases/sanctuary_upgraded.png',
  sanctuary_damaged: '/assets/bases/sanctuary_damaged.png',
  dark_gate_normal: '/assets/bases/dark_gate_normal.png',
  dark_gate_crisis: '/assets/bases/dark_gate_crisis.png',
  dark_gate_destroyed: '/assets/bases/dark_gate_destroyed.png',
}

export type BgThemeId =
  | 'meadow_day'
  | 'sunset_fortress'
  | 'twilight_shadow'
  | 'aurora_void'
  | 'crystal_cave'
  | 'volcano_gorge'
  | 'sky_temple'
  | 'astral_rift'

export type VfxAssetId =
  | 'fx_chrono_circle'
  | 'fx_void_vortex'
  | 'fx_starlight_flare'
  | 'fx_acorn_dash'
  | 'fx_ember_spikes'
  | 'fx_hawk_tornado'
  | 'fx_tortoise_shield'
  | 'fx_dragon_breath'
  | 'fx_firefly_spark'
  | 'fx_mushroom_spore'
  | 'fx_coral_wave'

export const VFX_IMAGE_PATHS: Record<VfxAssetId, string> = {
  fx_chrono_circle: '/assets/vfx/fx_chrono_circle.png',
  fx_void_vortex: '/assets/vfx/fx_void_vortex.png',
  fx_starlight_flare: '/assets/vfx/fx_starlight_flare.png',
  fx_acorn_dash: '/assets/fx_acorn_dash.png',
  fx_ember_spikes: '/assets/fx_ember_spikes.png',
  fx_hawk_tornado: '/assets/fx_hawk_tornado.png',
  fx_tortoise_shield: '/assets/fx_tortoise_shield.png',
  fx_dragon_breath: '/assets/fx_dragon_breath.png',
  fx_firefly_spark: '/assets/fx_firefly_spark.png',
  fx_mushroom_spore: '/assets/fx_mushroom_spore.png',
  fx_coral_wave: '/assets/fx_coral_wave.png',
}

export const BG_IMAGE_PATHS: Record<BgThemeId, string> = {
  meadow_day: '/assets/backgrounds/bg_meadow_day.png',
  sunset_fortress: '/assets/backgrounds/bg_sunset_fortress.png',
  twilight_shadow: '/assets/backgrounds/bg_twilight_shadow.png',
  aurora_void: '/assets/backgrounds/bg_aurora_void.png',
  crystal_cave: '/assets/bg_crystal_cave.png',
  volcano_gorge: '/assets/bg_volcano_gorge.png',
  sky_temple: '/assets/bg_sky_temple.png',
  astral_rift: '/assets/bg_astral_rift.png',
}

export interface ProcessedSpriteAsset {
  ready: boolean
  sprite: HTMLCanvasElement
  flashSprite: HTMLCanvasElement
  freezeSprite?: HTMLCanvasElement
  width: number
  height: number
  dataUrl?: string
}

export interface ProcessedSpriteSheetAsset {
  ready: boolean
  sheet: HTMLCanvasElement
  flashSheet: HTMLCanvasElement
  freezeSheet?: HTMLCanvasElement
  ghostSheetA?: HTMLCanvasElement
  ghostSheetB?: HTMLCanvasElement
  frameCount: number
  frameWidth: number
  frameHeight: number
}

export interface ProcessedUnitAsset extends ProcessedSpriteAsset {
  id: UnitId
  dataUrl: string
}

export interface ProcessedBackgroundAsset {
  id: BgThemeId
  ready: boolean
  canvas: HTMLCanvasElement
  width: number
  height: number
}

const unitCache: Partial<Record<UnitId, ProcessedUnitAsset>> = {}
const unitSheetCache: Partial<Record<UnitId, ProcessedSpriteSheetAsset>> = {}
const enemyCache: Partial<Record<EnemyId, ProcessedSpriteAsset>> = {}
const enemySheetCache: Partial<Record<EnemyId, ProcessedSpriteSheetAsset>> = {}
const baseCache: Partial<Record<BaseAssetId, ProcessedSpriteAsset>> = {}
const bgCache: Partial<Record<BgThemeId, ProcessedBackgroundAsset>> = {}
const vfxCache: Partial<Record<VfxAssetId, HTMLImageElement>> = {}
let whaleBodyCache: ProcessedSpriteAsset | null = null
let whaleHaloCache: ProcessedSpriteAsset | null = null

const listeners = new Set<() => void>()
let preloadPromise: Promise<void> | null = null

export function subscribeUnitAssets(cb: () => void): () => void {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

function notifyListeners(): void {
  for (const cb of listeners) cb()
}

export function getUnitAsset(unitId: UnitId): ProcessedUnitAsset | null {
  return unitCache[unitId] ?? null
}

export function getWhaleLayers(): { body: ProcessedSpriteAsset | null; halo: ProcessedSpriteAsset | null } {
  return { body: whaleBodyCache, halo: whaleHaloCache }
}

export function getVfxAsset(id: VfxAssetId): HTMLImageElement | null {
  return vfxCache[id] ?? null
}

export function getUnitSpriteSheet(unitId: UnitId): ProcessedSpriteSheetAsset | null {
  return unitSheetCache[unitId] ?? null
}

export function getEnemyAsset(enemyId: EnemyId): ProcessedSpriteAsset | null {
  return enemyCache[enemyId] ?? null
}

export function getEnemySpriteSheet(enemyId: EnemyId): ProcessedSpriteSheetAsset | null {
  return enemySheetCache[enemyId] ?? null
}

export function getBaseAsset(baseId: BaseAssetId): ProcessedSpriteAsset | null {
  return baseCache[baseId] ?? null
}

export function getStageBgTheme(stage: number): BgThemeId {
  // 제1부: 1-2 초원 | 3-5 노을 협곡 | 6-8 지하 수정 동굴 | 9-10 붉은 용암 화산 협곡
  // 제2부: 11-13 황혼 그림자 숲 | 14-16 천공 유적 신전 | 17-19 오로라 심연 평원 | 20 우주 성좌 결전장
  if (stage <= 2) return 'meadow_day'
  if (stage <= 5) return 'sunset_fortress'
  if (stage <= 8) return 'crystal_cave'
  if (stage <= 10) return 'volcano_gorge'
  if (stage <= 13) return 'twilight_shadow'
  if (stage <= 16) return 'sky_temple'
  if (stage <= 19) return 'aurora_void'
  return 'astral_rift'
}

export function getBackgroundAsset(stage: number): ProcessedBackgroundAsset | null {
  const theme = getStageBgTheme(stage)
  return bgCache[theme] ?? null
}

interface ProcessSpriteOptions {
  maxDim: number
  clearInteriorBlackThreshold: number
  includeFreezeSprite?: boolean
  includeDataUrl?: boolean
  blackBgFringePasses?: number
}

/**
 * Removes solid white or solid black outer backgrounds using border-connected flood fill
 * with smooth anti-aliased edge feathering, crops bottom flush for exact Ground Y anchoring,
 * and pre-bakes white hit-flash (and optional violet chronostasis freeze) silhouettes.
 */
function processSpriteCanvas(img: HTMLImageElement, opts: ProcessSpriteOptions): ProcessedSpriteAsset {
  const scale = Math.min(1, opts.maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1))
  const w = Math.max(1, Math.round((img.naturalWidth || 256) * scale))
  const h = Math.max(1, Math.round((img.naturalHeight || 256) * scale))

  const work = document.createElement('canvas')
  work.width = w
  work.height = h
  const ctx = work.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, w, h)

  const imgData = ctx.getImageData(0, 0, w, h)
  const data = imgData.data

  // Inspect the 4 corners to auto-detect background type (transparent vs white vs black)
  const sampleIndices = [
    0,
    (w - 1) * 4,
    (h - 1) * w * 4,
    ((h - 1) * w + (w - 1)) * 4,
  ]
  let avgAlpha = 0
  let avgLum = 0
  for (const idx of sampleIndices) {
    avgAlpha += data[idx + 3]
    avgLum += (data[idx] + data[idx + 1] + data[idx + 2]) / 3
  }
  avgAlpha /= sampleIndices.length
  avgLum /= sampleIndices.length

  const isWhiteBg = avgAlpha > 200 && avgLum > 225
  const isBlackBg = avgAlpha > 200 && avgLum < 30

  if (isBlackBg) {
    // Strip tiny bottom-right corner diamond watermark isolated on dark background
    const wmStartX = Math.floor(w * 0.89)
    const wmStartY = Math.floor(h * 0.89)
    for (let y = wmStartY; y < h; y++) {
      for (let x = wmStartX; x < w; x++) {
        const i = (y * w + x) * 4
        data[i] = 0
        data[i + 1] = 0
        data[i + 2] = 0
        data[i + 3] = 0
      }
    }
  }

  if (isWhiteBg || isBlackBg) {
    const visited = new Uint8Array(w * h)
    const removed = new Uint8Array(w * h)
    const queue = new Int32Array(w * h)
    let head = 0
    let tail = 0

    const isBgCandidate = (p: number): boolean => {
      const i = p * 4
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const a = data[i + 3]
      if (a < 10) return true
      const maxC = Math.max(r, g, b)
      const minC = Math.min(r, g, b)
      const sat = maxC - minC

      if (isWhiteBg) {
        return minC > 228 && sat < 28
      } else {
        return maxC < 26
      }
    }

    const pushSeed = (x: number, y: number) => {
      const p = y * w + x
      if (visited[p]) return
      if (isBgCandidate(p)) {
        visited[p] = 1
        queue[tail++] = p
      }
    }

    for (let x = 0; x < w; x++) {
      pushSeed(x, 0)
      pushSeed(x, h - 1)
    }
    for (let y = 0; y < h; y++) {
      pushSeed(0, y)
      pushSeed(w - 1, y)
    }

    // BFS flood-fill outer background pixels only (preserves internal white fur/eyes & internal dark armor/vortex!)
    while (head < tail) {
      const p = queue[head++]
      removed[p] = 1
      data[p * 4 + 3] = 0

      const x = p % w
      const y = (p - x) / w

      if (x > 0) {
        const n = p - 1
        if (!visited[n] && isBgCandidate(n)) {
          visited[n] = 1
          queue[tail++] = n
        }
      }
      if (x < w - 1) {
        const n = p + 1
        if (!visited[n] && isBgCandidate(n)) {
          visited[n] = 1
          queue[tail++] = n
        }
      }
      if (y > 0) {
        const n = p - w
        if (!visited[n] && isBgCandidate(n)) {
          visited[n] = 1
          queue[tail++] = n
        }
      }
      if (y < h - 1) {
        const n = p + w
        if (!visited[n] && isBgCandidate(n)) {
          visited[n] = 1
          queue[tail++] = n
        }
      }
    }

    // Smooth anti-aliased fringe feathering (preserves dark stone/obsidian contours while softening outer glows!)
    const fringePasses = isBlackBg ? (opts.blackBgFringePasses ?? 4) : 2
    for (let pass = 0; pass < fringePasses; pass++) {
      const nextRemoved = new Uint8Array(removed)
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const p = y * w + x
          if (removed[p]) continue
          const touchesBg =
            removed[p - 1] || removed[p + 1] || removed[p - w] || removed[p + w]
          if (!touchesBg) continue

          const i = p * 4
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const maxC = Math.max(r, g, b)
          const minC = Math.min(r, g, b)
          const sat = maxC - minC

          if (isWhiteBg) {
            if (minC > 205 && sat < 45) {
              const lum = (r + g + b) / 3
              const keep = Math.max(0, Math.min(1, (246 - lum) / 48))
              data[i + 3] = Math.round(data[i + 3] * keep)
              if (keep < 0.08) nextRemoved[p] = 1
            }
          } else {
            // Luminous colorful glow vs dark stone/obsidian edge
            const isColorfulGlow = sat > 22
            const ceiling = isColorfulGlow ? 94 : 42
            if (maxC < ceiling) {
              const alphaFrac = Math.max(0, Math.min(1, (maxC - 14) / Math.max(18, ceiling - 14)))
              if (alphaFrac <= 0.06) {
                data[i + 3] = 0
                nextRemoved[p] = 1
              } else {
                const inv = 1 / Math.max(0.22, alphaFrac)
                data[i] = Math.min(255, Math.round(r * inv))
                data[i + 1] = Math.min(255, Math.round(g * inv))
                data[i + 2] = Math.min(255, Math.round(b * inv))
                data[i + 3] = Math.round(255 * alphaFrac)
                if (isColorfulGlow || alphaFrac < 0.45) {
                  nextRemoved[p] = 1
                }
              }
            }
          }
        }
      }
      removed.set(nextRemoved)
    }

    // Optional pure-black enclosed cutout clearing (for halos, wings, marble archways)
    if (isBlackBg && opts.clearInteriorBlackThreshold > 0) {
      const thresh = opts.clearInteriorBlackThreshold
      for (let p = 0; p < w * h; p++) {
        const i = p * 4
        if (data[i + 3] === 0) continue
        const maxC = Math.max(data[i], data[i + 1], data[i + 2])
        if (maxC < thresh) {
          data[i + 3] = 0
        }
      }
    }

    ctx.putImageData(imgData, 0, 0)
  }

  // Tight-crop transparent margins with flush bottom edge (0px bottom pad) for Ground Y alignment
  let minX = w
  let minY = h
  let maxX = 0
  let maxY = 0
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    minX = 0
    minY = 0
    maxX = w - 1
    maxY = h - 1
  }

  const sidePad = 4
  const topPad = 4
  const cropX = Math.max(0, minX - sidePad)
  const cropY = Math.max(0, minY - topPad)
  const cropW = Math.min(w - cropX, maxX - minX + 1 + sidePad * 2)
  const cropH = Math.min(h - cropY, maxY - cropY + 1)

  const sprite = document.createElement('canvas')
  sprite.width = cropW
  sprite.height = cropH
  const sCtx = sprite.getContext('2d')!
  sCtx.drawImage(work, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH)

  // Pre-bake solid white silhouette for 60fps hit-flash overlay
  const flashSprite = document.createElement('canvas')
  flashSprite.width = cropW
  flashSprite.height = cropH
  const fCtx = flashSprite.getContext('2d')!
  fCtx.drawImage(sprite, 0, 0)
  fCtx.globalCompositeOperation = 'source-in'
  fCtx.fillStyle = '#ffffff'
  fCtx.fillRect(0, 0, cropW, cropH)

  let freezeSprite: HTMLCanvasElement | undefined
  if (opts.includeFreezeSprite) {
    freezeSprite = document.createElement('canvas')
    freezeSprite.width = cropW
    freezeSprite.height = cropH
    const frCtx = freezeSprite.getContext('2d')!
    frCtx.drawImage(sprite, 0, 0)
    frCtx.globalCompositeOperation = 'source-in'
    frCtx.fillStyle = '#a855f7'
    frCtx.fillRect(0, 0, cropW, cropH)
  }

  return {
    ready: true,
    sprite,
    flashSprite,
    freezeSprite,
    width: cropW,
    height: cropH,
    dataUrl: opts.includeDataUrl ? sprite.toDataURL('image/png') : undefined,
  }
}

/**
 * Prepares panoramic stage background canvas at crisp resolution and gently
 * removes the small corner diamond watermark by blending adjacent foreground texture.
 */
function processBackgroundCanvas(id: BgThemeId, img: HTMLImageElement): ProcessedBackgroundAsset {
  const maxW = 1600
  const scale = Math.min(1, maxW / Math.max(1, img.naturalWidth || 1600))
  const w = Math.max(1, Math.round((img.naturalWidth || 1600) * scale))
  const h = Math.max(1, Math.round((img.naturalHeight || 900) * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, w, h)

  // Heal small bottom-right corner diamond mark using adjacent road/grass texture to its left
  const patchW = Math.round(w * 0.085)
  const patchH = Math.round(h * 0.14)
  const dstX = w - patchW
  const dstY = h - patchH
  const srcX = Math.max(0, dstX - patchW)

  const patch = document.createElement('canvas')
  patch.width = patchW
  patch.height = patchH
  const pCtx = patch.getContext('2d')!
  pCtx.drawImage(canvas, srcX, dstY, patchW, patchH, 0, 0, patchW, patchH)
  pCtx.globalCompositeOperation = 'destination-in'
  const maskGrad = pCtx.createRadialGradient(
    patchW * 0.65,
    patchH * 0.65,
    patchW * 0.22,
    patchW * 0.6,
    patchH * 0.6,
    patchW * 0.72,
  )
  maskGrad.addColorStop(0, 'rgba(0,0,0,1)')
  maskGrad.addColorStop(0.65, 'rgba(0,0,0,0.95)')
  maskGrad.addColorStop(1, 'rgba(0,0,0,0)')
  pCtx.fillStyle = maskGrad
  pCtx.fillRect(0, 0, patchW, patchH)

  ctx.drawImage(patch, dstX, dstY)

  return {
    id,
    ready: true,
    canvas,
    width: w,
    height: h,
  }
}

function processNormalizedSpriteSheet(
  img: HTMLImageElement,
  frameCount = 4,
  includeFreezeSheet = false,
  ghostColors?: [string, string],
): ProcessedSpriteSheetAsset {
  const w = Math.max(frameCount, img.naturalWidth || 1024)
  const h = Math.max(1, img.naturalHeight || 256)

  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  const sCtx = sheet.getContext('2d', { willReadFrequently: true })!
  sCtx.drawImage(img, 0, 0, w, h)

  // Scrub any faint semi-transparent background noise (alpha < 20 -> 0) so zero rectangular artifacts can appear
  const imgData = sCtx.getImageData(0, 0, w, h)
  const px = imgData.data
  for (let i = 3; i < px.length; i += 4) {
    if (px[i] < 20) {
      px[i - 3] = 0
      px[i - 2] = 0
      px[i - 1] = 0
      px[i] = 0
    }
  }
  sCtx.putImageData(imgData, 0, 0)

  const bakeTintedSheet = (color: string): HTMLCanvasElement => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')!
    ctx.drawImage(sheet, 0, 0)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    return c
  }

  const flashSheet = bakeTintedSheet('#ffffff')
  const freezeSheet = includeFreezeSheet ? bakeTintedSheet('#a855f7') : undefined
  const ghostSheetA = ghostColors ? bakeTintedSheet(ghostColors[0]) : undefined
  const ghostSheetB = ghostColors ? bakeTintedSheet(ghostColors[1]) : undefined

  return {
    ready: true,
    sheet,
    flashSheet,
    freezeSheet,
    ghostSheetA,
    ghostSheetB,
    frameCount,
    frameWidth: Math.floor(w / frameCount),
    frameHeight: h,
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  const resolved = src.startsWith('/') ? `${import.meta.env.BASE_URL}${src.slice(1)}` : src
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = resolved
  })
}

export function preloadAllUnitAssets(): Promise<void> {
  if (preloadPromise) return preloadPromise

  const unitJobs = (Object.entries(UNIT_IMAGE_PATHS) as Array<[UnitId, string]>).map(
    async ([unitId, src]) => {
      const img = await loadImage(src)
      if (!img) return
      try {
        const processed = processSpriteCanvas(img, {
          maxDim: 420,
          clearInteriorBlackThreshold: 14,
          includeDataUrl: true,
          blackBgFringePasses: 5,
        })
        unitCache[unitId] = {
          ...processed,
          id: unitId,
          dataUrl: processed.dataUrl ?? '',
        }
        notifyListeners()
      } catch {
        // Fallback to procedural sprite
      }
    },
  )

  const unitSheetJobs = (Object.entries(UNIT_SHEET_PATHS) as Array<[UnitId, string | undefined]>).map(
    async ([unitId, src]) => {
      if (!src) return
      const img = await loadImage(src)
      if (!img) return
      try {
        const frameCount = UNIT_SHEET_FRAMES[unitId] ?? 4
        unitSheetCache[unitId] = processNormalizedSpriteSheet(img, frameCount, false)
        notifyListeners()
      } catch {
        // Fallback to single-frame illustration
      }
    },
  )

  const whaleLayerJobs = [
    loadImage('/assets/units/unit_whale_body.png').then((img) => {
      if (!img) return
      whaleBodyCache = processSpriteCanvas(img, {
        maxDim: 480,
        clearInteriorBlackThreshold: 0,
        includeDataUrl: false,
      })
      notifyListeners()
    }),
    loadImage('/assets/units/unit_whale_halo.png').then((img) => {
      if (!img) return
      whaleHaloCache = processSpriteCanvas(img, {
        maxDim: 320,
        clearInteriorBlackThreshold: 0,
        includeDataUrl: false,
      })
      notifyListeners()
    }),
  ]

  const enemyJobs = (Object.entries(ENEMY_IMAGE_PATHS) as Array<[EnemyId, string]>).map(
    async ([enemyId, src]) => {
      const img = await loadImage(src)
      if (!img) return
      try {
        const isBoss = enemyId.startsWith('boss_')
        const processed = processSpriteCanvas(img, {
          maxDim: isBoss ? 480 : 380,
          clearInteriorBlackThreshold: enemyId === 'boss_void_emperor' ? 6 : isBoss ? 4 : 0,
          includeFreezeSprite: true,
          blackBgFringePasses: 4,
        })
        enemyCache[enemyId] = processed
        notifyListeners()
      } catch {
        // Fallback to procedural sprite
      }
    },
  )

  const enemySheetJobs = (Object.entries(ENEMY_SHEET_PATHS) as Array<[EnemyId, string | undefined]>).map(
    async ([enemyId, src]) => {
      if (!src) return
      const img = await loadImage(src)
      if (!img) return
      try {
        const frameCount = ENEMY_SHEET_FRAMES[enemyId] ?? 4
        const ghostColors: [string, string] | undefined =
          enemyId === 'spiky_hog'
            ? ['#9333ea', '#fb923c']
            : enemyId === 'enemy_fire_imp'
              ? ['#dc2626', '#fb923c']
              : undefined
        enemySheetCache[enemyId] = processNormalizedSpriteSheet(img, frameCount, true, ghostColors)
        notifyListeners()
      } catch {
        // Fallback to single-frame illustration
      }
    },
  )

  const baseJobs = (Object.entries(BASE_IMAGE_PATHS) as Array<[BaseAssetId, string]>).map(
    async ([baseId, src]) => {
      const img = await loadImage(src)
      if (!img) return
      try {
        const processed = processSpriteCanvas(img, {
          maxDim: 520,
          clearInteriorBlackThreshold: baseId === 'sanctuary_upgraded' ? 10 : 0,
          blackBgFringePasses: 4,
        })
        baseCache[baseId] = processed
        notifyListeners()
      } catch {
        // Fallback to procedural base
      }
    },
  )

  const bgJobs = (Object.entries(BG_IMAGE_PATHS) as Array<[BgThemeId, string]>).map(
    async ([themeId, src]) => {
      const img = await loadImage(src)
      if (!img) return
      try {
        bgCache[themeId] = processBackgroundCanvas(themeId, img)
        notifyListeners()
      } catch {
        // Fallback to procedural sky
      }
    },
  )

  const vfxJobs = (Object.entries(VFX_IMAGE_PATHS) as Array<[VfxAssetId, string]>).map(
    async ([vfxId, src]) => {
      const img = await loadImage(src)
      if (!img) return
      vfxCache[vfxId] = img
      notifyListeners()
    },
  )

  preloadPromise = Promise.all([
    ...unitJobs,
    ...unitSheetJobs,
    ...whaleLayerJobs,
    ...enemyJobs,
    ...enemySheetJobs,
    ...baseJobs,
    ...bgJobs,
    ...vfxJobs,
  ]).then(() => {})
  return preloadPromise
}
