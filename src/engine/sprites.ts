import type { EnemyId, UnitId } from '../types/game'
import { getEnemyAsset, getEnemySpriteSheet, getUnitAsset, getUnitSpriteSheet, getVfxAsset, getWhaleLayers } from './unitAssets'

const PING_PONG_4 = [0, 1, 2, 3, 2, 1]

function drawSoftFlare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  rotation = 0,
): void {
  if (alpha <= 0.02 || size <= 1) return
  const flare = getVfxAsset('fx_starlight_flare')
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = Math.min(1, alpha)
  ctx.translate(x, y)
  if (rotation !== 0) ctx.rotate(rotation)
  if (flare) {
    ctx.drawImage(flare, -size * 0.5, -size * 0.5, size, size)
  } else {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.5)
    g.addColorStop(0, 'rgba(255, 251, 235, 0.95)')
    g.addColorStop(0.45, 'rgba(125, 211, 252, 0.4)')
    g.addColorStop(1, 'rgba(125, 211, 252, 0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function getSmoothPingPongFrame(
  time: number,
  fps: number,
  frameCount: number,
): { frameA: number; frameB: number; blend: number } {
  if (fps <= 0 || frameCount <= 1) {
    return { frameA: 0, frameB: 0, blend: 0 }
  }
  const seq = frameCount === 4 ? PING_PONG_4 : Array.from({ length: frameCount }, (_, i) => i)
  const pos = Math.max(0, time) * fps
  const idx = Math.floor(pos)
  const frac = pos - idx
  const frameA = seq[idx % seq.length]
  const frameB = seq[(idx + 1) % seq.length]
  return { frameA, frameB, blend: frac }
}

const EVOLUTION_DISPLAY_HEIGHT: Record<UnitId, number> = {
  water_jelly: 40,     // 일반
  unit_acorn: 38,      // 일반
  unit_firefly: 40,    // 일반
  unit_mushroom: 42,   // 일반
  pebble_shield: 58,   // 레어
  unit_ember: 56,      // 레어
  unit_coral: 56,      // 레어
  lightning_fox: 80,   // 슈퍼레어
  unit_hawk: 78,       // 슈퍼레어
  galaxy_whale: 128,   // 울트라레어
  unit_tortoise: 122,  // 울트라레어
  time_goddess: 156,   // 전설
  unit_dragon: 152,    // 전설
}

// Square cell display size for normalized sprite sheets
const UNIT_SHEET_CELL_SIZE: Partial<Record<UnitId, number>> = {
  water_jelly: 54,
  unit_acorn: 52,
  unit_firefly: 54,
  unit_mushroom: 56,
  pebble_shield: 63,
  unit_ember: 64,
  unit_coral: 64,
  lightning_fox: 102,
  unit_hawk: 94,
  galaxy_whale: 142,
  unit_tortoise: 136,
  time_goddess: 164,
  unit_dragon: 164,
}

const ENEMY_SHEET_CELL_SIZE: Partial<Record<EnemyId, number>> = {
  ink_slime: 78,
  spiky_hog: 102,
  dark_turtle: 132,
  nightmare_bat: 122,
  enemy_crystal_golem: 138,
  enemy_fire_imp: 104,
  enemy_sky_warden: 128,
  boss_cloud_king: 200,
  boss_iron_shell: 214,
  boss_clockwork_golem: 232,
  boss_star_eater: 244,
  boss_void_emperor: 252,
  boss_crystal_lord: 224,
  boss_hydra: 248,
  boss_colossus: 252,
  boss_omega: 264,
}

export const ENEMY_DISPLAY_HEIGHT: Record<EnemyId, number> = {
  ink_slime: 55,
  spiky_hog: 72,
  dark_turtle: 98,
  nightmare_bat: 92,
  enemy_crystal_golem: 104,
  enemy_fire_imp: 74,
  enemy_sky_warden: 96,
  boss_cloud_king: 166,
  boss_iron_shell: 184,
  boss_clockwork_golem: 202,
  boss_star_eater: 212,
  boss_void_emperor: 218,
  boss_crystal_lord: 196,
  boss_hydra: 216,
  boss_colossus: 222,
  boss_omega: 232,
}

export function drawStarShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  points: number,
  outerR: number,
  innerR: number,
  rotation = 0,
): void {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const angle = rotation + (i * Math.PI) / points - Math.PI / 2
    const x = cx + Math.cos(angle) * r
    const y = cy + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

export function drawCuteFace(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  mood: 'happy' | 'determined' | 'royal' = 'happy',
): void {
  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 130, 165, 0.55)'
  ctx.beginPath()
  ctx.ellipse(cx - 7 * scale, cy + 3 * scale, 3.2 * scale, 2.0 * scale, 0, 0, Math.PI * 2)
  ctx.ellipse(cx + 9 * scale, cy + 3 * scale, 3.2 * scale, 2.0 * scale, 0, 0, Math.PI * 2)
  ctx.fill()

  // Eyes (facing slightly right toward enemies)
  ctx.fillStyle = '#1b1d36'
  ctx.beginPath()
  ctx.ellipse(cx - 3.5 * scale, cy - 0.5 * scale, 2.3 * scale, 2.9 * scale, 0, 0, Math.PI * 2)
  ctx.ellipse(cx + 6.0 * scale, cy - 0.5 * scale, 2.3 * scale, 2.9 * scale, 0, 0, Math.PI * 2)
  ctx.fill()

  // Eye sparkles
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(cx - 2.8 * scale, cy - 1.5 * scale, 1.0 * scale, 0, Math.PI * 2)
  ctx.arc(cx + 6.7 * scale, cy - 1.5 * scale, 1.0 * scale, 0, Math.PI * 2)
  ctx.fill()

  if (mood === 'determined') {
    ctx.strokeStyle = '#1b1d36'
    ctx.lineWidth = Math.max(1.2, 1.4 * scale)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx - 6.2 * scale, cy - 4.2 * scale)
    ctx.lineTo(cx - 1.2 * scale, cy - 3.0 * scale)
    ctx.moveTo(cx + 8.8 * scale, cy - 4.2 * scale)
    ctx.lineTo(cx + 3.8 * scale, cy - 3.0 * scale)
    ctx.stroke()
  }

  // Tiny smile
  ctx.strokeStyle = mood === 'royal' ? '#6d2856' : '#1b1d36'
  ctx.lineWidth = Math.max(1.1, 1.3 * scale)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx + 1.2 * scale, cy + 2.5 * scale, 2.1 * scale, 0.15 * Math.PI, 0.85 * Math.PI)
  ctx.stroke()
}

export function drawUnitSprite(
  ctx: CanvasRenderingContext2D,
  unitId: UnitId,
  x: number,
  y: number,
  radius: number,
  time: number,
  attackAnim = 0,
  hitFlash = 0,
  isPortrait = false,
  isMoving = true,
): void {
  const isRangedMagic =
    unitId === 'unit_firefly' ||
    unitId === 'lightning_fox' ||
    unitId === 'unit_hawk' ||
    unitId === 'galaxy_whale' ||
    unitId === 'unit_tortoise' ||
    unitId === 'time_goddess' ||
    unitId === 'unit_dragon'
  const isHighTier =
    unitId === 'galaxy_whale' ||
    unitId === 'unit_tortoise' ||
    unitId === 'time_goddess' ||
    unitId === 'unit_dragon' ||
    unitId === 'lightning_fox' ||
    unitId === 'unit_hawk'

  // 1. Prefer normalized 8-frame continuous sprite sheet animation on the battlefield!
  const sheetAsset = !isPortrait ? getUnitSpriteSheet(unitId) : null
  if (sheetAsset?.ready) {
    ctx.save()
    ctx.translate(x, y)

    const cellSize = UNIT_SHEET_CELL_SIZE[unitId] ?? EVOLUTION_DISPLAY_HEIGHT[unitId]
    const isHoverUnit =
      unitId === 'unit_firefly' ||
      unitId === 'galaxy_whale' ||
      unitId === 'time_goddess' ||
      unitId === 'unit_hawk' ||
      unitId === 'unit_dragon'
    const fps =
      unitId === 'lightning_fox' || unitId === 'unit_acorn'
        ? isMoving
          ? 12
          : 6
        : unitId === 'unit_firefly'
          ? isMoving
            ? 12
            : 9
          : unitId === 'unit_mushroom'
            ? isMoving
              ? 10
              : 5
            : unitId === 'unit_coral'
              ? isMoving
                ? 8
                : 4.5
              : unitId === 'unit_hawk'
                ? isMoving
                  ? 11
                  : 8
                : unitId === 'unit_dragon'
                  ? isMoving
                    ? 9.5
                    : 7.5
                  : unitId === 'pebble_shield' || unitId === 'unit_ember'
                    ? isMoving
                      ? 8.5
                      : 0
                    : unitId === 'unit_tortoise'
                      ? isMoving
                        ? 8
                        : 4.5
                      : unitId === 'time_goddess'
                        ? isMoving
                          ? 8
                          : 6.5
                        : isMoving
                          ? 8
                          : 5

    // Smooth ping-pong + sub-frame blend (planted stance Frame 1 when shielder stops to guard/strike)
    const sample =
      fps > 0
        ? getSmoothPingPongFrame(time, fps, sheetAsset.frameCount)
        : { frameA: 1, frameB: 1, blend: 0 }
    let frameIdx = sample.frameA

    // Crisp attack lunge / ranged recoil without artificial whole-body running wobble
    const atkImpulse = attackAnim > 0 ? Math.pow(attackAnim, 0.55) * Math.sin(attackAnim * Math.PI) : 0
    let offsetX = 0
    let offsetY = 0
    let tiltRad = 0
    let scaleX = 1
    let scaleY = 1

    if (unitId === 'water_jelly') {
      // Sync 8-frame bounce poses with real parabolic jump arc + landing squash!
      const cycle = ((time * (isMoving ? 1.35 : 0.85)) % 1 + 1) % 1
      if (sheetAsset.frameCount >= 8) {
        // Frames 0-1: squash/crouch on ground, 2-5: stretch/airborne, 6-7: landing cushion
        if (cycle < 0.14) frameIdx = 1
        else if (cycle < 0.28) frameIdx = 2
        else if (cycle < 0.44) frameIdx = 3
        else if (cycle < 0.56) frameIdx = 4
        else if (cycle < 0.72) frameIdx = 5
        else if (cycle < 0.86) frameIdx = 6
        else frameIdx = 7
      }
      if (cycle < 0.65) {
        const air = Math.sin((cycle / 0.65) * Math.PI)
        offsetY = -air * (isMoving ? 24 : 9)
        scaleX = 1 - air * 0.11
        scaleY = 1 + air * 0.14
      } else {
        const land = Math.sin(((cycle - 0.65) / 0.35) * Math.PI)
        offsetY = 0
        scaleX = 1 + land * 0.18
        scaleY = 1 - land * 0.14
      }
    } else if (unitId === 'unit_acorn') {
      // [N 새싹 도토리] 데굴데굴 통통 구르는 활기찬 돌진 모션
      if (isMoving) {
        const hop = Math.abs(Math.sin(time * 9.5))
        offsetY = -hop * 7
        tiltRad = Math.sin(time * 9.5) * ((7 * Math.PI) / 180)
        scaleX = 1 + (1 - hop) * 0.08
        scaleY = 1 - (1 - hop) * 0.06
      }
    } else if (isHoverUnit) {
      const hoverBase =
        unitId === 'galaxy_whale'
          ? -24
          : unitId === 'unit_hawk'
            ? -22
            : unitId === 'unit_dragon'
              ? -18
              : -14
      offsetY = hoverBase + Math.sin(time * (unitId === 'unit_hawk' ? 3.8 : 2.6)) * 7
      tiltRad = Math.sin(time * 1.9) * ((2.2 * Math.PI) / 180)
    }

    if (atkImpulse > 0) {
      if (isRangedMagic) {
        offsetX = -atkImpulse * 14
        tiltRad -= atkImpulse * ((8 * Math.PI) / 180)
        scaleX *= 1 + atkImpulse * 0.06
        scaleY *= 1 - atkImpulse * 0.04
      } else {
        offsetX = atkImpulse * (unitId === 'water_jelly' || unitId === 'unit_acorn' ? 28 : 24)
        tiltRad += atkImpulse * ((9 * Math.PI) / 180)
        scaleX *= 1 + atkImpulse * 0.13
        scaleY *= 1 - atkImpulse * 0.08
      }
    } else if (!isMoving && (unitId === 'pebble_shield' || unitId === 'unit_ember')) {
      // Subtle grounded breathing when braced
      scaleY = 1 + Math.sin(time * 3.5) * 0.02
      scaleX = 1 - Math.sin(time * 3.5) * 0.015
    }

    ctx.translate(offsetX, offsetY)
    ctx.rotate(tiltRad)
    ctx.scale(scaleX, scaleY)

    if (isHighTier) {
      const auraR = cellSize * (unitId === 'time_goddess' || unitId === 'unit_dragon' ? 0.6 : 0.54)
      const auraCy = -cellSize * 0.48
      const aura = ctx.createRadialGradient(0, auraCy, auraR * 0.14, 0, auraCy, auraR)
      if (unitId === 'time_goddess') {
        aura.addColorStop(0, 'rgba(255, 245, 196, 0.56)')
        aura.addColorStop(0.52, 'rgba(251, 191, 36, 0.26)')
        aura.addColorStop(1, 'rgba(244, 114, 182, 0)')
      } else if (unitId === 'unit_dragon') {
        aura.addColorStop(0, 'rgba(254, 215, 170, 0.54)')
        aura.addColorStop(0.52, 'rgba(239, 68, 68, 0.28)')
        aura.addColorStop(1, 'rgba(249, 115, 22, 0)')
      } else if (unitId === 'galaxy_whale') {
        aura.addColorStop(0, 'rgba(96, 165, 250, 0.5)')
        aura.addColorStop(0.58, 'rgba(167, 139, 250, 0.24)')
        aura.addColorStop(1, 'rgba(56, 189, 248, 0)')
      } else if (unitId === 'unit_tortoise') {
        aura.addColorStop(0, 'rgba(167, 243, 208, 0.48)')
        aura.addColorStop(0.58, 'rgba(250, 204, 21, 0.22)')
        aura.addColorStop(1, 'rgba(16, 185, 129, 0)')
      } else if (unitId === 'unit_hawk') {
        aura.addColorStop(0, 'rgba(110, 231, 183, 0.34)')
        aura.addColorStop(1, 'rgba(52, 211, 153, 0)')
      } else {
        aura.addColorStop(0, 'rgba(251, 191, 36, 0.34)')
        aura.addColorStop(1, 'rgba(56, 189, 248, 0)')
      }
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(0, auraCy, auraR, 0, Math.PI * 2)
      ctx.fill()
    }

    // [LEGEND] 크로노아: 고퀄리티 황금 시계 마법진 텍스처 회전 (lighter 가산 발광)
    if (unitId === 'time_goddess') {
      const chronoTex = getVfxAsset('fx_chrono_circle')
      if (chronoTex) {
        const haloCy = -cellSize * 0.56
        const haloSize = cellSize * 0.98
        ctx.save()
        ctx.translate(0, haloCy)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.72 + Math.sin(time * 2.5) * 0.1
        ctx.rotate(time * 0.42)
        ctx.drawImage(chronoTex, -haloSize * 0.5, -haloSize * 0.5, haloSize, haloSize)
        ctx.restore()
      }
    }

    // [USR] 루나 웨일: 꼬리 뒤로 흐르는 성운 별가루 입자
    if (unitId === 'galaxy_whale') {
      for (let i = 0; i < 5; i++) {
        const phase = (time * 0.85 + i * 0.2) % 1
        const sx = -cellSize * 0.18 - phase * cellSize * 0.42
        const sy = -cellSize * 0.42 + Math.sin(time * 4 + i * 1.7) * 10
        const sa = Math.sin(phase * Math.PI) * 0.85
        ctx.fillStyle = i % 2 === 0 ? `rgba(125, 211, 252, ${sa})` : `rgba(253, 224, 71, ${sa})`
        drawStarShape(ctx, sx, sy, 4, 4.5 - phase * 2, 1.8, time * 2 + i)
        ctx.fill()
      }
    }

    // [LR] 이그니스 드래곤: 날개 주변에 피어오르는 불꽃 엠버
    if (unitId === 'unit_dragon') {
      for (let i = 0; i < 4; i++) {
        const phase = (time * 1.1 + i * 0.25) % 1
        const ex = -cellSize * 0.14 - phase * cellSize * 0.34
        const ey = -cellSize * 0.35 - phase * cellSize * 0.28 + Math.sin(time * 5 + i * 1.6) * 8
        const ea = Math.sin(phase * Math.PI) * 0.85
        ctx.fillStyle = i % 2 === 0 ? `rgba(251, 146, 60, ${ea})` : `rgba(253, 224, 71, ${ea})`
        ctx.beginPath()
        ctx.arc(ex, ey, 3.6 - phase * 1.8, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const sx = frameIdx * sheetAsset.frameWidth
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(
      sheetAsset.sheet,
      sx,
      0,
      sheetAsset.frameWidth,
      sheetAsset.frameHeight,
      -cellSize * 0.5,
      -cellSize,
      cellSize,
      cellSize,
    )

    if (hitFlash > 0.05) {
      ctx.save()
      ctx.globalAlpha = Math.min(0.88, hitFlash * 0.9)
      ctx.drawImage(
        sheetAsset.flashSheet,
        sx,
        0,
        sheetAsset.frameWidth,
        sheetAsset.frameHeight,
        -cellSize * 0.5,
        -cellSize,
        cellSize,
        cellSize,
      )
      ctx.restore()
    }

    // Foreground orbiting soft starlight lens flares for LEGEND Chronoa & Ignis Dragon
    if (unitId === 'time_goddess' || unitId === 'unit_dragon') {
      for (let i = 0; i < 4; i++) {
        const a = time * 2.1 + (i * Math.PI * 2) / 4
        const ox = Math.cos(a) * cellSize * 0.42
        const oy = -cellSize * 0.48 + Math.sin(a) * cellSize * 0.14
        const fSize = 18 + Math.sin(time * 4 + i * 1.5) * 4
        drawSoftFlare(ctx, ox, oy, fSize, 0.62, a * 0.5)
      }
    }

    ctx.restore()
    return
  }

  // 2. Single-frame high-res illustration (for portraits & units not yet on 4-frame sheet)
  const asset = getUnitAsset(unitId)
  if (asset?.ready) {
    ctx.save()
    ctx.translate(x, y)

    const isHoverUnit =
      unitId === 'galaxy_whale' ||
      unitId === 'time_goddess' ||
      unitId === 'unit_hawk' ||
      unitId === 'unit_dragon'
    const isRunner = unitId === 'lightning_fox' || unitId === 'unit_acorn'
    const isJumper = unitId === 'water_jelly'
    const isHeavyWalker =
      unitId === 'pebble_shield' || unitId === 'unit_ember' || unitId === 'unit_tortoise'

    // Target height follows Evolution Tier hierarchy (or portrait fit)
    const targetH = isPortrait ? radius * 2.85 : EVOLUTION_DISPLAY_HEIGHT[unitId]
    const aspect = asset.width / Math.max(1, asset.height)
    const drawH = targetH
    const drawW = drawH * aspect

    let offsetY = 0
    let tiltRad = 0
    let scaleX = 1
    let scaleY = 1

    if (isPortrait) {
      offsetY = Math.sin(time * 2.5) * 2
    } else if (isRunner) {
      const deg8 = (8 * Math.PI) / 180
      if (isMoving) {
        const stride = time * 13.5
        tiltRad = Math.sin(stride) * deg8
        const stretch = Math.cos(stride)
        scaleX = 1 + stretch * 0.08
        scaleY = 1 - stretch * 0.055
      } else {
        scaleX = 1 + Math.sin(time * 4.5) * 0.025
        scaleY = 1 - Math.sin(time * 4.5) * 0.02
      }
      offsetY = 0
    } else if (isJumper) {
      const cycle = ((time * (isMoving ? 1.55 : 0.95)) % 1 + 1) % 1
      if (cycle < 0.65) {
        const air = Math.sin((cycle / 0.65) * Math.PI)
        offsetY = -air * (isMoving ? 22 : 10)
        scaleX = 1 - air * 0.13
        scaleY = 1 + air * 0.17
      } else {
        const land = Math.sin(((cycle - 0.65) / 0.35) * Math.PI)
        offsetY = 0
        scaleX = 1 + land * 0.21
        scaleY = 1 - land * 0.17
      }
    } else if (isHeavyWalker) {
      const deg4 = (4 * Math.PI) / 180
      if (isMoving) {
        const step = time * 5.6
        tiltRad = Math.sin(step) * deg4
        const weight = Math.abs(Math.cos(step))
        scaleX = 1 + weight * 0.035
        scaleY = 1 - weight * 0.04
      } else {
        tiltRad = Math.sin(time * 2.2) * ((1.2 * Math.PI) / 180)
      }
      offsetY = 0
    } else if (isHoverUnit) {
      const hoverBase = unitId === 'galaxy_whale' ? -30 : -18
      offsetY = hoverBase + Math.sin(time * 2.5) * 7.5
      tiltRad = Math.sin(time * 1.9) * ((2 * Math.PI) / 180)
    }

    const atkImpulse = attackAnim > 0 ? Math.pow(attackAnim, 0.6) * Math.sin(attackAnim * Math.PI) : 0
    let offsetX = 0
    if (!isPortrait && atkImpulse > 0) {
      if (isRangedMagic) {
        offsetX = -atkImpulse * (unitId === 'lightning_fox' ? 13 : 11)
        tiltRad -= atkImpulse * ((unitId === 'lightning_fox' ? 9 : 6.5) * Math.PI) / 180
        scaleX *= 1 + atkImpulse * 0.05
        scaleY *= 1 - atkImpulse * 0.03
      } else {
        offsetX = atkImpulse * (unitId === 'water_jelly' ? 26 : 22)
        tiltRad += atkImpulse * ((9 * Math.PI) / 180)
        scaleX *= 1 + atkImpulse * 0.12
        scaleY *= 1 - atkImpulse * 0.08
      }
    }

    ctx.translate(offsetX, offsetY)
    ctx.rotate(tiltRad)
    ctx.scale(scaleX, scaleY)

    if (!isPortrait && isHighTier) {
      const auraR = Math.max(drawW, drawH) * 0.56
      const auraCy = -drawH * 0.5
      const aura = ctx.createRadialGradient(0, auraCy, auraR * 0.15, 0, auraCy, auraR)
      if (unitId === 'time_goddess') {
        aura.addColorStop(0, 'rgba(255, 245, 196, 0.58)')
        aura.addColorStop(0.55, 'rgba(251, 191, 36, 0.25)')
        aura.addColorStop(1, 'rgba(244, 114, 182, 0)')
      } else if (unitId === 'galaxy_whale') {
        aura.addColorStop(0, 'rgba(96, 165, 250, 0.48)')
        aura.addColorStop(0.6, 'rgba(250, 204, 21, 0.2)')
        aura.addColorStop(1, 'rgba(56, 189, 248, 0)')
      } else {
        aura.addColorStop(0, 'rgba(251, 191, 36, 0.34)')
        aura.addColorStop(1, 'rgba(56, 189, 248, 0)')
      }
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(0, auraCy, auraR, 0, Math.PI * 2)
      ctx.fill()
    }

    if (unitId === 'galaxy_whale' && !isPortrait) {
      const whaleLayers = getWhaleLayers()
      const whaleBody = whaleLayers.body
      const whaleHalo = whaleLayers.halo
      const bodySprite = whaleBody?.ready ? whaleBody.sprite : asset.sprite
      const bodyFlash = whaleBody?.ready ? whaleBody.flashSprite : asset.flashSprite
      const bW = whaleBody?.ready ? drawH * (whaleBody.width / Math.max(1, whaleBody.height)) : drawW

      // Graceful 60fps swimming wave & organic stretch (no awkward wing flapping)
      const swimStretch = Math.sin(time * 5.2) * 0.025
      ctx.save()
      ctx.scale(1 + swimStretch, 1 - swimStretch)

      // Trailing soft starlight motes behind tail (lighter blending)
      for (let i = 0; i < 5; i++) {
        const phase = (time * 0.85 + i * 0.2) % 1
        const sx = -bW * 0.22 - phase * bW * 0.42
        const sy = -drawH * 0.44 + Math.sin(time * 4.2 + i * 1.7) * 9
        const sa = Math.sin(phase * Math.PI) * 0.65
        drawSoftFlare(ctx, sx, sy, 16 - phase * 6, sa, time + i)
      }

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(bodySprite, -bW * 0.5, -drawH, bW, drawH)

      if (hitFlash > 0.05) {
        ctx.save()
        ctx.globalAlpha = Math.min(0.88, hitFlash * 0.9)
        ctx.drawImage(bodyFlash, -bW * 0.5, -drawH, bW, drawH)
        ctx.restore()
      }
      ctx.restore()

      // Independently animated Golden Celestial Astrolabe Halo above Luna Whale's head!
      const haloX = bW * 0.06 + Math.sin(time * 2.4) * 5
      const haloY = -drawH * 0.96 + Math.sin(time * 3.6 + 0.9) * 6.5
      ctx.save()
      ctx.translate(haloX, haloY)

      // Soft golden astral glow behind the astrolabe
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const hGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, drawH * 0.34)
      hGlow.addColorStop(0, 'rgba(253, 224, 71, 0.36)')
      hGlow.addColorStop(1, 'rgba(253, 224, 71, 0)')
      ctx.fillStyle = hGlow
      ctx.beginPath()
      ctx.arc(0, 0, drawH * 0.34, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // 3D precession wobble on the golden astrolabe sprite itself
      const haloScaleX = 0.93 + Math.cos(time * 2.8) * 0.09
      const haloTilt = Math.sin(time * 2.0) * 0.14
      ctx.rotate(haloTilt)
      ctx.scale(haloScaleX, 1)

      if (whaleHalo?.ready) {
        const haloSize = drawH * 0.62
        ctx.drawImage(whaleHalo.sprite, -haloSize * 0.5, -haloSize * 0.5, haloSize, haloSize)
      }

      // Soft lens-flare glints orbiting the astrolabe
      for (let i = 0; i < 3; i++) {
        const a = time * 2.4 + (i * Math.PI * 2) / 3
        const ox = Math.cos(a) * drawH * 0.32
        const oy = Math.sin(a) * drawH * 0.12
        drawSoftFlare(ctx, ox, oy, i === 0 ? 18 : 13, 0.72, a * 0.5)
      }
      ctx.restore()

      ctx.restore()
      return
    }

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(asset.sprite, -drawW * 0.5, -drawH, drawW, drawH)

    if (hitFlash > 0.05) {
      ctx.save()
      ctx.globalAlpha = Math.min(0.88, hitFlash * 0.9)
      ctx.drawImage(asset.flashSprite, -drawW * 0.5, -drawH, drawW, drawH)
      ctx.restore()
    }

    ctx.restore()
    return
  }

  ctx.save()
  ctx.translate(x, y)

  const bob = Math.sin(time * (unitId === 'water_jelly' ? 6.5 : 3.6)) * (isPortrait ? 2 : 3.2)
  const lunge = attackAnim > 0 ? Math.sin(attackAnim * Math.PI) * (radius * 0.34) : 0

  if (unitId === 'water_jelly') {
    const squashX = 1 + Math.sin(time * 6.5) * 0.06 + (attackAnim > 0 ? 0.14 : 0)
    const squashY = 1 - Math.sin(time * 6.5) * 0.06 - (attackAnim > 0 ? 0.1 : 0)
    ctx.translate(lunge, -radius * 0.85 + bob * 0.7)
    ctx.scale(squashX, squashY)

    // Soft aqua glow
    const glow = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.35)
    glow.addColorStop(0, 'rgba(125, 211, 252, 0.38)')
    glow.addColorStop(1, 'rgba(125, 211, 252, 0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(0, 0, radius * 1.35, 0, Math.PI * 2)
    ctx.fill()

    // Droplet body
    const bodyGrad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.35, radius * 0.1, 0, 0, radius * 1.15)
    bodyGrad.addColorStop(0, '#e0f7ff')
    bodyGrad.addColorStop(0.55, '#7dd3fc')
    bodyGrad.addColorStop(1, '#38bdf8')
    ctx.fillStyle = hitFlash > 0.2 ? '#ffffff' : bodyGrad
    ctx.beginPath()
    ctx.moveTo(0, -radius * 1.15)
    ctx.bezierCurveTo(radius * 0.85, -radius * 0.5, radius * 1.1, radius * 0.35, radius * 0.85, radius * 0.78)
    ctx.quadraticCurveTo(0, radius * 1.05, -radius * 0.85, radius * 0.78)
    ctx.bezierCurveTo(-radius * 1.1, radius * 0.35, -radius * 0.85, -radius * 0.5, 0, -radius * 1.15)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#0ea5e9'
    ctx.lineWidth = 2
    ctx.stroke()

    // Glossy water highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)'
    ctx.beginPath()
    ctx.ellipse(-radius * 0.34, -radius * 0.25, radius * 0.22, radius * 0.13, -0.5, 0, Math.PI * 2)
    ctx.fill()

    // Little dewdrop antenna
    ctx.fillStyle = '#bae6fd'
    ctx.beginPath()
    ctx.arc(0, -radius * 1.28, radius * 0.16, 0, Math.PI * 2)
    ctx.fill()

    drawCuteFace(ctx, 0, radius * 0.15, radius / 22, 'happy')
  } else if (unitId === 'pebble_shield') {
    ctx.translate(lunge * 0.7, -radius * 0.9 + Math.abs(bob) * -0.4)

    // Subtle emerald aura
    const aura = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius * 1.45)
    aura.addColorStop(0, 'rgba(110, 231, 183, 0.32)')
    aura.addColorStop(1, 'rgba(110, 231, 183, 0)')
    ctx.fillStyle = aura
    ctx.beginPath()
    ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2)
    ctx.fill()

    // Round river-stone body
    const rockGrad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.3, radius * 0.1, 0, 0, radius * 1.1)
    rockGrad.addColorStop(0, '#cbd5e1')
    rockGrad.addColorStop(0.65, '#94a3b8')
    rockGrad.addColorStop(1, '#64748b')
    ctx.fillStyle = hitFlash > 0.2 ? '#ffffff' : rockGrad
    ctx.beginPath()
    ctx.ellipse(0, radius * 0.08, radius * 0.96, radius * 0.88, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#475569'
    ctx.lineWidth = 2.4
    ctx.stroke()

    // Fluffy Moss Hat
    ctx.fillStyle = '#22c55e'
    ctx.beginPath()
    ctx.arc(-radius * 0.42, -radius * 0.56, radius * 0.36, 0, Math.PI * 2)
    ctx.arc(0, -radius * 0.7, radius * 0.44, 0, Math.PI * 2)
    ctx.arc(radius * 0.42, -radius * 0.54, radius * 0.35, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#4ade80'
    ctx.beginPath()
    ctx.arc(-radius * 0.14, -radius * 0.74, radius * 0.24, 0, Math.PI * 2)
    ctx.arc(radius * 0.25, -radius * 0.62, radius * 0.18, 0, Math.PI * 2)
    ctx.fill()

    // Sprout flower on moss hat
    ctx.strokeStyle = '#15803d'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, -radius * 1.05)
    ctx.quadraticCurveTo(radius * 0.12, -radius * 1.32, radius * 0.2, -radius * 1.38)
    ctx.stroke()
    ctx.fillStyle = '#fde047'
    ctx.beginPath()
    ctx.arc(radius * 0.22, -radius * 1.42, radius * 0.13, 0, Math.PI * 2)
    ctx.fill()

    drawCuteFace(ctx, -radius * 0.08, radius * 0.05, radius / 26, 'determined')

    // Heavy Rune Shield in front (right side)
    ctx.save()
    ctx.translate(radius * 0.78 + lunge * 0.25, radius * 0.12)
    const shieldGrad = ctx.createLinearGradient(0, -radius * 0.7, 0, radius * 0.7)
    shieldGrad.addColorStop(0, '#f8fafc')
    shieldGrad.addColorStop(0.5, '#94a3b8')
    shieldGrad.addColorStop(1, '#475569')
    ctx.fillStyle = shieldGrad
    ctx.beginPath()
    ctx.roundRect(-radius * 0.26, -radius * 0.68, radius * 0.52, radius * 1.32, radius * 0.22)
    ctx.fill()
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 2.6
    ctx.stroke()
    // Emerald rune crystal in shield center
    ctx.fillStyle = '#34d399'
    drawStarShape(ctx, 0, 0, 4, radius * 0.22, radius * 0.1, Math.PI / 4)
    ctx.fill()
    ctx.restore()
  } else if (unitId === 'lightning_fox') {
    ctx.translate(lunge * 0.6, -radius * 0.95 + bob)

    // Golden electric aura ring
    const aura = ctx.createRadialGradient(0, 0, radius * 0.35, 0, 0, radius * 1.65)
    aura.addColorStop(0, 'rgba(251, 191, 36, 0.42)')
    aura.addColorStop(0.65, 'rgba(56, 189, 248, 0.2)')
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)')
    ctx.fillStyle = aura
    ctx.beginPath()
    ctx.arc(0, 0, radius * 1.65, 0, Math.PI * 2)
    ctx.fill()

    // Lightning fluffy tail (left side)
    ctx.save()
    ctx.rotate(Math.sin(time * 7) * 0.14)
    ctx.fillStyle = '#fde047'
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-radius * 0.55, radius * 0.35)
    ctx.lineTo(-radius * 1.25, radius * 0.05)
    ctx.lineTo(-radius * 0.98, -radius * 0.16)
    ctx.lineTo(-radius * 1.45, -radius * 0.55)
    ctx.lineTo(-radius * 0.7, -radius * 0.3)
    ctx.lineTo(-radius * 0.88, -radius * 0.05)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()

    // Flowing Golden Cape
    const capeWave = Math.sin(time * 8) * radius * 0.12
    const capeGrad = ctx.createLinearGradient(-radius, -radius * 0.2, radius * 0.4, radius * 0.9)
    capeGrad.addColorStop(0, '#f59e0b')
    capeGrad.addColorStop(0.5, '#fbbf24')
    capeGrad.addColorStop(1, '#fef08a')
    ctx.fillStyle = capeGrad
    ctx.beginPath()
    ctx.moveTo(-radius * 0.25, -radius * 0.1)
    ctx.quadraticCurveTo(-radius * 1.05, radius * 0.3 + capeWave, -radius * 0.82, radius * 0.85)
    ctx.lineTo(radius * 0.45, radius * 0.78)
    ctx.quadraticCurveTo(radius * 0.55, radius * 0.15, radius * 0.28, -radius * 0.1)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#b45309'
    ctx.lineWidth = 2
    ctx.stroke()

    // Fox Head
    const headGrad = ctx.createRadialGradient(-radius * 0.15, -radius * 0.4, radius * 0.1, 0, -radius * 0.2, radius * 0.8)
    headGrad.addColorStop(0, '#fffbeb')
    headGrad.addColorStop(0.7, '#fde68a')
    headGrad.addColorStop(1, '#f59e0b')
    ctx.fillStyle = hitFlash > 0.2 ? '#ffffff' : headGrad
    ctx.beginPath()
    ctx.ellipse(0, -radius * 0.22, radius * 0.68, radius * 0.62, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#d97706'
    ctx.lineWidth = 2
    ctx.stroke()

    // Cute Pointed Fox Ears
    const drawEar = (dir: number) => {
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.moveTo(dir * radius * 0.22, -radius * 0.68)
      ctx.lineTo(dir * radius * 0.68, -radius * 1.28)
      ctx.lineTo(dir * radius * 0.62, -radius * 0.46)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#fff7ed'
      ctx.beginPath()
      ctx.moveTo(dir * radius * 0.34, -radius * 0.7)
      ctx.lineTo(dir * radius * 0.58, -radius * 1.05)
      ctx.lineTo(dir * radius * 0.54, -radius * 0.56)
      ctx.closePath()
      ctx.fill()
    }
    drawEar(-1)
    drawEar(1)

    // Gold Clasp Gem on Cape
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.arc(radius * 0.16, radius * 0.28, radius * 0.16, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fef08a'
    ctx.lineWidth = 2
    ctx.stroke()

    drawCuteFace(ctx, 0, -radius * 0.18, radius / 30, 'determined')

    // Orbiting spark motes
    for (let i = 0; i < 3; i++) {
      const a = time * 4.5 + (i * Math.PI * 2) / 3
      const sx = Math.cos(a) * radius * 1.1
      const sy = Math.sin(a) * radius * 0.55 - radius * 0.15
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#38bdf8'
      drawStarShape(ctx, sx, sy, 4, radius * 0.16, radius * 0.06, a)
      ctx.fill()
    }
  } else if (unitId === 'galaxy_whale') {
    const floatY = Math.sin(time * 2.5) * (isPortrait ? 3 : 7)
    ctx.translate(lunge * 0.45, -radius * 0.92 + floatY)

    // Radiant Cosmic Nebula & Gold Halo Aura
    const cosmicAura = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius * 1.55)
    cosmicAura.addColorStop(0, 'rgba(96, 165, 250, 0.45)')
    cosmicAura.addColorStop(0.55, 'rgba(250, 204, 21, 0.24)')
    cosmicAura.addColorStop(1, 'rgba(56, 189, 248, 0)')
    ctx.fillStyle = cosmicAura
    ctx.beginPath()
    ctx.arc(0, 0, radius * 1.55, 0, Math.PI * 2)
    ctx.fill()

    // Golden Sacred Ring behind whale
    ctx.save()
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)'
    ctx.lineWidth = 2.5
    ctx.setLineDash([8, 6])
    ctx.beginPath()
    ctx.ellipse(0, radius * 0.58, radius * 1.15, radius * 0.28, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()

    // Whale Tail Fin (animated swim)
    const tailWag = Math.sin(time * 4.2) * 0.16
    ctx.save()
    ctx.translate(-radius * 0.92, radius * 0.08)
    ctx.rotate(tailWag)
    const tailGrad = ctx.createLinearGradient(-radius * 0.55, -radius * 0.5, 0, radius * 0.5)
    tailGrad.addColorStop(0, '#38bdf8')
    tailGrad.addColorStop(0.5, '#3b82f6')
    tailGrad.addColorStop(1, '#312e81')
    ctx.fillStyle = tailGrad
    ctx.beginPath()
    ctx.moveTo(radius * 0.1, 0)
    ctx.quadraticCurveTo(-radius * 0.42, -radius * 0.62, -radius * 0.62, -radius * 0.46)
    ctx.quadraticCurveTo(-radius * 0.28, -radius * 0.08, -radius * 0.25, 0)
    ctx.quadraticCurveTo(-radius * 0.32, radius * 0.12, -radius * 0.58, radius * 0.48)
    ctx.quadraticCurveTo(-radius * 0.32, radius * 0.58, radius * 0.1, radius * 0.12)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#fde047'
    ctx.lineWidth = 2.2
    ctx.stroke()
    ctx.restore()

    // Giant Galaxy Whale Body
    const whaleGrad = ctx.createLinearGradient(-radius, -radius * 0.7, radius, radius * 0.7)
    whaleGrad.addColorStop(0, '#1e3a8a')
    whaleGrad.addColorStop(0.45, '#2563eb')
    whaleGrad.addColorStop(0.78, '#6366f1')
    whaleGrad.addColorStop(1, '#38bdf8')
    ctx.fillStyle = hitFlash > 0.2 ? '#ffffff' : whaleGrad
    ctx.beginPath()
    ctx.moveTo(-radius * 0.92, radius * 0.12)
    ctx.bezierCurveTo(-radius * 0.78, -radius * 0.78, radius * 0.48, -radius * 0.88, radius * 0.98, -radius * 0.18)
    ctx.bezierCurveTo(radius * 1.15, radius * 0.18, radius * 0.88, radius * 0.62, radius * 0.2, radius * 0.64)
    ctx.bezierCurveTo(-radius * 0.4, radius * 0.64, -radius * 0.8, radius * 0.35, -radius * 0.92, radius * 0.12)
    ctx.closePath()
    ctx.fill()

    // Starlight cream belly stripe
    ctx.fillStyle = 'rgba(224, 242, 254, 0.85)'
    ctx.beginPath()
    ctx.ellipse(radius * 0.22, radius * 0.42, radius * 0.62, radius * 0.2, -0.05, 0, Math.PI)
    ctx.fill()

    // Golden filigree outline
    ctx.strokeStyle = '#fde047'
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.moveTo(-radius * 0.92, radius * 0.12)
    ctx.bezierCurveTo(-radius * 0.78, -radius * 0.78, radius * 0.48, -radius * 0.88, radius * 0.98, -radius * 0.18)
    ctx.bezierCurveTo(radius * 1.15, radius * 0.18, radius * 0.88, radius * 0.62, radius * 0.2, radius * 0.64)
    ctx.bezierCurveTo(-radius * 0.4, radius * 0.64, -radius * 0.8, radius * 0.35, -radius * 0.92, radius * 0.12)
    ctx.stroke()

    // Constellations shimmering inside the whale!
    const stars = [
      [-0.45, -0.18],
      [-0.18, -0.32],
      [0.08, -0.15],
      [0.32, -0.28],
      [-0.25, 0.08],
      [0.12, 0.12],
    ]
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    stars.forEach(([sx, sy], idx) => {
      if (idx === 0) ctx.moveTo(sx * radius, sy * radius)
      else ctx.lineTo(sx * radius, sy * radius)
    })
    ctx.stroke()
    stars.forEach(([sx, sy], idx) => {
      const pulse = 0.7 + Math.sin(time * 5 + idx) * 0.3
      ctx.fillStyle = idx % 2 === 0 ? '#fef08a' : '#e0f2fe'
      drawStarShape(ctx, sx * radius, sy * radius, 4, radius * 0.1 * pulse, radius * 0.04 * pulse)
      ctx.fill()
    })

    // Whale cute eye & golden cheek
    ctx.fillStyle = '#0f172a'
    ctx.beginPath()
    ctx.arc(radius * 0.66, radius * 0.06, radius * 0.1, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(radius * 0.69, radius * 0.02, radius * 0.04, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(251, 146, 196, 0.55)'
    ctx.beginPath()
    ctx.ellipse(radius * 0.54, radius * 0.22, radius * 0.11, radius * 0.06, 0, 0, Math.PI * 2)
    ctx.fill()

    // Golden Crown Fin on Whale
    ctx.fillStyle = '#facc15'
    ctx.beginPath()
    ctx.moveTo(radius * 0.3, -radius * 0.62)
    ctx.lineTo(radius * 0.46, -radius * 0.92)
    ctx.lineTo(radius * 0.58, -radius * 0.55)
    ctx.closePath()
    ctx.fill()

    // Cute Tiny Starlight Rider Spirit sitting on top of the whale!
    ctx.save()
    ctx.translate(-radius * 0.06, -radius * 0.85)
    ctx.fillStyle = '#fef9c3'
    ctx.beginPath()
    ctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = 1.8
    ctx.stroke()
    // Rider star hat
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.moveTo(-radius * 0.25, -radius * 0.14)
    ctx.lineTo(0, -radius * 0.52)
    ctx.lineTo(radius * 0.25, -radius * 0.14)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#fde047'
    drawStarShape(ctx, 0, -radius * 0.54, 5, radius * 0.11, radius * 0.05)
    ctx.fill()
    drawCuteFace(ctx, 0, radius * 0.03, radius / 75, 'happy')
    ctx.restore()

    // Orbiting Golden Stars
    for (let i = 0; i < 4; i++) {
      const a = time * 2.4 + (i * Math.PI) / 2
      const ox = Math.cos(a) * radius * 1.28
      const oy = Math.sin(a) * radius * 0.52 - radius * 0.08
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#93c5fd'
      drawStarShape(ctx, ox, oy, 4, radius * 0.15, radius * 0.06, a)
      ctx.fill()
    }
  } else if (unitId === 'time_goddess') {
    const hover = Math.sin(time * 2.8) * (isPortrait ? 3 : 8)
    ctx.translate(lunge * 0.35, -radius * 1.02 + hover)

    // Overwhelming Prismatic Gold & Rainbow Aura
    const haloGlow = ctx.createRadialGradient(0, -radius * 0.1, radius * 0.2, 0, -radius * 0.1, radius * 1.75)
    haloGlow.addColorStop(0, 'rgba(255, 244, 194, 0.72)')
    haloGlow.addColorStop(0.45, 'rgba(251, 191, 36, 0.36)')
    haloGlow.addColorStop(0.75, 'rgba(244, 114, 182, 0.22)')
    haloGlow.addColorStop(1, 'rgba(56, 189, 248, 0)')
    ctx.fillStyle = haloGlow
    ctx.beginPath()
    ctx.arc(0, -radius * 0.1, radius * 1.75, 0, Math.PI * 2)
    ctx.fill()

    // Grand Rotating Clockwork Halo behind her!
    ctx.save()
    ctx.translate(0, -radius * 0.22)
    ctx.rotate(time * 0.7)
    ctx.strokeStyle = '#fde047'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, radius * 0.95, 0, Math.PI * 2)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(0, 0, radius * 0.76, 0, Math.PI * 2)
    ctx.stroke()

    // Clock ticks / gear teeth
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI) / 6
      const r1 = radius * 0.76
      const r2 = i % 3 === 0 ? radius * 1.09 : radius * 0.96
      ctx.strokeStyle = i % 3 === 0 ? '#fffbeb' : '#fbbf24'
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.8
      ctx.beginPath()
      ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1)
      ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2)
      ctx.stroke()
    }
    ctx.restore()

    // Counter-rotating inner clock hands
    ctx.save()
    ctx.translate(0, -radius * 0.22)
    ctx.strokeStyle = '#fef08a'
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(time * 1.8) * radius * 0.65, Math.sin(time * 1.8) * radius * 0.65)
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(-time * 0.55) * radius * 0.45, Math.sin(-time * 0.55) * radius * 0.45)
    ctx.stroke()
    ctx.restore()

    // Animated Golden Feathered Wings (Left & Right)
    const wingFlap = Math.sin(time * 4.5) * 0.14
    const drawWing = (dir: number) => {
      ctx.save()
      ctx.translate(dir * radius * 0.26, -radius * 0.1)
      ctx.rotate(dir * (-0.25 + wingFlap))
      const wingGrad = ctx.createLinearGradient(0, -radius * 0.6, dir * radius * 1.1, radius * 0.4)
      wingGrad.addColorStop(0, '#fffbeb')
      wingGrad.addColorStop(0.5, '#fde047')
      wingGrad.addColorStop(1, '#f59e0b')
      ctx.fillStyle = wingGrad
      ctx.strokeStyle = '#b45309'
      ctx.lineWidth = 1.8

      // 3 layered feathers per wing
      for (let f = 0; f < 3; f++) {
        ctx.save()
        ctx.rotate(dir * (f * 0.26 - 0.18))
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(dir * radius * (0.72 - f * 0.1), -radius * (0.48 - f * 0.08), dir * radius * (1.08 - f * 0.16), -radius * (0.05 - f * 0.12))
        ctx.quadraticCurveTo(dir * radius * (0.58 - f * 0.1), radius * 0.18, 0, radius * 0.12)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      }
      ctx.restore()
    }
    drawWing(-1)
    drawWing(1)

    // Flowing Celestial Starlight Gown
    const dressGrad = ctx.createLinearGradient(0, -radius * 0.1, 0, radius * 0.92)
    dressGrad.addColorStop(0, '#fffdf5')
    dressGrad.addColorStop(0.45, '#fde68a')
    dressGrad.addColorStop(0.75, '#f9a8d4')
    dressGrad.addColorStop(1, '#7dd3fc')
    ctx.fillStyle = hitFlash > 0.2 ? '#ffffff' : dressGrad
    ctx.beginPath()
    ctx.moveTo(-radius * 0.34, -radius * 0.08)
    ctx.quadraticCurveTo(-radius * 0.68, radius * 0.55, -radius * 0.58, radius * 0.88)
    ctx.quadraticCurveTo(0, radius * 1.02, radius * 0.58, radius * 0.88)
    ctx.quadraticCurveTo(radius * 0.68, radius * 0.55, radius * 0.34, -radius * 0.08)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = 2.2
    ctx.stroke()

    // Goddess Head & Flowing Hair
    ctx.fillStyle = '#fef3c7'
    ctx.beginPath()
    ctx.arc(0, -radius * 0.42, radius * 0.52, 0, Math.PI * 2)
    ctx.fill()

    // Face
    ctx.fillStyle = '#fff5ea'
    ctx.beginPath()
    ctx.ellipse(0, -radius * 0.36, radius * 0.4, radius * 0.38, 0, 0, Math.PI * 2)
    ctx.fill()

    // Golden Crown Tiara
    ctx.fillStyle = '#facc15'
    ctx.strokeStyle = '#b45309'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(-radius * 0.36, -radius * 0.66)
    ctx.lineTo(-radius * 0.22, -radius * 0.98)
    ctx.lineTo(0, -radius * 0.78)
    ctx.lineTo(radius * 0.22, -radius * 0.98)
    ctx.lineTo(radius * 0.36, -radius * 0.66)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Crown Rainbow Crystal
    ctx.fillStyle = '#f472b6'
    drawStarShape(ctx, 0, -radius * 0.94, 4, radius * 0.16, radius * 0.07)
    ctx.fill()

    drawCuteFace(ctx, 0, -radius * 0.34, radius / 44, 'royal')

    // Radiant Starlight Clock Scepter (right hand)
    ctx.save()
    ctx.translate(radius * 0.66, -radius * 0.05)
    ctx.rotate(0.22 - attackAnim * 0.45)
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.moveTo(0, radius * 0.58)
    ctx.lineTo(0, -radius * 0.62)
    ctx.stroke()

    // Scepter prismatic star head
    const scepterGlow = ctx.createRadialGradient(0, -radius * 0.68, 2, 0, -radius * 0.68, radius * 0.45)
    scepterGlow.addColorStop(0, '#ffffff')
    scepterGlow.addColorStop(0.5, '#fde047')
    scepterGlow.addColorStop(1, 'rgba(244, 114, 182, 0)')
    ctx.fillStyle = scepterGlow
    ctx.beginPath()
    ctx.arc(0, -radius * 0.68, radius * 0.45, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#fffbeb'
    drawStarShape(ctx, 0, -radius * 0.68, 8, radius * 0.26, radius * 0.11, time * 2)
    ctx.fill()
    ctx.restore()

    // Orbiting Prismatic Rainbow Shards
    const prismColors = ['#f472b6', '#fde047', '#38bdf8', '#a78bfa', '#34d399']
    for (let i = 0; i < 5; i++) {
      const a = time * 2.8 + (i * Math.PI * 2) / 5
      const ox = Math.cos(a) * radius * 1.24
      const oy = Math.sin(a) * radius * 0.48 + radius * 0.1
      ctx.fillStyle = prismColors[i]
      drawStarShape(ctx, ox, oy, 4, radius * 0.14, radius * 0.05, a)
      ctx.fill()
    }
  }

  ctx.restore()
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  enemyId: EnemyId,
  x: number,
  y: number,
  radius: number,
  time: number,
  isBoss: boolean,
  primaryColor: string,
  accentColor: string,
  attackAnim = 0,
  hitFlash = 0,
  isFrozen = false,
  isMoving = true,
  isEnraged = false,
): void {
  ctx.save()
  ctx.translate(x, y)

  const isHover =
    enemyId === 'nightmare_bat' ||
    enemyId === 'enemy_sky_warden' ||
    enemyId === 'boss_star_eater' ||
    enemyId === 'boss_void_emperor' ||
    enemyId === 'boss_omega'
  const isRunner = enemyId === 'spiky_hog' || enemyId === 'enemy_fire_imp'
  const isJumper = enemyId === 'ink_slime' || enemyId === 'boss_cloud_king'
  const isHeavyWalker =
    enemyId === 'dark_turtle' ||
    enemyId === 'enemy_crystal_golem' ||
    enemyId === 'boss_iron_shell' ||
    enemyId === 'boss_clockwork_golem' ||
    enemyId === 'boss_crystal_lord' ||
    enemyId === 'boss_hydra' ||
    enemyId === 'boss_colossus'
  const isRanged =
    enemyId === 'nightmare_bat' ||
    enemyId === 'enemy_sky_warden' ||
    enemyId === 'boss_star_eater' ||
    enemyId === 'boss_void_emperor' ||
    enemyId === 'boss_hydra' ||
    enemyId === 'boss_colossus' ||
    enemyId === 'boss_omega'

  const enemySheet = getEnemySpriteSheet(enemyId)
  if (enemySheet?.ready) {
    const cellSize = ENEMY_SHEET_CELL_SIZE[enemyId] ?? ENEMY_DISPLAY_HEIGHT[enemyId]
    const fps =
      enemyId === 'spiky_hog' || enemyId === 'enemy_fire_imp'
        ? isMoving
          ? 12
          : 6
        : enemyId === 'dark_turtle' ||
            enemyId === 'enemy_crystal_golem' ||
            enemyId === 'boss_iron_shell' ||
            enemyId === 'boss_crystal_lord'
          ? isMoving
            ? enemyId === 'dark_turtle' || enemyId === 'enemy_crystal_golem'
              ? 7.5
              : 6.5
            : 0
          : enemyId === 'boss_clockwork_golem' || enemyId === 'boss_colossus'
            ? isMoving
              ? 7
              : 4.5
            : enemyId === 'boss_hydra'
              ? isMoving
                ? 7.5
                : 5.5
              : enemyId === 'nightmare_bat' ||
                  enemyId === 'enemy_sky_warden' ||
                  enemyId === 'boss_star_eater'
                ? 8
                : enemyId === 'boss_void_emperor' || enemyId === 'boss_omega'
                  ? isEnraged
                    ? 10.5
                    : 7.5
                  : enemyId === 'boss_cloud_king'
                    ? 7
                    : isMoving
                      ? 8
                      : 5
    const sample =
      isFrozen || fps <= 0
        ? {
            frameA:
              enemyId === 'dark_turtle' ||
              enemyId === 'enemy_crystal_golem' ||
              enemyId === 'boss_iron_shell' ||
              enemyId === 'boss_crystal_lord'
                ? 1
                : 0,
            frameB:
              enemyId === 'dark_turtle' ||
              enemyId === 'enemy_crystal_golem' ||
              enemyId === 'boss_iron_shell' ||
              enemyId === 'boss_crystal_lord'
                ? 1
                : 0,
            blend: 0,
          }
        : getSmoothPingPongFrame(time, fps, enemySheet.frameCount)
    let frameIdx = sample.frameA

    let hoverY =
      enemyId === 'nightmare_bat' || enemyId === 'enemy_sky_warden'
        ? -22 + (isFrozen ? 0 : Math.sin(time * 3.2) * 6.5)
        : enemyId === 'boss_star_eater'
          ? -24 + (isFrozen ? 0 : Math.sin(time * 2.4) * 7.5)
          : enemyId === 'boss_void_emperor' || enemyId === 'boss_omega'
            ? -20 + (isFrozen ? 0 : Math.sin(time * (isEnraged ? 3.8 : 2.2)) * 7)
            : 0

    const atkImpulse = attackAnim > 0 ? Math.pow(attackAnim, 0.55) * Math.sin(attackAnim * Math.PI) : 0
    let offsetX = 0
    let tiltRad = 0
    let scaleX = 1
    let scaleY = 1

    if (enemyId === 'ink_slime' && !isFrozen) {
      const cycle = ((time * (isMoving ? 1.3 : 0.8)) % 1 + 1) % 1
      if (enemySheet.frameCount >= 8) {
        if (cycle < 0.14) frameIdx = 1
        else if (cycle < 0.28) frameIdx = 2
        else if (cycle < 0.44) frameIdx = 3
        else if (cycle < 0.56) frameIdx = 4
        else if (cycle < 0.72) frameIdx = 5
        else if (cycle < 0.86) frameIdx = 6
        else frameIdx = 7
      }
      if (cycle < 0.65) {
        const air = Math.sin((cycle / 0.65) * Math.PI)
        hoverY = -air * (isMoving ? 22 : 8)
        scaleX = 1 - air * 0.1
        scaleY = 1 + air * 0.13
      } else {
        const land = Math.sin(((cycle - 0.65) / 0.35) * Math.PI)
        hoverY = 0
        scaleX = 1 + land * 0.16
        scaleY = 1 - land * 0.12
      }
    }

    if (atkImpulse > 0) {
      if (isRanged) {
        offsetX = atkImpulse * 12
        tiltRad = atkImpulse * ((7 * Math.PI) / 180)
      } else {
        offsetX = -atkImpulse * (isBoss ? 24 : 20)
        tiltRad = -atkImpulse * ((8 * Math.PI) / 180)
        scaleX *= 1 + atkImpulse * 0.12
        scaleY *= 1 - atkImpulse * 0.08
      }
    }

    ctx.translate(offsetX, hoverY)
    ctx.rotate(tiltRad)
    ctx.scale(scaleX, scaleY)

    if (isBoss) {
      const auraR = cellSize * (isEnraged ? 0.64 : 0.52)
      const auraCy = -cellSize * 0.48
      const bossGlow = ctx.createRadialGradient(0, auraCy, auraR * 0.14, 0, auraCy, auraR)
      if (isEnraged) {
        // [Stage 20 차원 파괴자 오메가] 체력 50% 이하 분노 붉은 오라!
        const pulse = 0.52 + Math.sin(time * 9) * 0.14
        bossGlow.addColorStop(0, `rgba(254, 202, 202, ${pulse})`)
        bossGlow.addColorStop(0.45, 'rgba(239, 68, 68, 0.48)')
        bossGlow.addColorStop(0.78, 'rgba(185, 28, 28, 0.24)')
        bossGlow.addColorStop(1, 'rgba(239, 68, 68, 0)')
      } else if (enemyId === 'boss_crystal_lord') {
        bossGlow.addColorStop(0, 'rgba(192, 132, 252, 0.5)')
        bossGlow.addColorStop(0.55, 'rgba(34, 211, 238, 0.28)')
        bossGlow.addColorStop(1, 'rgba(168, 85, 247, 0)')
      } else if (enemyId === 'boss_colossus') {
        bossGlow.addColorStop(0, 'rgba(254, 240, 138, 0.45)')
        bossGlow.addColorStop(0.58, 'rgba(56, 189, 248, 0.24)')
        bossGlow.addColorStop(1, 'rgba(250, 204, 21, 0)')
      } else {
        bossGlow.addColorStop(0, isFrozen ? 'rgba(192, 132, 252, 0.5)' : 'rgba(244, 63, 94, 0.36)')
        bossGlow.addColorStop(0.62, isFrozen ? 'rgba(126, 34, 206, 0.22)' : 'rgba(126, 34, 206, 0.18)')
        bossGlow.addColorStop(1, 'rgba(244, 63, 94, 0)')
      }
      ctx.fillStyle = bossGlow
      ctx.beginPath()
      ctx.arc(0, auraCy, auraR, 0, Math.PI * 2)
      ctx.fill()
    }

    const sx = frameIdx * enemySheet.frameWidth

    // [초고속 저글링 암살형] Spiky Hog / Fire Imp 2-layer sprint ghost trail (pre-baked offscreen silhouettes!)
    if (
      (enemyId === 'spiky_hog' || enemyId === 'enemy_fire_imp') &&
      isMoving &&
      !isFrozen &&
      enemySheet.ghostSheetA &&
      enemySheet.ghostSheetB
    ) {
      const prevFrame = (frameIdx + enemySheet.frameCount - 1) % enemySheet.frameCount
      const prevSx = prevFrame * enemySheet.frameWidth
      const ghosts: Array<{ dx: number; alpha: number; img: HTMLCanvasElement }> = [
        { dx: 24, alpha: 0.28, img: enemySheet.ghostSheetA },
        { dx: 12, alpha: 0.42, img: enemySheet.ghostSheetB },
      ]
      for (const g of ghosts) {
        ctx.save()
        ctx.globalAlpha = g.alpha
        ctx.drawImage(
          g.img,
          prevSx,
          0,
          enemySheet.frameWidth,
          enemySheet.frameHeight,
          -cellSize * 0.5 + g.dx,
          -cellSize,
          cellSize,
          cellSize,
        )
        ctx.restore()
      }
    }

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(
      enemySheet.sheet,
      sx,
      0,
      enemySheet.frameWidth,
      enemySheet.frameHeight,
      -cellSize * 0.5,
      -cellSize,
      cellSize,
      cellSize,
    )

    if (isFrozen) {
      if (enemySheet.freezeSheet) {
        ctx.save()
        ctx.globalAlpha = 0.56
        ctx.drawImage(
          enemySheet.freezeSheet,
          sx,
          0,
          enemySheet.frameWidth,
          enemySheet.frameHeight,
          -cellSize * 0.5,
          -cellSize,
          cellSize,
          cellSize,
        )
        ctx.restore()
      }

      const cx = 0
      const cy = -cellSize * 0.42
      const crW = cellSize * 0.36
      const crH = cellSize * 0.38
      ctx.fillStyle = 'rgba(168, 85, 247, 0.2)'
      ctx.strokeStyle = 'rgba(233, 213, 255, 0.92)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx, cy - crH)
      ctx.lineTo(cx + crW, cy - crH * 0.25)
      ctx.lineTo(cx + crW * 0.82, cy + crH)
      ctx.lineTo(cx - crW * 0.82, cy + crH)
      ctx.lineTo(cx - crW, cy - crH * 0.25)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      const clockR = Math.min(20, cellSize * 0.14)
      ctx.strokeStyle = '#f5d0fe'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(cx, cy, clockR, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx, cy - clockR * 0.65)
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + clockR * 0.5, cy)
      ctx.stroke()
    }

    if (hitFlash > 0.05) {
      ctx.save()
      ctx.globalAlpha = Math.min(0.88, hitFlash * 0.9)
      ctx.drawImage(
        enemySheet.flashSheet,
        sx,
        0,
        enemySheet.frameWidth,
        enemySheet.frameHeight,
        -cellSize * 0.5,
        -cellSize,
        cellSize,
        cellSize,
      )
      ctx.restore()
    }

    ctx.restore()
    return
  }

  let offsetY = 0
  let tiltRad = 0
  let scaleX = 1
  let scaleY = 1

  if (!isFrozen) {
    if (isRunner) {
      // [지상 질주형: 가시 고슴도치/그림자 암살자] -8°..+8° sprint pitch on Ground Y
      const deg8 = (8 * Math.PI) / 180
      if (isMoving) {
        const stride = time * 14
        tiltRad = Math.sin(stride) * deg8
        const stretch = Math.cos(stride)
        scaleX = 1 + stretch * 0.08
        scaleY = 1 - stretch * 0.05
      }
    } else if (isJumper) {
      // [탄성 점프형: 먹물 슬라임, 먹구름 대왕] Elastic jump stretch & landing squash
      const cycle = ((time * (isBoss ? 1.05 : 1.55)) % 1 + 1) % 1
      if (cycle < 0.65) {
        const air = Math.sin((cycle / 0.65) * Math.PI)
        offsetY = -air * (isBoss ? 18 : 16)
        scaleX = 1 - air * 0.12
        scaleY = 1 + air * 0.16
      } else {
        const land = Math.sin(((cycle - 0.65) / 0.35) * Math.PI)
        offsetY = 0
        scaleX = 1 + land * 0.2
        scaleY = 1 - land * 0.16
      }
    } else if (isHeavyWalker) {
      // [묵직한 보행형: 철갑 거북, 보스 골렘] Heavy -4°..+4° side waddle on Ground Y
      const deg4 = (4 * Math.PI) / 180
      if (isMoving) {
        const step = time * (isBoss ? 4.8 : 5.4)
        tiltRad = Math.sin(step) * deg4
        const weight = Math.abs(Math.cos(step))
        scaleX = 1 + weight * 0.04
        scaleY = 1 - weight * 0.045
      }
    } else if (isHover) {
      const hoverBase = enemyId === 'boss_star_eater' ? -26 : -18
      offsetY = hoverBase + Math.sin(time * (isBoss ? 2.4 : 3.2)) * 7
      tiltRad = Math.sin(time * 2.0) * ((2 * Math.PI) / 180)
    }
  } else if (isHover) {
    offsetY = enemyId === 'boss_star_eater' ? -24 : -18
  }

  // Attack motion: melee lunges left toward allies; ranged recoils right!
  const atkImpulse = attackAnim > 0 ? Math.pow(attackAnim, 0.6) * Math.sin(attackAnim * Math.PI) : 0
  let offsetX = 0
  if (atkImpulse > 0) {
    if (isRanged) {
      offsetX = atkImpulse * 12
      tiltRad += atkImpulse * ((7 * Math.PI) / 180)
    } else {
      offsetX = -atkImpulse * (isBoss ? 22 : 18)
      tiltRad -= atkImpulse * ((8 * Math.PI) / 180)
      scaleX *= 1 + atkImpulse * 0.1
      scaleY *= 1 - atkImpulse * 0.06
    }
  }

  // Pivot around ground anchor (y = 0)
  ctx.translate(offsetX, offsetY)
  ctx.rotate(tiltRad)
  ctx.scale(scaleX, scaleY)

  const enemyAsset = getEnemyAsset(enemyId)
  if (enemyAsset?.ready) {
    const drawH = ENEMY_DISPLAY_HEIGHT[enemyId]
    const aspect = enemyAsset.width / Math.max(1, enemyAsset.height)
    const drawW = drawH * aspect

    if (isBoss) {
      // Menacing Boss Crimson/Violet Aura behind illustration
      const auraR = Math.max(drawW, drawH) * 0.58
      const auraCy = -drawH * 0.5
      const bossGlow = ctx.createRadialGradient(0, auraCy, auraR * 0.16, 0, auraCy, auraR)
      bossGlow.addColorStop(0, isFrozen ? 'rgba(192, 132, 252, 0.56)' : 'rgba(244, 63, 94, 0.44)')
      bossGlow.addColorStop(0.6, isFrozen ? 'rgba(126, 34, 206, 0.24)' : 'rgba(126, 34, 206, 0.2)')
      bossGlow.addColorStop(1, 'rgba(244, 63, 94, 0)')
      ctx.fillStyle = bossGlow
      ctx.beginPath()
      ctx.arc(0, auraCy, auraR, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(enemyAsset.sprite, -drawW * 0.5, -drawH, drawW, drawH)

    // Purple Chronostasis Freeze Silhouette & Crystal Overlay (시간 정지!)
    if (isFrozen) {
      if (enemyAsset.freezeSprite) {
        ctx.save()
        ctx.globalAlpha = 0.54
        ctx.drawImage(enemyAsset.freezeSprite, -drawW * 0.5, -drawH, drawW, drawH)
        ctx.restore()
      }

      const cx = 0
      const cy = -drawH * 0.5
      const crW = drawW * 0.48
      const crH = drawH * 0.52
      ctx.fillStyle = 'rgba(168, 85, 247, 0.2)'
      ctx.strokeStyle = 'rgba(233, 213, 255, 0.92)'
      ctx.lineWidth = isBoss ? 3 : 2
      ctx.beginPath()
      ctx.moveTo(cx, cy - crH)
      ctx.lineTo(cx + crW, cy - crH * 0.25)
      ctx.lineTo(cx + crW * 0.82, cy + crH)
      ctx.lineTo(cx - crW * 0.82, cy + crH)
      ctx.lineTo(cx - crW, cy - crH * 0.25)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      // Mini frozen clock emblem
      const clockR = Math.min(26, drawH * 0.16)
      ctx.strokeStyle = '#f5d0fe'
      ctx.lineWidth = isBoss ? 2.4 : 1.7
      ctx.beginPath()
      ctx.arc(cx, cy, clockR, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx, cy - clockR * 0.65)
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + clockR * 0.5, cy)
      ctx.stroke()
    }

    // Crisp white hit-flash silhouette on impact!
    if (hitFlash > 0.05) {
      ctx.save()
      ctx.globalAlpha = Math.min(0.88, hitFlash * 0.9)
      ctx.drawImage(enemyAsset.flashSprite, -drawW * 0.5, -drawH, drawW, drawH)
      ctx.restore()
    }

    ctx.restore()
    return
  }

  ctx.translate(0, -radius * 0.9)

  if (isBoss) {
    // Boss Menacing Crimson/Violet Aura
    const bossGlow = ctx.createRadialGradient(0, 0, radius * 0.35, 0, 0, radius * 1.6)
    bossGlow.addColorStop(0, isFrozen ? 'rgba(192, 132, 252, 0.55)' : 'rgba(244, 63, 94, 0.42)')
    bossGlow.addColorStop(1, 'rgba(244, 63, 94, 0)')
    ctx.fillStyle = bossGlow
    ctx.beginPath()
    ctx.arc(0, 0, radius * 1.6, 0, Math.PI * 2)
    ctx.fill()
  }

  // Body shape varies sharply by combat role for instant silhouette readability
  const fillCol = hitFlash > 0.2 ? '#ffffff' : isFrozen ? '#7c3aed' : primaryColor

  if (enemyId === 'nightmare_bat' || enemyId === 'boss_star_eater') {
    // [원거리/공중형] Wide jagged bat/dragon wings
    const flap = isFrozen ? 0 : Math.sin(time * 9) * 0.34
    const drawBatWing = (dir: number) => {
      ctx.save()
      ctx.rotate(dir * flap)
      ctx.fillStyle = isFrozen ? '#6d28d9' : '#2a1c3f'
      ctx.strokeStyle = accentColor
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(dir * radius * 1.45, -radius * 0.72)
      ctx.lineTo(dir * radius * 1.18, radius * 0.2)
      ctx.lineTo(dir * radius * 0.68, -radius * 0.05)
      ctx.lineTo(dir * radius * 0.42, radius * 0.3)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }
    drawBatWing(-1)
    drawBatWing(1)
  }

  if (enemyId === 'spiky_hog') {
    // [초고속 저글링/암살자형] Swept-back speed wind streaks + razor forward-leaning dorsal spikes
    ctx.strokeStyle = isFrozen ? 'rgba(221, 214, 254, 0.5)' : 'rgba(251, 146, 60, 0.75)'
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    for (let s = 0; s < 3; s++) {
      const sy = -radius * 0.35 + s * radius * 0.36
      ctx.beginPath()
      ctx.moveTo(radius * 0.95, sy)
      ctx.lineTo(radius * (1.65 + (s % 2) * 0.35), sy)
      ctx.stroke()
    }
    // Swept aerodynamic spikes
    ctx.fillStyle = isFrozen ? '#c4b5fd' : accentColor
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.78 + (i * Math.PI * 0.58) / 4
      ctx.beginPath()
      ctx.moveTo(Math.cos(a - 0.16) * radius * 0.72, Math.sin(a - 0.16) * radius * 0.65)
      ctx.lineTo(Math.cos(a + 0.12) * radius * 1.42, Math.sin(a) * radius * 1.15)
      ctx.lineTo(Math.cos(a + 0.16) * radius * 0.72, Math.sin(a + 0.16) * radius * 0.65)
      ctx.closePath()
      ctx.fill()
    }
  } else if (enemyId === 'boss_iron_shell') {
    ctx.fillStyle = isFrozen ? '#c4b5fd' : accentColor
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.85 + (i * Math.PI * 0.72) / 5
      ctx.beginPath()
      ctx.moveTo(Math.cos(a - 0.16) * radius * 0.78, Math.sin(a - 0.16) * radius * 0.78)
      ctx.lineTo(Math.cos(a) * radius * 1.32, Math.sin(a) * radius * 1.32)
      ctx.lineTo(Math.cos(a + 0.16) * radius * 0.78, Math.sin(a + 0.16) * radius * 0.78)
      ctx.closePath()
      ctx.fill()
    }
  }

  // Boss Clockwork Golem / Void Emperor back rotating dark gear aura
  if (enemyId === 'boss_clockwork_golem' || enemyId === 'boss_void_emperor') {
    ctx.save()
    ctx.rotate(isFrozen ? 0 : -time * 0.85)
    ctx.strokeStyle = isFrozen ? '#ddd6fe' : accentColor
    ctx.lineWidth = 3
    ctx.setLineDash([10, 7])
    ctx.beginPath()
    ctx.arc(0, -radius * 0.1, radius * 1.18, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
  }

  // Main body silhouette differentiated sharply by archetype
  ctx.fillStyle = fillCol
  ctx.beginPath()
  if (enemyId === 'spiky_hog') {
    // Low, forward-crouched zergling-like predator silhouette
    ctx.ellipse(-radius * 0.08, radius * 0.18, radius * 1.15, radius * 0.66, -0.1, 0, Math.PI * 2)
  } else if (enemyId === 'dark_turtle' || enemyId === 'boss_clockwork_golem') {
    // Broad chunky fortress tank silhouette
    ctx.roundRect(-radius * 0.96, -radius * 0.9, radius * 1.92, radius * 1.76, radius * 0.42)
  } else {
    ctx.ellipse(0, radius * 0.05, radius * 0.96, radius * 0.88, 0, 0, Math.PI * 2)
  }
  ctx.fill()
  ctx.strokeStyle = isFrozen ? '#e9d5ff' : accentColor
  ctx.lineWidth = isBoss ? 3.2 : 2
  ctx.stroke()

  // [고기방패 탱커형: 어둠 철갑 거북 & 철갑 거북왕] Heavy Front Spiked Iron Tower Shield facing left!
  if (enemyId === 'dark_turtle' || enemyId === 'boss_iron_shell') {
    ctx.save()
    ctx.translate(-radius * 0.88, radius * 0.08)
    const shGrad = ctx.createLinearGradient(0, -radius * 0.78, 0, radius * 0.78)
    shGrad.addColorStop(0, '#64748b')
    shGrad.addColorStop(0.5, '#334155')
    shGrad.addColorStop(1, '#0f172a')
    ctx.fillStyle = shGrad
    ctx.strokeStyle = isFrozen ? '#ddd6fe' : '#cbd5e1'
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.roundRect(-radius * 0.28, -radius * 0.74, radius * 0.54, radius * 1.48, radius * 0.18)
    ctx.fill()
    ctx.stroke()
    // Forward iron shield spikes
    ctx.fillStyle = accentColor
    for (const sy of [-0.4, 0, 0.4]) {
      ctx.beginPath()
      ctx.moveTo(-radius * 0.28, sy * radius - 5)
      ctx.lineTo(-radius * 0.56, sy * radius)
      ctx.lineTo(-radius * 0.28, sy * radius + 5)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }

  // [원거리 마법형: 악몽 박쥐 & 공허 군주] Floating glowing casting orb + rune ring in front (left side)!
  if (enemyId === 'nightmare_bat' || enemyId === 'boss_void_emperor') {
    const orbX = -radius * 1.12
    const orbY = -radius * 0.12 + Math.sin(time * 6) * 4
    const orbGlow = ctx.createRadialGradient(orbX, orbY, 2, orbX, orbY, radius * 0.45)
    orbGlow.addColorStop(0, '#ffffff')
    orbGlow.addColorStop(0.45, accentColor)
    orbGlow.addColorStop(1, 'rgba(192, 132, 252, 0)')
    ctx.fillStyle = orbGlow
    ctx.beginPath()
    ctx.arc(orbX, orbY, radius * 0.45, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = '#f5d0fe'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(orbX, orbY, radius * 0.34, time * 3, time * 3 + Math.PI * 1.4)
    ctx.stroke()
  }

  // Boss Golden/Crimson Crown or Horns
  if (isBoss) {
    ctx.fillStyle = isFrozen ? '#ddd6fe' : '#f59e0b'
    ctx.strokeStyle = '#7c2d12'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-radius * 0.55, -radius * 0.72)
    ctx.lineTo(-radius * 0.42, -radius * 1.22)
    ctx.lineTo(-radius * 0.12, -radius * 0.92)
    ctx.lineTo(0, -radius * 1.34)
    ctx.lineTo(radius * 0.12, -radius * 0.92)
    ctx.lineTo(radius * 0.42, -radius * 1.22)
    ctx.lineTo(radius * 0.55, -radius * 0.72)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }

  // Glowing angry enemy eyes (facing left toward Sanctuary)
  ctx.fillStyle = isFrozen ? '#f3e8ff' : accentColor
  ctx.beginPath()
  ctx.ellipse(-radius * 0.36, -radius * 0.05, radius * 0.16, radius * 0.13, -0.2, 0, Math.PI * 2)
  ctx.ellipse(radius * 0.12, -radius * 0.05, radius * 0.16, radius * 0.13, 0.2, 0, Math.PI * 2)
  ctx.fill()

  // Angry eyebrows
  ctx.strokeStyle = '#0f172a'
  ctx.lineWidth = Math.max(2, radius * 0.08)
  ctx.beginPath()
  ctx.moveTo(-radius * 0.56, -radius * 0.26)
  ctx.lineTo(-radius * 0.2, -radius * 0.14)
  ctx.moveTo(radius * 0.32, -radius * 0.26)
  ctx.lineTo(-radius * 0.04, -radius * 0.14)
  ctx.stroke()

  // Purple Chronostasis Crystal Freeze Overlay (시간 정지 - 보라색 빙결!)
  if (isFrozen) {
    ctx.fillStyle = 'rgba(168, 85, 247, 0.42)'
    ctx.strokeStyle = '#e9d5ff'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(0, -radius * 1.3)
    ctx.lineTo(radius * 1.05, -radius * 0.38)
    ctx.lineTo(radius * 0.85, radius * 0.98)
    ctx.lineTo(-radius * 0.85, radius * 0.98)
    ctx.lineTo(-radius * 1.05, -radius * 0.38)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Frozen mini clock symbol over enemy
    ctx.strokeStyle = '#f5d0fe'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(0, -radius * 0.1, radius * 0.42, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, -radius * 0.1)
    ctx.lineTo(0, -radius * 0.38)
    ctx.moveTo(0, -radius * 0.1)
    ctx.lineTo(radius * 0.22, -radius * 0.1)
    ctx.stroke()
  }

  ctx.restore()
}
