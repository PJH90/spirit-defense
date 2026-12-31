import type { GameSimulation } from './simulation'
import { GROUND_Y, RIFT_X, SANCTUARY_X, WORLD_HEIGHT, WORLD_WIDTH } from './simulation'
import { drawEnemySprite, drawStarShape, drawUnitSprite, ENEMY_DISPLAY_HEIGHT } from './sprites'
import { getBackgroundAsset, getBaseAsset, getVfxAsset, type BaseAssetId } from './unitAssets'

interface SkyTheme {
  top: string
  mid: string
  bottom: string
  hillFar: string
  hillNear: string
  groundTop: string
  groundDeep: string
  starsAlpha: number
}

const SKY_THEMES: SkyTheme[] = [
  // Wave 1: Luminous Storybook Meadow Sky
  {
    top: '#3b82c4',
    mid: '#7ec8e3',
    bottom: '#fef3c7',
    hillFar: '#6ea8a1',
    hillNear: '#4d9267',
    groundTop: '#7cc659',
    groundDeep: '#3d7042',
    starsAlpha: 0.15,
  },
  // Wave 2: Warm Golden Sunset Valley
  {
    top: '#47598f',
    mid: '#d97b6c',
    bottom: '#fde68a',
    hillFar: '#696285',
    hillNear: '#4c6d5c',
    groundTop: '#8db853',
    groundDeep: '#456338',
    starsAlpha: 0.42,
  },
  // Wave 3: Starlight Twilight Ridge
  {
    top: '#182b57',
    mid: '#2d4e85',
    bottom: '#7bb5d3',
    hillFar: '#2c416b',
    hillNear: '#275356',
    groundTop: '#569c66',
    groundDeep: '#285241',
    starsAlpha: 0.85,
  },
  // Wave 4+: Aurora Celestial Horizon
  {
    top: '#122245',
    mid: '#1f546d',
    bottom: '#7bd6be',
    hillFar: '#243c5e',
    hillNear: '#224f56',
    groundTop: '#4e9c76',
    groundDeep: '#234c47',
    starsAlpha: 1,
  },
]

export function renderBattlefield(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  sim: GameSimulation,
): void {
  const scale = Math.min(canvasWidth / WORLD_WIDTH, canvasHeight / WORLD_HEIGHT)
  const offsetX = (canvasWidth - WORLD_WIDTH * scale) * 0.5
  const offsetY = (canvasHeight - WORLD_HEIGHT * scale) * 0.5
  const bleedX = Math.ceil(offsetX / Math.max(0.01, scale)) + 20
  const bleedY = Math.ceil(offsetY / Math.max(0.01, scale)) + 20
  const t = sim.worldTime

  ctx.save()
  ctx.translate(offsetX, offsetY)
  ctx.scale(scale, scale)

  // Subtle camera shake
  if (sim.screenShake > 0.2) {
    const sx = (Math.random() - 0.5) * sim.screenShake
    const sy = (Math.random() - 0.5) * sim.screenShake * 0.7
    ctx.translate(sx, sy)
  }

  const theme = SKY_THEMES[(sim.wave - 1) % SKY_THEMES.length]
  const bgAsset = getBackgroundAsset(sim.wave)

  if (bgAsset?.ready) {
    // 1. Panoramic Stage Background Illustration (full-bleed cover with cobblestone road locked to GROUND_Y)
    const fullW = WORLD_WIDTH + bleedX * 2
    const fullH = WORLD_HEIGHT + bleedY * 2
    const bgAspect = bgAsset.width / Math.max(1, bgAsset.height)
    let drawW = fullW
    let drawH = drawW / bgAspect
    if (drawH < fullH) {
      drawH = fullH
      drawW = drawH * bgAspect
    }
    const drawX = (WORLD_WIDTH - drawW) * 0.5
    const desiredY = GROUND_Y - drawH * 0.845
    const drawY = Math.min(-bleedY, Math.max(WORLD_HEIGHT + bleedY - drawH, desiredY))

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bgAsset.canvas, drawX, drawY, drawW, drawH)

    // Subtle ambient floating motes so the painted panorama breathes at 60fps
    for (let i = 0; i < 16; i++) {
      const mx = ((i * 173 + t * (12 + (i % 4) * 5)) % (WORLD_WIDTH + 80)) - 40
      const my = 54 + ((i * 67) % 250) + Math.sin(t * 1.8 + i) * 10
      const alpha = 0.22 + Math.sin(t * 2.6 + i * 1.4) * 0.18
      ctx.fillStyle =
        bgAsset.id === 'sunset_fortress' || bgAsset.id === 'volcano_gorge'
          ? `rgba(254, 180, 120, ${alpha})`
          : bgAsset.id === 'crystal_cave'
            ? i % 2 === 0
              ? `rgba(192, 132, 252, ${alpha})`
              : `rgba(103, 232, 249, ${alpha})`
            : bgAsset.id === 'sky_temple'
              ? `rgba(254, 240, 138, ${alpha})`
              : bgAsset.id === 'astral_rift'
                ? i % 2 === 0
                  ? `rgba(216, 180, 254, ${alpha})`
                  : `rgba(253, 224, 71, ${alpha})`
                : bgAsset.id === 'aurora_void'
                  ? `rgba(167, 243, 208, ${alpha})`
                  : `rgba(255, 251, 235, ${alpha})`
      drawStarShape(ctx, mx, my, 4, i % 3 === 0 ? 3.5 : 2.1, 0.9, t + i)
      ctx.fill()
    }
  } else {
    // Procedural fallback sky/hills/ground while background image loads
    const skyGrad = ctx.createLinearGradient(0, -bleedY, 0, GROUND_Y)
    skyGrad.addColorStop(0, theme.top)
    skyGrad.addColorStop(0.55, theme.mid)
    skyGrad.addColorStop(1, theme.bottom)
    ctx.fillStyle = skyGrad
    ctx.fillRect(-bleedX, -bleedY, WORLD_WIDTH + bleedX * 2, WORLD_HEIGHT + bleedY * 2)

    if (theme.starsAlpha > 0.05) {
      for (let i = 0; i < 34; i++) {
        const sx = ((i * 193) % (WORLD_WIDTH - 40)) + 20
        const sy = ((i * 89) % 190) + 18
        const twinkle = 0.45 + Math.sin(t * 2.5 + i * 1.3) * 0.55
        ctx.fillStyle = `rgba(255, 250, 220, ${theme.starsAlpha * twinkle * 0.8})`
        drawStarShape(ctx, sx, sy, 4, i % 4 === 0 ? 4.2 : 2.3, 1.1)
        ctx.fill()
      }
    }

    const celestialGlow = ctx.createRadialGradient(230, 102, 14, 230, 102, 130)
    celestialGlow.addColorStop(0, 'rgba(255, 252, 228, 0.92)')
    celestialGlow.addColorStop(0.35, 'rgba(253, 224, 71, 0.35)')
    celestialGlow.addColorStop(1, 'rgba(253, 224, 71, 0)')
    ctx.fillStyle = celestialGlow
    ctx.beginPath()
    ctx.arc(230, 102, 130, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fffbeb'
    ctx.beginPath()
    ctx.arc(230, 102, 26, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = 'rgba(255, 252, 245, 0.55)'
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 290 + t * (10 + i * 2.5)) % (WORLD_WIDTH + 220)) - 110
      const cy = 62 + (i % 3) * 44
      const s = 0.8 + (i % 2) * 0.35
      ctx.beginPath()
      ctx.arc(cx, cy, 24 * s, 0, Math.PI * 2)
      ctx.arc(cx + 22 * s, cy - 8 * s, 28 * s, 0, Math.PI * 2)
      ctx.arc(cx + 48 * s, cy, 22 * s, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = theme.hillFar
    ctx.beginPath()
    ctx.moveTo(-bleedX, GROUND_Y)
    ctx.lineTo(-bleedX, 305)
    ctx.quadraticCurveTo(180, 235, 390, 315)
    ctx.quadraticCurveTo(640, 215, 860, 300)
    ctx.quadraticCurveTo(1040, 230, WORLD_WIDTH + bleedX, 290)
    ctx.lineTo(WORLD_WIDTH + bleedX, GROUND_Y)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = theme.hillNear
    ctx.beginPath()
    ctx.moveTo(-bleedX, GROUND_Y)
    ctx.lineTo(-bleedX, 342)
    ctx.quadraticCurveTo(210, 310, 480, 345)
    ctx.quadraticCurveTo(780, 295, 1020, 348)
    ctx.quadraticCurveTo(1140, 330, WORLD_WIDTH + bleedX, 340)
    ctx.lineTo(WORLD_WIDTH + bleedX, GROUND_Y)
    ctx.closePath()
    ctx.fill()

    const groundGrad = ctx.createLinearGradient(0, GROUND_Y - 14, 0, WORLD_HEIGHT + bleedY)
    groundGrad.addColorStop(0, theme.groundTop)
    groundGrad.addColorStop(0.28, '#5ea14c')
    groundGrad.addColorStop(1, theme.groundDeep)
    ctx.fillStyle = groundGrad
    ctx.fillRect(-bleedX, GROUND_Y - 12, WORLD_WIDTH + bleedX * 2, WORLD_HEIGHT - GROUND_Y + bleedY + 40)

    const laneGrad = ctx.createLinearGradient(0, GROUND_Y - 2, 0, GROUND_Y + 28)
    laneGrad.addColorStop(0, 'rgba(246, 229, 186, 0.72)')
    laneGrad.addColorStop(1, 'rgba(196, 164, 110, 0.65)')
    ctx.fillStyle = laneGrad
    ctx.fillRect(SANCTUARY_X - 20, GROUND_Y - 2, RIFT_X - SANCTUARY_X + 40, 26)
  }

  // 6. Time-Stop Global Chronostasis Sky Overlay (when Legendary freezes time!)
  if (sim.timeStopGlobalTimer > 0) {
    const intensity = Math.min(1, sim.timeStopGlobalTimer / 0.45) * 0.34
    ctx.fillStyle = `rgba(98, 38, 168, ${intensity})`
    ctx.fillRect(-bleedX, -bleedY, WORLD_WIDTH + bleedX * 2, WORLD_HEIGHT + bleedY * 2)

    // Colossal Faint Golden-Violet Clockwork Dial in the sky!
    ctx.save()
    ctx.translate(WORLD_WIDTH * 0.5, 195)
    ctx.globalAlpha = Math.min(0.45, intensity * 1.4)
    ctx.strokeStyle = '#f5d0fe'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, 142, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, 122, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      ctx.beginPath()
      ctx.moveTo(Math.cos(a) * 122, Math.sin(a) * 122)
      ctx.lineTo(Math.cos(a) * 142, Math.sin(a) * 142)
      ctx.stroke()
    }
    // Frozen Clock Hands
    ctx.strokeStyle = '#fde047'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -96)
    ctx.moveTo(0, 0)
    ctx.lineTo(68, 22)
    ctx.stroke()
    ctx.restore()
  }

  // 7. Left Structure: Spirit Sanctuary Crystal Tower (dynamic state: normal / upgraded / damaged)
  drawSanctuary(
    ctx,
    SANCTUARY_X,
    GROUND_Y + 20,
    t,
    sim.sanctuaryHp / sim.sanctuaryMaxHp,
    sim.sanctuaryHitFlash,
    sim.sanctuaryUpgradeFlash,
    sim.manaLevel,
  )

  // 8. Right Structure: Enemy Void Rift Gate (dynamic state: normal / crisis / destroyed)
  drawVoidRift(
    ctx,
    RIFT_X,
    GROUND_Y + 20,
    t,
    sim.wave,
    sim.enemyBaseHp / Math.max(1, sim.enemyBaseMaxHp),
    sim.enemyBaseHitFlash,
    sim.baseCrisisTriggered,
  )

  // 9. Ground Magic Circles (USR & Legendary Summon Effects - shared anime VFX texture)
  const chronoCircleTex = getVfxAsset('fx_chrono_circle')
  const flareTex = getVfxAsset('fx_starlight_flare')
  for (const mc of sim.magicCircles) {
    const p = mc.life / mc.maxLife
    const expand = 1 + (1 - p) * 0.35
    const texSize = mc.radius * 2.25 * expand

    ctx.save()
    ctx.translate(mc.x, mc.y)
    ctx.scale(1, 0.34)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = Math.min(0.92, p * 1.2)
    ctx.rotate(t * (mc.isLegendary ? 1.4 : 0.95))

    if (chronoCircleTex) {
      ctx.drawImage(chronoCircleTex, -texSize * 0.5, -texSize * 0.5, texSize, texSize)
    } else {
      ctx.strokeStyle = mc.color
      ctx.lineWidth = mc.isLegendary ? 5 : 3.5
      ctx.beginPath()
      ctx.arc(0, 0, mc.radius * expand, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()

    // Soft Vertical Pillar of Light on summon!
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = p * (mc.isLegendary ? 0.48 : 0.32)
    const pillarGrad = ctx.createLinearGradient(mc.x - mc.radius * 0.75, 0, mc.x + mc.radius * 0.75, 0)
    pillarGrad.addColorStop(0, 'rgba(253, 224, 71, 0)')
    pillarGrad.addColorStop(0.5, mc.isLegendary ? 'rgba(255, 251, 235, 0.9)' : 'rgba(186, 230, 253, 0.85)')
    pillarGrad.addColorStop(1, 'rgba(253, 224, 71, 0)')
    ctx.fillStyle = pillarGrad
    ctx.fillRect(mc.x - mc.radius * 0.75, 0, mc.radius * 1.5, mc.y)
    ctx.restore()
  }

  // 9.5. Boss Footstep Ground Shockwave Rings (flat on ground plane)
  for (const gr of sim.groundRings) {
    const p = gr.life / gr.maxLife
    const curR = gr.maxRadius * (0.28 + (1 - p) * 0.72)
    ctx.save()
    ctx.translate(gr.x, gr.y)
    ctx.scale(1, 0.28)
    ctx.globalAlpha = p * 0.85
    ctx.strokeStyle = gr.color
    ctx.lineWidth = 4.5 * p + 1.5
    ctx.beginPath()
    ctx.arc(0, 0, curR, 0, Math.PI * 2)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(255, 241, 242, 0.75)'
    ctx.lineWidth = 2 * p
    ctx.beginPath()
    ctx.arc(0, 0, curR * 0.78, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  // 9.7. [Stage 16 용암 히드라] 바닥 용암 장판 (Lava Pools)
  for (const pool of sim.lavaPools) {
    const fade = Math.min(1, pool.life / 0.5, (pool.maxLife - pool.life) / 0.25 + 0.2)
    const pulse = 1 + Math.sin(t * 7 + pool.x) * 0.05
    ctx.save()
    ctx.translate(pool.x, pool.y + 1)
    ctx.scale(1, 0.3)
    ctx.globalAlpha = 0.85 * fade

    const lavaGrad = ctx.createRadialGradient(0, 0, pool.radius * 0.15, 0, 0, pool.radius * pulse)
    lavaGrad.addColorStop(0, 'rgba(254, 240, 138, 0.92)')
    lavaGrad.addColorStop(0.45, 'rgba(249, 115, 22, 0.78)')
    lavaGrad.addColorStop(0.78, 'rgba(220, 38, 38, 0.55)')
    lavaGrad.addColorStop(1, 'rgba(127, 29, 29, 0)')
    ctx.fillStyle = lavaGrad
    ctx.beginPath()
    ctx.arc(0, 0, pool.radius * pulse, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, pool.radius * 0.72 * pulse, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()

    // Rising tiny molten embers above the pool
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    for (let b = 0; b < 3; b++) {
      const bp = (t * 1.6 + b * 0.33 + pool.x * 0.01) % 1
      const bx = pool.x + Math.sin(t * 4 + b * 2.2) * pool.radius * 0.55
      const by = pool.y - bp * 26
      ctx.fillStyle = b % 2 === 0 ? `rgba(254, 240, 138, ${(1 - bp) * fade})` : `rgba(249, 115, 22, ${(1 - bp) * fade})`
      ctx.beginPath()
      ctx.arc(bx, by, 3.8 * (1 - bp * 0.5), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  // 10. Draw Shadows & Entities sorted by Y for crisp overlap depth
  type RenderItem = { y: number; draw: () => void }
  const renderQueue: RenderItem[] = []

  for (const unit of sim.units) {
    renderQueue.push({
      y: unit.y,
      draw: () => {
        // Dynamic ground contact shadow (grounded vs jumping vs hovering depth!)
        const isHover =
          unit.defId === 'galaxy_whale' ||
          unit.defId === 'time_goddess' ||
          unit.defId === 'unit_hawk' ||
          unit.defId === 'unit_dragon'
        const isJumper = unit.defId === 'water_jelly'
        const shadowBaseW =
          unit.defId === 'time_goddess' || unit.defId === 'unit_dragon'
            ? 68
            : unit.defId === 'galaxy_whale' || unit.defId === 'unit_tortoise'
              ? 82
              : unit.defId === 'lightning_fox' || unit.defId === 'unit_hawk'
                ? 44
                : unit.defId === 'pebble_shield' || unit.defId === 'unit_ember'
                  ? 36
                  : 24
        const jumpMod = isJumper
          ? 1 - Math.max(0, Math.sin(((t + unit.uid * 0.37) * 1.55 % 1) * Math.PI)) * 0.25
          : isHover
            ? 0.92 + Math.sin((t + unit.uid * 0.37) * 2.5) * 0.08
            : 1
        const drawX = unit.x + unit.visualKnockbackOffset
        ctx.fillStyle = isHover ? 'rgba(10, 16, 30, 0.28)' : 'rgba(10, 16, 30, 0.42)'
        ctx.beginPath()
        ctx.ellipse(drawX, unit.y + 1, shadowBaseW * jumpMod, Math.max(5.5, shadowBaseW * 0.24 * jumpMod), 0, 0, Math.PI * 2)
        ctx.fill()

        // Gathering energy ring at feet during 0.12s windup anticipation
        if (unit.windupTimer > 0) {
          const wp = unit.windupTimer / Math.max(0.01, unit.windupDuration)
          ctx.save()
          ctx.translate(drawX, unit.y - 2)
          ctx.scale(1, 0.35)
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)'
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.arc(0, 0, Math.max(12, shadowBaseW * (0.55 + wp * 0.65)), 0, Math.PI * 2)
          ctx.stroke()
          ctx.restore()
        }

        const spawnScale = unit.spawnAnim > 0 ? 1 + Math.sin(unit.spawnAnim * Math.PI) * 0.26 : 1
        let beatScaleX = 1
        let beatScaleY = 1
        let beatOffsetX = 0
        if (unit.windupTimer > 0) {
          beatScaleX = 0.88
          beatScaleY = 1.12
          beatOffsetX = -5
        } else if (unit.attackAnim > 0.78) {
          beatScaleX = 1.22
          beatScaleY = 0.86
          beatOffsetX = 8
        }

        ctx.save()
        ctx.translate(drawX + beatOffsetX, unit.y)
        ctx.scale(spawnScale * beatScaleX, spawnScale * beatScaleY)
        drawUnitSprite(
          ctx,
          unit.defId,
          0,
          0,
          unit.radius,
          t + unit.uid * 0.37,
          unit.attackAnim,
          unit.hitFlash,
          false,
          unit.isMoving,
        )
        ctx.restore()

        // [UR 대지 거북장로] 고대 룬 에메랄드·황금 육각 대지 보호막 스프라이트 오버레이
        if (unit.shieldHp > 0 && unit.shieldTimer > 0) {
          const shR = Math.max(30, shadowBaseW * 0.88)
          const shCy = unit.y - shR * 0.8 - (isHover ? 16 : 0)
          const shieldTex = getVfxAsset('fx_tortoise_shield')
          ctx.save()
          ctx.translate(drawX, shCy)
          if (shieldTex) {
            ctx.globalCompositeOperation = 'lighter'
            ctx.globalAlpha = 0.62 + Math.sin(t * 4.5 + unit.uid) * 0.1
            ctx.rotate(Math.sin(t * 1.4 + unit.uid) * 0.12)
            const s = shR * 2.2
            ctx.drawImage(shieldTex, -s * 0.5, -s * 0.5, s, s)
          } else {
            const shGrad = ctx.createRadialGradient(-shR * 0.25, -shR * 0.25, 2, 0, 0, shR)
            shGrad.addColorStop(0, 'rgba(209, 250, 229, 0.22)')
            shGrad.addColorStop(0.68, 'rgba(52, 211, 153, 0.14)')
            shGrad.addColorStop(1, 'rgba(16, 185, 129, 0.42)')
            ctx.fillStyle = shGrad
            ctx.beginPath()
            ctx.arc(0, 0, shR, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.restore()
        }

        // 0.4s lingering elemental hit residue particles on unit
        if (unit.hitResidueTimer > 0 && unit.hitResidueKind !== 'none') {
          const rCol =
            unit.hitResidueKind === 'void'
              ? '#e879f9'
              : unit.hitResidueKind === 'electric'
                ? '#fde047'
                : unit.hitResidueKind === 'water'
                  ? '#38bdf8'
                  : unit.hitResidueKind === 'wind'
                    ? '#34d399'
                    : unit.hitResidueKind === 'earth'
                      ? '#fde047'
                      : '#fb923c'
          ctx.save()
          ctx.globalAlpha = Math.min(0.9, unit.hitResidueTimer * 2.2)
          for (let r = 0; r < 2; r++) {
            const rx = drawX + Math.sin(t * 14 + r * 3.1) * (unit.radius * 0.65)
            const ry = unit.y - unit.radius * (0.65 + r * 0.45) + Math.cos(t * 11 + r) * 6
            ctx.fillStyle = rCol
            drawStarShape(ctx, rx, ry, 4, 5.5, 2.2, t * 8 + r)
            ctx.fill()
          }
          ctx.restore()
        }

        // Unit HP Bar positioned cleanly above each evolution-tier illustration
        if (
          unit.hp < unit.maxHp ||
          unit.shieldHp > 0 ||
          unit.rarity === 'usr' ||
          unit.rarity === 'legendary'
        ) {
          const hpOffsetY =
            unit.defId === 'time_goddess'
              ? 200
              : unit.defId === 'unit_dragon'
                ? 192
                : unit.defId === 'galaxy_whale'
                  ? 182
                  : unit.defId === 'unit_tortoise'
                    ? 148
                    : unit.defId === 'lightning_fox' || unit.defId === 'unit_hawk'
                      ? 112
                      : unit.defId === 'pebble_shield' || unit.defId === 'unit_ember'
                        ? 82
                        : 66
          const barW = Math.max(40, unit.radius * 1.45)
          drawEntityHpBar(
            ctx,
            drawX,
            unit.y - hpOffsetY,
            barW,
            unit.hp / unit.maxHp,
            unit.rarity === 'legendary' ? '#fde047' : unit.rarity === 'usr' ? '#60a5fa' : '#4ade80',
          )
          if (unit.shieldHp > 0 && unit.shieldMaxHp > 0 && unit.shieldTimer > 0) {
            const shRatio = Math.max(0, Math.min(1, unit.shieldHp / unit.shieldMaxHp))
            ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'
            ctx.fillRect(drawX - barW * 0.5, unit.y - hpOffsetY - 5, barW, 3.5)
            ctx.fillStyle = '#34d399'
            ctx.fillRect(drawX - barW * 0.5, unit.y - hpOffsetY - 5, barW * shRatio, 3.5)
          }
        }
      },
    })
  }

  for (const enemy of sim.enemies) {
    renderQueue.push({
      y: enemy.y,
      draw: () => {
        const displayH = ENEMY_DISPLAY_HEIGHT[enemy.defId]
        const isHoverEnemy =
          enemy.defId === 'nightmare_bat' ||
          enemy.defId === 'enemy_sky_warden' ||
          enemy.defId === 'boss_star_eater' ||
          enemy.defId === 'boss_void_emperor' ||
          enemy.defId === 'boss_omega'
        const shadowW = enemy.isBoss
          ? Math.max(58, displayH * 0.36)
          : Math.max(24, displayH * 0.42)
        const drawX = enemy.x + enemy.visualKnockbackOffset
        ctx.fillStyle = isHoverEnemy ? 'rgba(10, 16, 30, 0.26)' : 'rgba(10, 16, 30, 0.44)'
        ctx.beginPath()
        ctx.ellipse(drawX, enemy.y + 1, shadowW, Math.max(6, shadowW * 0.25), 0, 0, Math.PI * 2)
        ctx.fill()

        let beatScaleX = 1
        let beatScaleY = 1
        let beatOffsetX = 0
        if (enemy.windupTimer > 0) {
          beatScaleX = 0.9
          beatScaleY = 1.1
          beatOffsetX = 5
        } else if (enemy.attackAnim > 0.78) {
          beatScaleX = 1.22
          beatScaleY = 0.86
          beatOffsetX = -8
        }

        ctx.save()
        ctx.translate(drawX + beatOffsetX, enemy.y)
        ctx.scale(beatScaleX, beatScaleY)
        drawEnemySprite(
          ctx,
          enemy.defId,
          0,
          0,
          enemy.radius,
          t + enemy.uid * 0.29,
          enemy.isBoss,
          enemy.primaryColor,
          enemy.accentColor,
          enemy.attackAnim,
          enemy.hitFlash,
          enemy.freezeTimer > 0,
          enemy.isMoving,
          Boolean(enemy.isEnraged),
        )
        ctx.restore()

        // 0.15s crimson omen eye/attack telegraph flash before enemy strike
        if (enemy.windupTimer > 0) {
          const glintX = drawX - enemy.radius * 0.45
          const glintY = enemy.y - displayH * 0.62 - (isHoverEnemy ? 16 : 0)
          const glintAlpha = 0.55 + Math.sin(t * 42) * 0.45
          ctx.save()
          ctx.globalAlpha = glintAlpha
          ctx.fillStyle = '#f43f5e'
          drawStarShape(ctx, glintX, glintY, 4, enemy.isBoss ? 18 : 12, enemy.isBoss ? 5 : 3.5, t * 6)
          ctx.fill()
          ctx.fillStyle = '#fff1f2'
          drawStarShape(ctx, glintX, glintY, 4, enemy.isBoss ? 9 : 6, enemy.isBoss ? 2.5 : 1.8, t * 6)
          ctx.fill()
          ctx.restore()
        }

        // 0.4s lingering elemental hit residue on enemy
        if (enemy.hitResidueTimer > 0 && enemy.hitResidueKind !== 'none') {
          const rCol =
            enemy.hitResidueKind === 'electric'
              ? '#fde047'
              : enemy.hitResidueKind === 'water'
                ? '#38bdf8'
                : enemy.hitResidueKind === 'wind'
                  ? '#34d399'
                  : enemy.hitResidueKind === 'earth'
                    ? '#fde047'
                    : enemy.hitResidueKind === 'fire'
                      ? '#fb923c'
                      : '#c084fc'
          ctx.save()
          ctx.globalAlpha = Math.min(0.9, enemy.hitResidueTimer * 2.2)
          for (let r = 0; r < 2; r++) {
            const rx = drawX + Math.cos(t * 15 + r * 2.7) * (enemy.radius * 0.72)
            const ry = enemy.y - displayH * (0.45 + r * 0.25) + Math.sin(t * 12 + r) * 6
            ctx.fillStyle = rCol
            drawStarShape(ctx, rx, ry, 4, 5.5, 2.2, t * 9 + r)
            ctx.fill()
          }
          ctx.restore()
        }

        // [LR 이그니스 드래곤] 3초 불꽃 화상(Burn DoT) 시각화 이펙트
        if (enemy.burnTimer > 0) {
          ctx.save()
          ctx.globalCompositeOperation = 'lighter'
          const burnAlpha = Math.min(0.88, enemy.burnTimer * 0.8 + 0.25)
          for (let f = 0; f < 3; f++) {
            const phase = (t * 2.4 + f * 0.33) % 1
            const fx = drawX + Math.sin(t * 8 + f * 2.4) * (enemy.radius * 0.55)
            const fy = enemy.y - displayH * (0.28 + phase * 0.52)
            const fr = (enemy.isBoss ? 11 : 7) * (1 - phase * 0.55)
            const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr * 1.4)
            fg.addColorStop(0, `rgba(254, 240, 138, ${burnAlpha * (1 - phase * 0.4)})`)
            fg.addColorStop(0.55, `rgba(249, 115, 22, ${burnAlpha * 0.75 * (1 - phase * 0.5)})`)
            fg.addColorStop(1, 'rgba(220, 38, 38, 0)')
            ctx.fillStyle = fg
            ctx.beginPath()
            ctx.arc(fx, fy, fr * 1.4, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.restore()
        }

        if (enemy.isBoss && enemy.statusImmuneTimer > 0) {
          // Shimmering Status Immunity Barrier Ring around Boss illustration
          const ringY = enemy.y - displayH * 0.52 - (isHoverEnemy ? 20 : 0)
          const ringR = displayH * 0.54
          ctx.save()
          ctx.translate(enemy.x, ringY)
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)'
          ctx.lineWidth = 3.2
          ctx.setLineDash([10, 6])
          ctx.beginPath()
          ctx.arc(0, 0, ringR, t * 2.5, t * 2.5 + Math.PI * 2)
          ctx.stroke()
          ctx.setLineDash([])
          ctx.restore()
        }

        if (enemy.stunTimer > 0) {
          // Spinning golden stun stars from Meteor Strike active ultimate!
          const stunY = enemy.y - displayH - (isHoverEnemy ? 20 : 6)
          ctx.save()
          for (let s = 0; s < 3; s++) {
            const a = t * 6.5 + (s * Math.PI * 2) / 3
            const sx = drawX + Math.cos(a) * Math.max(18, enemy.radius * 0.65)
            const sy = stunY + Math.sin(a) * 6
            ctx.fillStyle = s % 2 === 0 ? '#fde047' : '#ffffff'
            drawStarShape(ctx, sx, sy, 4, 6.5, 2.5, t * 4 + s)
            ctx.fill()
          }
          ctx.restore()
        }

        if (enemy.hp < enemy.maxHp || enemy.isBoss) {
          const hoverExtra = enemy.defId === 'boss_star_eater' ? 28 : isHoverEnemy ? 22 : 0
          const hpOffsetY = displayH + hoverExtra + (enemy.isBoss ? 14 : 10)
          drawEntityHpBar(
            ctx,
            enemy.x,
            enemy.y - hpOffsetY,
            enemy.isBoss ? 104 : Math.max(38, enemy.radius * 1.45),
            enemy.hp / enemy.maxHp,
            enemy.freezeTimer > 0 ? '#c084fc' : enemy.isBoss ? '#fb7185' : '#f43f5e',
          )
        }
      },
    })
  }

  renderQueue.sort((a, b) => a.y - b.y)
  for (const item of renderQueue) item.draw()

  // 10.5. Boss Entrance Red Warning Shockwaves (sweeping right-to-left!)
  for (const bs of sim.bossShockwaves) {
    const p = bs.life / bs.maxLife
    ctx.save()
    ctx.globalAlpha = Math.min(1, p * 1.4)

    // Crimson sweeping energy wall
    const wallWidth = 175
    const wallGrad = ctx.createLinearGradient(bs.x - 24, GROUND_Y, bs.x + wallWidth, GROUND_Y)
    wallGrad.addColorStop(0, 'rgba(255, 228, 230, 0.95)')
    wallGrad.addColorStop(0.22, 'rgba(244, 63, 94, 0.82)')
    wallGrad.addColorStop(0.65, 'rgba(159, 18, 57, 0.42)')
    wallGrad.addColorStop(1, 'rgba(159, 18, 57, 0)')
    ctx.fillStyle = wallGrad

    ctx.beginPath()
    ctx.moveTo(bs.x + wallWidth, GROUND_Y + 20)
    ctx.lineTo(bs.x + wallWidth, GROUND_Y - 290)
    ctx.quadraticCurveTo(bs.x - 42, GROUND_Y - 145, bs.x - 10, GROUND_Y + 20)
    ctx.closePath()
    ctx.fill()

    // Glowing Crimson Leading Shock Arc
    ctx.strokeStyle = '#fda4af'
    ctx.lineWidth = 6 * p
    ctx.beginPath()
    ctx.moveTo(bs.x + 18, GROUND_Y - 285)
    ctx.quadraticCurveTo(bs.x - 46, GROUND_Y - 140, bs.x - 10, GROUND_Y + 18)
    ctx.stroke()

    ctx.strokeStyle = '#f43f5e'
    ctx.lineWidth = 12 * p
    ctx.globalAlpha = p * 0.45
    ctx.stroke()
    ctx.restore()
  }

  // 11. Cosmic Tidal Shockwaves (USR Galaxy Baby Whale!)
  for (const tw of sim.tidalWaves) {
    const p = tw.life / tw.maxLife
    ctx.save()
    ctx.globalAlpha = Math.min(1, p * 1.4)
    const waveHeight = tw.isUltimate ? 250 : 120
    const grad = ctx.createLinearGradient(tw.x - tw.width, GROUND_Y, tw.x + 20, GROUND_Y)
    grad.addColorStop(0, 'rgba(56, 189, 248, 0)')
    grad.addColorStop(0.55, tw.isUltimate ? 'rgba(59, 130, 246, 0.65)' : 'rgba(56, 189, 248, 0.52)')
    grad.addColorStop(0.88, 'rgba(186, 230, 253, 0.9)')
    grad.addColorStop(1, 'rgba(254, 240, 138, 0.95)')
    ctx.fillStyle = grad

    ctx.beginPath()
    ctx.moveTo(tw.x - tw.width, GROUND_Y + 14)
    ctx.quadraticCurveTo(tw.x - tw.width * 0.2, GROUND_Y - waveHeight * 1.12, tw.x + 26, GROUND_Y - waveHeight * 0.58)
    ctx.quadraticCurveTo(tw.x - 10, GROUND_Y - waveHeight * 0.28, tw.x + 14, GROUND_Y + 14)
    ctx.closePath()
    ctx.fill()

    // Cresting Starlight Foam
    ctx.strokeStyle = '#fef08a'
    ctx.lineWidth = tw.isUltimate ? 4 : 2.5
    ctx.beginPath()
    ctx.moveTo(tw.x - tw.width * 0.35, GROUND_Y - waveHeight * 0.72)
    ctx.quadraticCurveTo(tw.x + 14, GROUND_Y - waveHeight * 0.9, tw.x + 26, GROUND_Y - waveHeight * 0.58)
    ctx.stroke()

    // Floating stars inside wave
    for (let s = 0; s < (tw.isUltimate ? 6 : 3); s++) {
      ctx.fillStyle = s % 2 === 0 ? '#fef08a' : '#ffffff'
      drawStarShape(
        ctx,
        tw.x - 18 - s * 22,
        GROUND_Y - 25 - ((s * 41) % Math.max(30, waveHeight - 40)),
        4,
        tw.isUltimate ? 8 : 5,
        3,
        t * 5 + s,
      )
      ctx.fill()
    }
    ctx.restore()
  }

  // 12. Chain Lightning Arcs (SR Lightning Fox!)
  for (const cl of sim.chainLightnings) {
    const p = cl.life / cl.maxLife
    ctx.save()
    ctx.globalAlpha = p
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    for (let i = 0; i < cl.points.length - 1; i++) {
      const a = cl.points[i]
      const b = cl.points[i + 1]
      const segments = 5

      // Outer golden-cyan glow
      ctx.strokeStyle = '#38bdf8'
      ctx.lineWidth = 8 * p
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      const jitterPts: Array<{ x: number; y: number }> = []
      for (let s = 1; s < segments; s++) {
        const frac = s / segments
        const jx = a.x + (b.x - a.x) * frac + (Math.random() - 0.5) * 20
        const jy = a.y + (b.y - a.y) * frac + (Math.random() - 0.5) * 26
        jitterPts.push({ x: jx, y: jy })
        ctx.lineTo(jx, jy)
      }
      ctx.lineTo(b.x, b.y)
      ctx.stroke()

      // Inner blinding white-gold bolt
      ctx.strokeStyle = '#fffbeb'
      ctx.lineWidth = 3 * p
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      for (const jp of jitterPts) ctx.lineTo(jp.x, jp.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }
    ctx.restore()
  }

  // 13. Screen-Splitting Rainbow Starlight Laser Barrage (LEGENDARY Chronoa!)
  for (const rl of sim.rainbowLasers) {
    const p = rl.life / rl.maxLife
    const beamH = rl.width * Math.sin(Math.min(1, p * 1.45) * Math.PI * 0.5)
    const beamLen = rl.endX - rl.startX

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = Math.min(1, p * 1.35)

    // Wide Soft Prismatic Outer Halo
    const rainbow = ctx.createLinearGradient(0, rl.y - beamH * 1.15, 0, rl.y + beamH * 1.15)
    rainbow.addColorStop(0, 'rgba(244, 114, 182, 0)')
    rainbow.addColorStop(0.22, 'rgba(244, 114, 182, 0.52)')
    rainbow.addColorStop(0.4, 'rgba(253, 224, 71, 0.68)')
    rainbow.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)')
    rainbow.addColorStop(0.6, 'rgba(56, 189, 248, 0.68)')
    rainbow.addColorStop(0.78, 'rgba(192, 132, 252, 0.52)')
    rainbow.addColorStop(1, 'rgba(192, 132, 252, 0)')
    ctx.fillStyle = rainbow
    ctx.fillRect(rl.startX, rl.y - beamH * 1.15, beamLen, beamH * 2.3)

    // Soft Glowing Starlight Core
    const coreGrad = ctx.createLinearGradient(0, rl.y - beamH * 0.34, 0, rl.y + beamH * 0.34)
    coreGrad.addColorStop(0, 'rgba(255, 251, 235, 0)')
    coreGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)')
    coreGrad.addColorStop(1, 'rgba(255, 251, 235, 0)')
    ctx.fillStyle = coreGrad
    ctx.fillRect(rl.startX, rl.y - beamH * 0.34, beamLen, beamH * 0.68)

    // Dual Oscillating Starlight Energy Ribbons along the beam
    for (let r = 0; r < 2; r++) {
      ctx.strokeStyle = r === 0 ? 'rgba(253, 224, 71, 0.65)' : 'rgba(125, 211, 252, 0.65)'
      ctx.lineWidth = 3.2
      ctx.beginPath()
      const step = 36
      for (let x = rl.startX; x <= rl.endX; x += step) {
        const wave = Math.sin((x - rl.startX) * 0.022 - t * 22 + r * Math.PI) * (beamH * 0.36)
        if (x === rl.startX) ctx.moveTo(x, rl.y + wave)
        else ctx.lineTo(x, rl.y + wave)
      }
      ctx.stroke()
    }

    // Muzzle Chrono Magic Circle (vertical perspective) + Starlight Flare
    if (chronoCircleTex) {
      const mSize = beamH * 2.2
      ctx.save()
      ctx.translate(rl.startX + 8, rl.y)
      ctx.scale(0.36, 1)
      ctx.rotate(t * 3.2)
      ctx.globalAlpha = Math.min(0.9, p * 1.4)
      ctx.drawImage(chronoCircleTex, -mSize * 0.5, -mSize * 0.5, mSize, mSize)
      ctx.restore()
    }

    if (flareTex) {
      const fSize = beamH * 2.4
      ctx.save()
      ctx.translate(rl.startX + 6, rl.y)
      ctx.rotate(t * 1.5)
      ctx.drawImage(flareTex, -fSize * 0.5, -fSize * 0.5, fSize, fSize)
      ctx.restore()

      // Streaming soft starlight lens flares rushing down the beam
      for (let k = 0; k < 7; k++) {
        const lx = rl.startX + ((t * 920 + k * 155) % Math.max(80, beamLen))
        const ly = rl.y + Math.sin(k * 2.1 + t * 8) * beamH * 0.42
        const s = 24 + (k % 3) * 8
        ctx.drawImage(flareTex, lx - s * 0.5, ly - s * 0.5, s, s)
      }
    }
    ctx.restore()
  }

  // 13.5. Luminous Ranged & Magic Projectiles with Starlight / Droplet Tail Trail
  for (const pr of sim.projectiles) {
    const p = Math.max(0, pr.life / pr.maxLife)
    ctx.save()
    ctx.globalAlpha = Math.min(1, p * 1.8)

    if (pr.kind === 'water_droplet') {
      // 푸딩슬라임: 반투명 하늘색 물방울 탄
      ctx.fillStyle = 'rgba(56, 189, 248, 0.55)'
      ctx.beginPath()
      ctx.arc(pr.x, pr.y, pr.size * 1.15, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#bae6fd'
      ctx.beginPath()
      ctx.arc(pr.x, pr.y, pr.size * 0.72, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(pr.x - pr.size * 0.25, pr.y - pr.size * 0.25, pr.size * 0.28, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      continue
    }

    if (pr.kind === 'tornado_blade') {
      // [SR 바람 매] 전용 질풍 회오리 투사체 스프라이트 (fx_hawk_tornado.png)
      const angle = Math.atan2(pr.targetY - pr.startY, pr.targetX - pr.startX)
      const hawkTex = getVfxAsset('fx_hawk_tornado')
      ctx.save()
      ctx.translate(pr.x, pr.y)
      ctx.rotate(angle)
      ctx.globalCompositeOperation = 'lighter'
      if (hawkTex) {
        const s = pr.size * 5.2
        ctx.drawImage(hawkTex, -s * 0.5, -s * 0.5, s, s)
      } else {
        const r = pr.size * 1.85
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.85)'
        ctx.lineWidth = Math.max(3, pr.size * 0.65)
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.arc(-r * 0.25, 0, r, -Math.PI * 0.44, Math.PI * 0.44)
        ctx.stroke()
      }
      ctx.restore()
      ctx.restore()
      continue
    }

    if (pr.kind === 'light_spear') {
      // [천공 파수꾼] 원거리 황금 빛창 투척
      const angle = Math.atan2(pr.targetY - pr.startY, pr.targetX - pr.startX)
      ctx.save()
      ctx.translate(pr.x, pr.y)
      ctx.rotate(angle)
      ctx.globalCompositeOperation = 'lighter'
      const len = pr.size * 3.4
      const spearGrad = ctx.createLinearGradient(-len, 0, len * 0.45, 0)
      spearGrad.addColorStop(0, 'rgba(250, 204, 21, 0)')
      spearGrad.addColorStop(0.55, 'rgba(250, 204, 21, 0.92)')
      spearGrad.addColorStop(1, '#ffffff')
      ctx.strokeStyle = spearGrad
      ctx.lineWidth = 4.5
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(-len, 0)
      ctx.lineTo(len * 0.45, 0)
      ctx.stroke()

      // Diamond radiant spearhead
      ctx.fillStyle = '#fffbeb'
      ctx.beginPath()
      ctx.moveTo(len * 0.6, 0)
      ctx.lineTo(len * 0.05, -6.5)
      ctx.lineTo(len * 0.22, 0)
      ctx.lineTo(len * 0.05, 6.5)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
      ctx.restore()
      continue
    }

    if (pr.kind === 'hydra_fireball' || pr.kind === 'omega_meteor') {
      // [용암 히드라 화염구 / 차원 파괴자 오메가 차원 유성]
      const tailFrac = pr.kind === 'omega_meteor' ? 0.56 : 0.42
      const trailX = pr.x + (pr.startX - pr.x) * tailFrac
      const trailY = pr.y + (pr.startY - pr.y) * tailFrac
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const tg = ctx.createLinearGradient(trailX, trailY, pr.x, pr.y)
      tg.addColorStop(0, 'rgba(255,255,255,0)')
      tg.addColorStop(0.55, pr.color)
      tg.addColorStop(1, pr.coreColor)
      ctx.strokeStyle = tg
      ctx.lineWidth = pr.size * 1.15
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(trailX, trailY)
      ctx.lineTo(pr.x, pr.y)
      ctx.stroke()

      const og = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, pr.size * 1.65)
      og.addColorStop(0, '#ffffff')
      og.addColorStop(0.35, pr.coreColor)
      og.addColorStop(0.7, pr.color)
      og.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = og
      ctx.beginPath()
      ctx.arc(pr.x, pr.y, pr.size * 1.65, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      ctx.restore()
      continue
    }

    // Tapered glowing starlight tail streak back toward origin
    const tailFrac = pr.kind === 'star_meteor' ? 0.52 : 0.34
    const trailX = pr.x + (pr.startX - pr.x) * tailFrac
    const trailY = pr.y + (pr.startY - pr.y) * tailFrac
    const tailGrad = ctx.createLinearGradient(trailX, trailY, pr.x, pr.y)
    tailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)')
    tailGrad.addColorStop(0.55, pr.color)
    tailGrad.addColorStop(1, pr.coreColor)
    ctx.strokeStyle = tailGrad
    ctx.lineWidth = pr.size * (pr.kind === 'star_meteor' ? 1.1 : 0.92)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(trailX, trailY)
    ctx.lineTo(pr.x, pr.y)
    ctx.stroke()

    // Subtle trailing star motes along tail
    for (let m = 1; m <= 2; m++) {
      const mx = pr.x + (trailX - pr.x) * (m * 0.38)
      const my = pr.y + (trailY - pr.y) * (m * 0.38)
      ctx.fillStyle = pr.coreColor
      drawStarShape(ctx, mx, my, 4, pr.size * (0.42 - m * 0.08), pr.size * 0.14, t * 8 + m)
      ctx.fill()
    }

    // Outer orb glow + bright core
    const orbGrad = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, pr.size * 1.45)
    orbGrad.addColorStop(0, pr.coreColor)
    orbGrad.addColorStop(0.55, pr.color)
    orbGrad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = orbGrad
    ctx.beginPath()
    ctx.arc(pr.x, pr.y, pr.size * 1.45, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(pr.x, pr.y, pr.size * 0.45, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 13.8. Restrained Unit & Enemy Hit Impact Effects
  for (const hi of sim.hitImpacts) {
    const p = Math.max(0, hi.life / hi.maxLife)
    const prog = 1 - p
    ctx.save()
    ctx.translate(hi.x, hi.y)
    ctx.rotate(hi.angle)
    ctx.globalAlpha = Math.min(1, p * 1.35)

    if (hi.kind === 'slash') {
      // Pebble Shield semi-circular crescent slash arc
      const r = hi.radius * (0.8 + prog * 0.32)
      ctx.strokeStyle = hi.color
      ctx.lineWidth = Math.max(2, 9 * p)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(0, 0, r, -Math.PI * 0.45, Math.PI * 0.45)
      ctx.stroke()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1, 4 * p)
      ctx.beginPath()
      ctx.arc(2, 0, r * 0.94, -Math.PI * 0.38, Math.PI * 0.38)
      ctx.stroke()
    } else if (hi.kind === 'lightning_arc') {
      // Lightning Fox jagged golden-cyan electric dash arc
      const r = hi.radius * (0.85 + prog * 0.28)
      ctx.strokeStyle = hi.color
      ctx.lineWidth = Math.max(1.5, 5.5 * p)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-r * 0.55, -r * 0.42)
      ctx.lineTo(0, -r * 0.12)
      ctx.lineTo(-r * 0.18, r * 0.1)
      ctx.lineTo(r * 0.72, r * 0.35)
      ctx.stroke()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1, 2.5 * p)
      ctx.stroke()
    } else if (hi.kind === 'water_ripple') {
      // Water Jelly / Galaxy Whale / Time Goddess expanding ripple ring
      const r = hi.radius * (0.35 + prog * 0.85)
      ctx.strokeStyle = hi.color
      ctx.lineWidth = Math.max(1.5, 4.2 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1, 2 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2)
      ctx.stroke()
    } else if (hi.kind === 'water_splash') {
      // 푸딩슬라임: 바닥 동심원 물파동 + 물방울 4개 튐
      const r = hi.radius * (0.3 + prog * 0.95)
      ctx.save()
      ctx.scale(1, 0.36)
      ctx.strokeStyle = hi.color
      ctx.lineWidth = Math.max(1.5, 4 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1, 2.2 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
      for (let d = 0; d < 4; d++) {
        const ang = -Math.PI * 0.82 + (d * Math.PI * 0.55) / 3
        const dist = hi.radius * (0.3 + prog * 0.9)
        const dx = Math.cos(ang) * dist
        const dy = Math.sin(ang) * dist * 0.7 - Math.sin(prog * Math.PI) * 14
        ctx.fillStyle = d % 2 === 0 ? hi.color : hi.coreColor
        ctx.beginPath()
        ctx.arc(dx, dy, Math.max(1.5, 4.2 * p), 0, Math.PI * 2)
        ctx.fill()
      }
    } else if (hi.kind === 'shield_bash') {
      // 조약돌 방패: 전방 부채꼴 황토·백색 충격파 아크
      const r = hi.radius * (0.65 + prog * 0.45)
      ctx.strokeStyle = hi.color
      ctx.lineWidth = Math.max(2, 11 * p)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(0, 0, r, -Math.PI * 0.38, Math.PI * 0.38)
      ctx.stroke()
      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.5, 5 * p)
      ctx.beginPath()
      ctx.arc(3, 0, r * 0.88, -Math.PI * 0.32, Math.PI * 0.32)
      ctx.stroke()
    } else if (hi.kind === 'meteor_nebula') {
      // 루나 웨일: 보라·하늘색 성운 파동
      const r = hi.radius * (0.35 + prog * 0.95)
      const neb = ctx.createRadialGradient(0, 0, 2, 0, 0, r)
      neb.addColorStop(0, 'rgba(125, 211, 252, 0.7)')
      neb.addColorStop(0.6, 'rgba(168, 85, 247, 0.45)')
      neb.addColorStop(1, 'rgba(168, 85, 247, 0)')
      ctx.fillStyle = neb
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.5, 3.5 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2)
      ctx.stroke()
    } else if (hi.kind === 'chrono_pillar') {
      // 크로노아: 하늘에서 내리꽂히는 황금·에메랄드 시간의 빛기둥
      const w = hi.radius * (0.45 + Math.sin(prog * Math.PI) * 0.45)
      const pGrad = ctx.createLinearGradient(-w, 0, w, 0)
      pGrad.addColorStop(0, 'rgba(253, 224, 71, 0)')
      pGrad.addColorStop(0.35, 'rgba(52, 211, 153, 0.65)')
      pGrad.addColorStop(0.5, 'rgba(255, 251, 235, 0.95)')
      pGrad.addColorStop(0.65, 'rgba(253, 224, 71, 0.65)')
      pGrad.addColorStop(1, 'rgba(253, 224, 71, 0)')
      ctx.fillStyle = pGrad
      ctx.fillRect(-w, -360, w * 2, 368)
    } else if (hi.kind === 'firefly_spark') {
      const fx = getVfxAsset('fx_firefly_spark')
      if (fx && fx.complete && fx.naturalWidth > 0) {
        const size = hi.radius * (1.5 + prog * 0.9)
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = Math.min(0.92, p * 1.3)
        ctx.rotate(prog * 1.2)
        ctx.drawImage(fx, -size * 0.5, -size * 0.5, size, size)
        ctx.restore()
      }
    } else if (hi.kind === 'mushroom_spore') {
      const fx = getVfxAsset('fx_mushroom_spore')
      if (fx && fx.complete && fx.naturalWidth > 0) {
        const size = hi.radius * (1.6 + prog * 0.95)
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = Math.min(0.88, p * 1.25)
        ctx.rotate(-prog * 0.9)
        ctx.drawImage(fx, -size * 0.5, -size * 0.5, size, size)
        ctx.restore()
      }
    } else if (hi.kind === 'coral_wave') {
      const fx = getVfxAsset('fx_coral_wave')
      if (fx && fx.complete && fx.naturalWidth > 0) {
        const size = hi.radius * (1.4 + prog * 1.15)
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = Math.min(0.9, p * 1.35)
        ctx.drawImage(fx, -size * 0.5, -size * 0.5, size, size)
        ctx.restore()
      }
    } else if (hi.kind === 'burst') {
      // Crit / Heavy Hit crisp shockwave ring + 4-point flare
      const r = hi.radius * (0.35 + prog * 0.85)
      ctx.strokeStyle = hi.color
      ctx.lineWidth = Math.max(1.5, 4.5 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.stroke()

      ctx.fillStyle = hi.coreColor
      drawStarShape(ctx, 0, 0, 4, hi.radius * 0.55 * p, hi.radius * 0.15 * p, prog * 1.4)
      ctx.fill()
    } else if (hi.kind === 'claw') {
      // Spiky Hog 3 sharp orange claw slash marks
      const r = hi.radius
      ctx.strokeStyle = hi.color
      ctx.lineWidth = Math.max(1.4, 4.2 * p)
      ctx.lineCap = 'round'
      for (let k = -1; k <= 1; k++) {
        const oy = k * 9
        ctx.beginPath()
        ctx.moveTo(r * 0.55, oy - r * 0.36)
        ctx.quadraticCurveTo(-r * 0.1, oy, -r * 0.65, oy + r * 0.36)
        ctx.stroke()
      }
      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1, 1.8 * p)
      ctx.beginPath()
      ctx.moveTo(r * 0.45, -r * 0.28)
      ctx.lineTo(-r * 0.55, r * 0.28)
      ctx.stroke()
    } else if (hi.kind === 'shield_ripple') {
      // Dark Turtle emerald hexagonal shield barrier ripple facing left
      const r = hi.radius * (0.65 + prog * 0.42)
      ctx.strokeStyle = hi.color
      ctx.fillStyle = 'rgba(52, 211, 153, 0.16)'
      ctx.lineWidth = Math.max(1.5, 3.6 * p)
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 6
        const hx = Math.cos(a) * r * 0.72
        const hy = Math.sin(a) * r
        if (i === 0) ctx.moveTo(hx, hy)
        else ctx.lineTo(hx, hy)
      }
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = 1.6 * p
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.52, -Math.PI * 0.45, Math.PI * 0.45)
      ctx.stroke()
    } else if (hi.kind === 'void_vortex') {
      // Nightmare Bat / Void Emperor swirling purple-pink magic circle vortex on impact
      const r = hi.radius * (0.55 + prog * 0.5)
      ctx.rotate(prog * Math.PI * 1.8)
      ctx.strokeStyle = hi.color
      ctx.lineWidth = Math.max(1.5, 3.2 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1, 2.2 * p)
      drawStarShape(ctx, 0, 0, 6, r * 0.84, r * 0.42)
      ctx.stroke()
    } else if (hi.kind === 'boss_thunderbolt') {
      // 1. 먹구름 슬라임 대왕: 분홍빛 낙뢰 기둥 + 전류 파동 (투명도 절제)
      ctx.globalAlpha = Math.min(0.75, p * 1.15)
      const colW = hi.radius * 0.42 * p
      const colGrad = ctx.createLinearGradient(-colW, 0, colW, 0)
      colGrad.addColorStop(0, 'rgba(244, 114, 182, 0)')
      colGrad.addColorStop(0.5, hi.color)
      colGrad.addColorStop(1, 'rgba(244, 114, 182, 0)')
      ctx.fillStyle = colGrad
      ctx.fillRect(-colW, -250, colW * 2, 250)

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.5, 4 * p)
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-6, -245)
      ctx.lineTo(12, -170)
      ctx.lineTo(-14, -105)
      ctx.lineTo(10, -45)
      ctx.lineTo(0, 0)
      ctx.stroke()
    } else if (hi.kind === 'boss_lava_slam') {
      // 2. 가시 철갑 거북왕: 방패 내려찍기 주황빛 용암 충격파
      ctx.globalAlpha = Math.min(0.78, p * 1.2)
      const r = hi.radius * (0.45 + prog * 0.72)
      const domeGrad = ctx.createRadialGradient(0, -10, 4, 0, -10, r)
      domeGrad.addColorStop(0, 'rgba(254, 240, 138, 0.75)')
      domeGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.45)')
      domeGrad.addColorStop(1, 'rgba(234, 88, 12, 0)')
      ctx.fillStyle = domeGrad
      ctx.beginPath()
      ctx.arc(0, 0, r, Math.PI, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.5, 4.5 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.92, Math.PI * 1.05, Math.PI * 1.95)
      ctx.stroke()
    } else if (hi.kind === 'boss_crimson_fist') {
      // 3. 태엽 심연 골렘: 진홍색 주먹 강타 파동
      ctx.globalAlpha = Math.min(0.76, p * 1.2)
      const r = hi.radius * (0.4 + prog * 0.78)
      const fistGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, r)
      fistGrad.addColorStop(0, 'rgba(254, 202, 202, 0.72)')
      fistGrad.addColorStop(0.45, 'rgba(220, 38, 38, 0.46)')
      fistGrad.addColorStop(1, 'rgba(153, 27, 27, 0)')
      ctx.fillStyle = fistGrad
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.5, 4 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2)
      ctx.stroke()
    } else if (hi.kind === 'boss_nebula_blast') {
      // 4. 별식자 그림자 용: 주황·보라 성운 폭발
      ctx.globalAlpha = Math.min(0.76, p * 1.2)
      const r = hi.radius * (0.42 + prog * 0.76)
      const nebGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, r)
      nebGrad.addColorStop(0, 'rgba(253, 186, 116, 0.82)')
      nebGrad.addColorStop(0.48, 'rgba(168, 85, 247, 0.48)')
      nebGrad.addColorStop(1, 'rgba(88, 28, 135, 0)')
      ctx.fillStyle = nebGrad
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.5, 2.8 * p)
      drawStarShape(ctx, 0, 0, 6, r * 0.76, r * 0.28, prog * 2.1)
      ctx.stroke()
    } else if (hi.kind === 'boss_void_ray') {
      // 5. 공허의 시계탑 군주: 지팡이에서 보라색 공허 번개 광선 + 회전 로마숫자 마법진
      ctx.globalAlpha = Math.min(0.78, p * 1.25)
      const len = hi.radius
      const rayGrad = ctx.createLinearGradient(0, -10, 0, 10)
      rayGrad.addColorStop(0, 'rgba(168, 85, 247, 0)')
      rayGrad.addColorStop(0.5, hi.color)
      rayGrad.addColorStop(1, 'rgba(168, 85, 247, 0)')
      ctx.fillStyle = rayGrad
      ctx.fillRect(0, -11 * p, len, 22 * p)

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.5, 3.2 * p)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      const segs = 6
      for (let s = 1; s < segs; s++) {
        ctx.lineTo((len * s) / segs, (s % 2 === 0 ? -1 : 1) * 9 * p)
      }
      ctx.lineTo(len, 0)
      ctx.stroke()

      // Rotating Roman-numeral clock dial at staff tip
      ctx.save()
      ctx.rotate(prog * Math.PI * 1.4)
      ctx.strokeStyle = '#fde047'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.arc(0, 0, 28, 0, Math.PI * 2)
      ctx.stroke()
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6
        ctx.beginPath()
        ctx.moveTo(Math.cos(a) * 21, Math.sin(a) * 21)
        ctx.lineTo(Math.cos(a) * 28, Math.sin(a) * 28)
        ctx.stroke()
      }
      ctx.restore()
    } else if (hi.kind === 'wood_bonk') {
      // [N 새싹 도토리] 전용 나뭇잎 회오리 & 황금 충격파 스프라이트 (fx_acorn_dash.png)
      ctx.globalCompositeOperation = 'lighter'
      const tex = getVfxAsset('fx_acorn_dash')
      const size = hi.radius * (2.1 + prog * 1.1)
      if (tex) {
        ctx.save()
        ctx.rotate(prog * 1.4)
        ctx.drawImage(tex, -size * 0.5, -size * 0.5, size, size)
        ctx.restore()
      } else {
        ctx.strokeStyle = hi.color
        ctx.lineWidth = Math.max(1.5, 4.2 * p)
        ctx.beginPath()
        ctx.arc(0, 0, hi.radius * (0.4 + prog * 0.78), 0, Math.PI * 2)
        ctx.stroke()
      }
    } else if (hi.kind === 'ember_thorns') {
      // [R 불꽃 고슴도치] 전용 마그마 불꽃 가시 폭발 스프라이트 (fx_ember_spikes.png)
      ctx.globalCompositeOperation = 'lighter'
      const tex = getVfxAsset('fx_ember_spikes')
      const size = hi.radius * (1.9 + prog * 1.15)
      if (tex) {
        ctx.save()
        ctx.rotate(prog * 0.55)
        ctx.drawImage(tex, -size * 0.5, -size * 0.5, size, size)
        ctx.restore()
      } else {
        const r = hi.radius * (0.42 + prog * 0.72)
        ctx.strokeStyle = '#f97316'
        ctx.lineWidth = Math.max(1.5, 4 * p)
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, Math.PI * 2)
        ctx.stroke()
      }
    } else if (hi.kind === 'tornado_slash') {
      // [SR 바람 매] 전용 질풍 회오리 베기 스프라이트 (fx_hawk_tornado.png)
      ctx.globalCompositeOperation = 'lighter'
      const tex = getVfxAsset('fx_hawk_tornado')
      const size = hi.radius * (1.9 + prog * 1.0)
      if (tex) {
        ctx.save()
        ctx.rotate(prog * 0.65)
        ctx.drawImage(tex, -size * 0.5, -size * 0.5, size, size)
        ctx.restore()
      } else {
        ctx.strokeStyle = hi.color
        ctx.lineWidth = Math.max(2, 7 * p)
        ctx.beginPath()
        ctx.arc(0, 0, hi.radius * (0.55 + prog * 0.58), -Math.PI * 0.48, Math.PI * 0.48)
        ctx.stroke()
      }
    } else if (hi.kind === 'earth_wave') {
      // [UR 대지 거북장로] 전용 에메랄드·황금 고대 룬 육각 보호막 충격파 스프라이트 (fx_tortoise_shield.png)
      ctx.globalCompositeOperation = 'lighter'
      const tex = getVfxAsset('fx_tortoise_shield')
      const size = hi.radius * (1.55 + prog * 0.9)
      if (tex) {
        ctx.save()
        ctx.scale(1, 0.48)
        ctx.rotate(prog * 0.9)
        ctx.drawImage(tex, -size * 0.5, -size * 0.5, size, size)
        ctx.restore()
      } else {
        ctx.strokeStyle = '#fde047'
        ctx.lineWidth = Math.max(2, 6 * p)
        ctx.beginPath()
        ctx.arc(0, 0, hi.radius * (0.32 + prog * 0.85), 0, Math.PI * 2)
        ctx.stroke()
      }
    } else if (hi.kind === 'lava_breath') {
      // [LR 이그니스 드래곤] 전용 황금·적색 용암 화염 브레스 스프라이트 (fx_dragon_breath.png)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = Math.min(0.95, p * 1.4)
      const tex = getVfxAsset('fx_dragon_breath')
      const len = hi.radius * (0.72 + Math.min(0.45, prog * 0.72))
      const h = len * 0.56
      if (tex) {
        ctx.drawImage(tex, -18, -h * 0.5, len + 26, h)
      } else {
        const coneGrad = ctx.createLinearGradient(0, 0, len, 0)
        coneGrad.addColorStop(0, 'rgba(255, 251, 235, 0.95)')
        coneGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.8)')
        coneGrad.addColorStop(1, 'rgba(185, 28, 28, 0)')
        ctx.fillStyle = coneGrad
        ctx.beginPath()
        ctx.moveTo(0, -10)
        ctx.lineTo(len, -58)
        ctx.lineTo(len, 58)
        ctx.lineTo(0, 10)
        ctx.closePath()
        ctx.fill()
      }
    } else if (hi.kind === 'crystal_shard') {
      // [수정 골렘] 보라·청록 수정 파편 비산 이펙트
      ctx.globalCompositeOperation = 'lighter'
      const r = hi.radius * (0.4 + prog * 0.8)
      for (let s = 0; s < 5; s++) {
        const a = (s * Math.PI * 2) / 5 + prog * 0.5
        const dist = r * (0.45 + prog * 0.65)
        ctx.save()
        ctx.translate(Math.cos(a) * dist, Math.sin(a) * dist)
        ctx.rotate(a)
        ctx.fillStyle = s % 2 === 0 ? hi.color : hi.coreColor
        ctx.beginPath()
        ctx.moveTo(8 * p, 0)
        ctx.lineTo(0, -3.5 * p)
        ctx.lineTo(-6 * p, 0)
        ctx.lineTo(0, 3.5 * p)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
    } else if (hi.kind === 'imp_fire_burst') {
      // [화염 임프 / 용암 히드라] 붉은 화염 폭발 궤적
      ctx.globalCompositeOperation = 'lighter'
      const r = hi.radius * (0.4 + prog * 0.82)
      const fg = ctx.createRadialGradient(0, 0, 2, 0, 0, r)
      fg.addColorStop(0, 'rgba(254, 240, 138, 0.88)')
      fg.addColorStop(0.5, 'rgba(239, 68, 68, 0.55)')
      fg.addColorStop(1, 'rgba(185, 28, 28, 0)')
      ctx.fillStyle = fg
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.5, 4 * p)
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.78, -Math.PI * 0.6, Math.PI * 0.6)
      ctx.stroke()
    } else if (hi.kind === 'crystal_spikes') {
      // [Stage 13 수정 군주] 전방 바닥에서 솟구치는 거대 보라·청록 수정 가시 광역기
      ctx.globalCompositeOperation = 'lighter'
      const rise = Math.sin(Math.min(1, prog * 2.2) * Math.PI * 0.5) * p
      const offsets = [-85, -44, 0, 44, 85]
      const heights = [62, 86, 108, 82, 58]
      for (let k = 0; k < offsets.length; k++) {
        const sx = offsets[k]
        const sh = heights[k] * rise
        const sw = 15 + (k === 2 ? 5 : 0)
        const grad = ctx.createLinearGradient(sx, 0, sx, -sh)
        grad.addColorStop(0, 'rgba(126, 34, 206, 0.85)')
        grad.addColorStop(0.55, 'rgba(168, 85, 247, 0.9)')
        grad.addColorStop(1, '#a5f3fc')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.moveTo(sx - sw, 2)
        ctx.lineTo(sx - sw * 0.35, -sh * 0.72)
        ctx.lineTo(sx, -sh)
        ctx.lineTo(sx + sw * 0.35, -sh * 0.72)
        ctx.lineTo(sx + sw, 2)
        ctx.closePath()
        ctx.fill()

        ctx.strokeStyle = '#e0f2fe'
        ctx.lineWidth = 1.6
        ctx.stroke()
      }
    } else if (hi.kind === 'colossus_laser') {
      // [Stage 19 천공의 수호석상] 전방 황금·청록 천공 레이저 빔
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = Math.min(0.88, p * 1.35)
      const len = hi.radius
      const halfH = 18 * p
      const beamGrad = ctx.createLinearGradient(0, -halfH, 0, halfH)
      beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0)')
      beamGrad.addColorStop(0.3, 'rgba(250, 204, 21, 0.78)')
      beamGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)')
      beamGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.78)')
      beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)')
      ctx.fillStyle = beamGrad
      ctx.beginPath()
      ctx.moveTo(0, -halfH * 0.55)
      ctx.lineTo(len, -halfH * 1.2)
      ctx.lineTo(len + 18, 0)
      ctx.lineTo(len, halfH * 1.2)
      ctx.lineTo(0, halfH * 0.55)
      ctx.closePath()
      ctx.fill()

      // Radiant muzzle flare at Colossus chest core
      const mg = ctx.createRadialGradient(0, 0, 2, 0, 0, 34 * p)
      mg.addColorStop(0, '#ffffff')
      mg.addColorStop(0.5, 'rgba(250, 204, 21, 0.7)')
      mg.addColorStop(1, 'rgba(56, 189, 248, 0)')
      ctx.fillStyle = mg
      ctx.beginPath()
      ctx.arc(0, 0, 34 * p, 0, Math.PI * 2)
      ctx.fill()
    } else if (hi.kind === 'omega_rift') {
      // [Stage 20 차원 파괴자 오메가] 보라/진홍 차원 균열 유성 폭발
      ctx.globalCompositeOperation = 'lighter'
      const r = hi.radius * (0.38 + prog * 0.85)
      const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, r)
      rg.addColorStop(0, 'rgba(255, 255, 255, 0.88)')
      rg.addColorStop(0.35, hi.coreColor)
      rg.addColorStop(0.68, hi.color)
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = rg
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()

      // Rotating dimensional fracture ring
      ctx.save()
      ctx.rotate(prog * Math.PI * 2.2)
      ctx.strokeStyle = hi.coreColor
      ctx.lineWidth = Math.max(1.6, 3.6 * p)
      ctx.setLineDash([12, 7])
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()
    } else if (hi.kind === 'divine_pillar') {
      // [플레이어 필살기: 여신의 축복] 하늘에서 쏟아지는 에메랄드·황금 치유의 빛기둥
      ctx.globalCompositeOperation = 'lighter'
      const w = hi.radius * (0.52 + Math.sin(prog * Math.PI) * 0.45)
      const colGrad = ctx.createLinearGradient(-w, 0, w, 0)
      colGrad.addColorStop(0, 'rgba(52, 211, 153, 0)')
      colGrad.addColorStop(0.28, 'rgba(52, 211, 153, 0.72)')
      colGrad.addColorStop(0.5, 'rgba(255, 251, 235, 0.96)')
      colGrad.addColorStop(0.72, 'rgba(253, 224, 71, 0.72)')
      colGrad.addColorStop(1, 'rgba(253, 224, 71, 0)')
      ctx.fillStyle = colGrad
      ctx.fillRect(-w, -420, w * 2, 428)

      ctx.save()
      ctx.scale(1, 0.34)
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.85)'
      ctx.lineWidth = Math.max(2, 5 * p)
      ctx.beginPath()
      ctx.arc(0, 0, hi.radius * (0.65 + prog * 0.65), 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }

    ctx.restore()
  }

  // 14. Particles
  for (const pt of sim.particles) {
    ctx.save()
    ctx.globalAlpha = pt.alpha
    ctx.translate(pt.x, pt.y)
    if (pt.rotation) ctx.rotate(pt.rotation)

    if (pt.shape === 'dust') {
      const puffR = pt.size * (1.25 - pt.alpha * 0.45)
      ctx.fillStyle = pt.color
      ctx.beginPath()
      ctx.arc(0, 0, puffR, 0, Math.PI * 2)
      ctx.fill()
    } else if (pt.shape === 'star') {
      ctx.fillStyle = pt.color
      drawStarShape(ctx, 0, 0, 4, pt.size, pt.size * 0.4)
      ctx.fill()
    } else if (pt.shape === 'ring') {
      ctx.strokeStyle = pt.color
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.arc(0, 0, pt.size * (2.2 - pt.alpha), 0, Math.PI * 2)
      ctx.stroke()
    } else if (pt.shape === 'shard') {
      ctx.fillStyle = pt.color
      ctx.beginPath()
      ctx.moveTo(0, -pt.size)
      ctx.lineTo(pt.size * 0.6, 0)
      ctx.lineTo(0, pt.size)
      ctx.lineTo(-pt.size * 0.6, 0)
      ctx.closePath()
      ctx.fill()
    } else {
      ctx.fillStyle = pt.color
      ctx.beginPath()
      ctx.arc(0, 0, pt.size * 0.65, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  // 15. Floating Damage Numbers & Callouts
  for (const ft of sim.floatingTexts) {
    const p = ft.life / ft.maxLife
    const popScale = ft.gravity ? 1 + Math.sin(Math.min(1, (1 - p) * 3.2) * Math.PI) * 0.18 : 1
    ctx.save()
    ctx.globalAlpha = Math.min(1, p * 1.65)
    const fontSize = Math.round(18 * ft.scale * popScale)
    ctx.font = `${ft.isCrit ? 900 : 700} ${fontSize}px 'Jua', 'Noto Sans KR', sans-serif`
    ctx.textAlign = 'center'
    ctx.lineWidth = ft.isCrit ? 5 : 3.5
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)'
    ctx.strokeText(ft.text, ft.x, ft.y)
    ctx.fillStyle = ft.color
    ctx.fillText(ft.text, ft.x, ft.y)
    ctx.restore()
  }

  // 15.5. Meteor Strike Eclipse Darkening (0.15s full-screen dramatic shadow)
  if (sim.meteorDarkenTimer > 0.005) {
    ctx.save()
    const darkAlpha = Math.min(0.68, (sim.meteorDarkenTimer / 0.16) * 0.68)
    ctx.fillStyle = `rgba(6, 5, 22, ${darkAlpha.toFixed(3)})`
    ctx.fillRect(-bleedX, -bleedY, WORLD_WIDTH + bleedX * 2, WORLD_HEIGHT + bleedY * 2)
    ctx.restore()
  }

  // 16. Full-screen Summon / Impact Flash
  if (sim.screenFlash > 0.01) {
    ctx.save()
    ctx.globalAlpha = sim.screenFlash
    ctx.fillStyle = sim.screenFlashColor
    ctx.fillRect(-bleedX, -bleedY, WORLD_WIDTH + bleedX * 2, WORLD_HEIGHT + bleedY * 2)
    ctx.restore()
  }

  ctx.restore()
}

function drawSanctuary(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  hpRatio: number,
  hitFlash: number,
  upgradeFlash: number,
  manaLevel: number,
): void {
  const isDestroyed = hpRatio <= 0
  const shakeX = hitFlash > 0.05 ? Math.sin(t * 68) * hitFlash * 4.5 : 0
  ctx.save()
  ctx.translate(x + 6 + shakeX, y)
  if (isDestroyed) {
    ctx.rotate(-0.06)
    ctx.translate(0, 8)
  }

  const stateId: BaseAssetId =
    hpRatio <= 0.35
      ? 'sanctuary_damaged'
      : manaLevel >= 4
        ? 'sanctuary_upgraded'
        : 'sanctuary_normal'
  const asset = getBaseAsset(stateId)

  if (asset?.ready) {
    // +10% larger scale for imposing base presence
    const drawH = stateId === 'sanctuary_upgraded' ? 227 : 214
    const aspect = asset.width / Math.max(1, asset.height)
    const drawW = drawH * aspect

    // Soft ground contact shadow beneath temple stairs
    ctx.fillStyle = 'rgba(10, 16, 30, 0.38)'
    ctx.beginPath()
    ctx.ellipse(0, -4, drawW * 0.45, 17, 0, 0, Math.PI * 2)
    ctx.fill()

    // Radiant mana glow behind sanctuary (golden when upgraded, warning rose when damaged)
    if (!isDestroyed) {
      const pulse = 1 + Math.sin(t * 3.1) * 0.05
      const glowR = (stateId === 'sanctuary_upgraded' ? 134 : 110) * pulse
      const glow = ctx.createRadialGradient(0, -drawH * 0.52, 16, 0, -drawH * 0.52, glowR)
      if (stateId === 'sanctuary_damaged') {
        const warnAlpha = 0.42 + Math.sin(t * 7.5) * 0.14
        glow.addColorStop(0, `rgba(251, 113, 133, ${warnAlpha})`)
        glow.addColorStop(1, 'rgba(251, 113, 133, 0)')
      } else if (stateId === 'sanctuary_upgraded') {
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.54)')
        glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.28)')
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)')
      } else {
        glow.addColorStop(0, 'rgba(125, 211, 252, 0.4)')
        glow.addColorStop(1, 'rgba(253, 224, 71, 0)')
      }
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(0, -drawH * 0.52, glowR, 0, Math.PI * 2)
      ctx.fill()

      // Rotating ground mana rune circle (shared anime VFX texture)
      if (manaLevel >= 2) {
        const chronoTex = getVfxAsset('fx_chrono_circle')
        ctx.save()
        ctx.translate(0, -8)
        ctx.scale(1, 0.32)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = manaLevel >= 4 ? 0.68 : 0.42
        ctx.rotate(t * 0.5)
        const runeSize = drawW * (manaLevel >= 4 ? 1.24 : 1.05)
        if (chronoTex) {
          ctx.drawImage(chronoTex, -runeSize * 0.5, -runeSize * 0.5, runeSize, runeSize)
        }
        ctx.restore()
      }
    }

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    if (isDestroyed) {
      ctx.save()
      ctx.globalAlpha = 0.65
      ctx.drawImage(asset.sprite, -drawW * 0.5, -drawH, drawW, drawH)
      ctx.restore()
    } else {
      ctx.drawImage(asset.sprite, -drawW * 0.5, -drawH, drawW, drawH)
    }

    // Rising soft starlight mana flares around intact sanctuary
    if (!isDestroyed) {
      const flareTex = getVfxAsset('fx_starlight_flare')
      const moteCount = manaLevel >= 4 ? 6 : 3
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < moteCount; i++) {
        const phase = (t * (0.42 + (i % 3) * 0.12) + i * 0.27) % 1
        const mx = Math.sin(t * 1.8 + i * 2.1) * (drawW * 0.34)
        const my = -18 - phase * (drawH * 0.9)
        const ma = Math.sin(phase * Math.PI) * 0.72
        ctx.globalAlpha = ma
        if (flareTex && stateId !== 'sanctuary_damaged') {
          const s = 16 + (i % 2) * 7
          ctx.drawImage(flareTex, mx - s * 0.5, my - s * 0.5, s, s)
        } else {
          ctx.fillStyle = stateId === 'sanctuary_damaged' ? '#fb7185' : '#7dd3fc'
          ctx.beginPath()
          ctx.arc(mx, my, 2.8, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.restore()
    }

    // Level-up upward golden/cyan light pillar (lighter additive glow)
    if (upgradeFlash > 0.02 && !isDestroyed) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = Math.min(0.85, upgradeFlash * 0.85)
      const pillarW = drawW * (0.7 + (1 - upgradeFlash) * 0.28)
      const pillarGrad = ctx.createLinearGradient(-pillarW * 0.5, 0, pillarW * 0.5, 0)
      pillarGrad.addColorStop(0, 'rgba(56, 189, 248, 0)')
      pillarGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.85)')
      pillarGrad.addColorStop(1, 'rgba(56, 189, 248, 0)')
      ctx.fillStyle = pillarGrad
      ctx.fillRect(-pillarW * 0.5, -drawH * 1.35, pillarW, drawH * 1.35)
      ctx.restore()
    }

    // Hit flash + crimson damage arc
    if (hitFlash > 0.05) {
      ctx.save()
      ctx.globalAlpha = Math.min(0.75, hitFlash * 0.82)
      ctx.drawImage(asset.flashSprite, -drawW * 0.5, -drawH, drawW, drawH)
      ctx.strokeStyle = '#fb7185'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.arc(drawW * 0.12, -drawH * 0.45, drawW * 0.36 * (1.15 - hitFlash * 0.3), -0.9, 0.9)
      ctx.stroke()
      ctx.restore()
    }

    // Destroyed smoke plumes
    if (isDestroyed) {
      for (let i = 0; i < 5; i++) {
        const phase = (t * 0.55 + i * 0.21) % 1
        const sx = Math.sin(i * 1.9 + t) * 24 + (i - 2) * 14
        const sy = -30 - phase * 110
        ctx.fillStyle = `rgba(71, 85, 105, ${(1 - phase) * 0.45})`
        ctx.beginPath()
        ctx.arc(sx, sy, 10 + phase * 18, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Label plate cleanly above spire
    const labelText = isDestroyed
      ? '성소 파괴됨'
      : stateId === 'sanctuary_upgraded'
        ? `성소 Lv.${manaLevel}`
        : '정령 성소'
    ctx.font = "700 12px 'Jua', sans-serif"
    ctx.textAlign = 'center'
    ctx.fillStyle = isDestroyed ? '#94a3b8' : stateId === 'sanctuary_damaged' ? '#fecdd3' : '#fef3c7'
    ctx.strokeStyle = 'rgba(15,23,42,0.88)'
    ctx.lineWidth = 3.2
    ctx.strokeText(labelText, 0, -drawH - 6)
    ctx.fillText(labelText, 0, -drawH - 6)

    ctx.restore()
    return
  }

  // Procedural fallback sanctuary
  const glow = ctx.createRadialGradient(0, -68, 12, 0, -68, 95)
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.42)')
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(0, -68, 95, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = hitFlash > 0.2 ? '#fda4af' : '#e2e8f0'
  ctx.strokeStyle = '#94a3b8'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(-42, -34, 84, 34, [10, 10, 4, 4])
  ctx.fill()
  ctx.stroke()

  const towerGrad = ctx.createLinearGradient(-32, -135, 32, -25)
  towerGrad.addColorStop(0, '#fffdf5')
  towerGrad.addColorStop(1, '#cbd5e1')
  ctx.fillStyle = hitFlash > 0.2 ? '#fecdd3' : towerGrad
  ctx.beginPath()
  ctx.roundRect(-30, -118, 60, 88, [26, 26, 4, 4])
  ctx.fill()
  ctx.strokeStyle = '#d97706'
  ctx.lineWidth = 2.6
  ctx.stroke()

  ctx.fillStyle = '#f59e0b'
  ctx.beginPath()
  ctx.moveTo(-36, -114)
  ctx.lineTo(0, -162)
  ctx.lineTo(36, -114)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#fde047'
  ctx.lineWidth = 2
  ctx.stroke()

  const crystalY = -74 + Math.sin(t * 3.4) * 5
  ctx.fillStyle = hpRatio > 0.3 ? '#38bdf8' : '#fb7185'
  ctx.beginPath()
  ctx.moveTo(0, crystalY - 22)
  ctx.lineTo(14, crystalY)
  ctx.lineTo(0, crystalY + 22)
  ctx.lineTo(-14, crystalY)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#e0f2fe'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.font = "700 12px 'Jua', sans-serif"
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fef3c7'
  ctx.strokeStyle = 'rgba(15,23,42,0.8)'
  ctx.lineWidth = 3
  ctx.strokeText('정령 성소', 0, -170)
  ctx.fillText('정령 성소', 0, -170)

  ctx.restore()
}

function drawVoidRift(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  stage: number,
  hpRatio: number,
  hitFlash: number,
  crisisTriggered: boolean,
): void {
  const shakeX = hitFlash > 0.05 ? Math.sin(t * 68) * hitFlash * 4 : 0
  ctx.save()
  ctx.translate(x - 10 + shakeX, y)

  const stateId: BaseAssetId =
    hpRatio <= 0
      ? 'dark_gate_destroyed'
      : crisisTriggered
        ? 'dark_gate_crisis'
        : 'dark_gate_normal'
  const asset = getBaseAsset(stateId)
  const clamped = Math.max(0, Math.min(1, hpRatio))

  if (asset?.ready) {
    const isDestroyed = stateId === 'dark_gate_destroyed'
    // +10% larger scale for imposing enemy gate presence
    const drawH = isDestroyed ? 183 : 216
    const aspect = asset.width / Math.max(1, asset.height)
    const drawW = drawH * aspect

    // Ground shadow under dark obsidian gate
    ctx.fillStyle = 'rgba(10, 12, 24, 0.44)'
    ctx.beginPath()
    ctx.ellipse(0, -4, drawW * 0.45, 17, 0, 0, Math.PI * 2)
    ctx.fill()

    // Pulsing dark portal aura & rotating abyss rune behind gate (intensifies in <=50% HP crisis, vanishes when destroyed)
    if (!isDestroyed) {
      const pulse = 1 + Math.sin(t * (crisisTriggered ? 7.2 : 3.8)) * 0.08
      const glowR = (crisisTriggered ? 136 : 108) * pulse
      const glow = ctx.createRadialGradient(0, -drawH * 0.5, 14, 0, -drawH * 0.5, glowR)
      glow.addColorStop(0, crisisTriggered ? 'rgba(244, 63, 94, 0.72)' : 'rgba(168, 85, 247, 0.52)')
      glow.addColorStop(0.58, crisisTriggered ? 'rgba(159, 18, 57, 0.36)' : 'rgba(88, 28, 135, 0.3)')
      glow.addColorStop(1, 'rgba(88, 28, 135, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(0, -drawH * 0.5, glowR, 0, Math.PI * 2)
      ctx.fill()

      // Rotating ground abyss rune (shared fx_void_vortex texture)
      const vortexTex = getVfxAsset('fx_void_vortex')
      if (vortexTex) {
        ctx.save()
        ctx.translate(0, -8)
        ctx.scale(1, 0.32)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = crisisTriggered ? 0.78 : 0.54
        ctx.rotate(-t * (crisisTriggered ? 1.2 : 0.65))
        const runeSize = drawW * 1.25
        ctx.drawImage(vortexTex, -runeSize * 0.5, -runeSize * 0.5, runeSize, runeSize)
        ctx.restore()
      }
    }

    // Subtle breathing pulse on intact gate so it feels alive
    const breatheX = isDestroyed ? 1 : 1 + Math.sin(t * (crisisTriggered ? 5.2 : 2.6)) * 0.014
    const breatheY = isDestroyed ? 1 : 1 - Math.sin(t * (crisisTriggered ? 5.2 : 2.6)) * 0.014
    ctx.save()
    ctx.scale(breatheX, breatheY)
    if (isDestroyed) {
      ctx.globalAlpha = 0.72
    }
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(asset.sprite, -drawW * 0.5, -drawH, drawW, drawH)

    if (hitFlash > 0.05) {
      ctx.save()
      ctx.globalAlpha = Math.min(0.75, hitFlash * 0.85)
      ctx.drawImage(asset.flashSprite, -drawW * 0.5, -drawH, drawW, drawH)
      ctx.strokeStyle = crisisTriggered ? '#fda4af' : '#e879f9'
      ctx.lineWidth = 3.2
      ctx.beginPath()
      ctx.arc(-drawW * 0.14, -drawH * 0.46, drawW * 0.34 * (1.15 - hitFlash * 0.3), Math.PI - 0.9, Math.PI + 0.9)
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()

    // Active Spinning Void Vortex Texture inside the portal arch
    if (!isDestroyed) {
      const vortexTex = getVfxAsset('fx_void_vortex')
      const portalCx = 0
      const portalCy = -drawH * 0.44
      const swirlSize = drawW * 0.62

      ctx.save()
      ctx.translate(portalCx, portalCy)
      ctx.globalCompositeOperation = 'lighter'
      if (vortexTex) {
        ctx.save()
        ctx.rotate(t * (crisisTriggered ? 2.2 : 1.15))
        ctx.globalAlpha = crisisTriggered ? 0.88 : 0.72
        ctx.drawImage(vortexTex, -swirlSize * 0.5, -swirlSize * 0.5, swirlSize, swirlSize)
        ctx.restore()
      }
      ctx.restore()

      // Rising soft void embers / dark spirit wisps
      const emberCount = crisisTriggered ? 8 : 5
      for (let i = 0; i < emberCount; i++) {
        const phase = (t * (0.55 + (i % 3) * 0.15) + i * 0.23) % 1
        const ex = Math.sin(t * 2.1 + i * 1.9) * (drawW * 0.34)
        const ey = -18 - phase * (drawH * 0.94)
        const ea = Math.sin(phase * Math.PI) * 0.82
        ctx.fillStyle = crisisTriggered
          ? `rgba(251, 113, 133, ${ea})`
          : i % 2 === 0
            ? `rgba(192, 132, 252, ${ea})`
            : `rgba(244, 114, 182, ${ea})`
        ctx.beginPath()
        ctx.arc(ex, ey, 2.2 + (i % 2) * 1.2, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      // Destroyed gate smoking embers
      for (let i = 0; i < 5; i++) {
        const phase = (t * 0.5 + i * 0.21) % 1
        const sx = Math.sin(i * 2.1 + t) * 24 + (i - 2) * 13
        const sy = -28 - phase * 108
        ctx.fillStyle = `rgba(71, 85, 105, ${(1 - phase) * 0.45})`
        ctx.beginPath()
        ctx.arc(sx, sy, 10 + phase * 18, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Enemy Base Siege HP Bar & Stage Label positioned cleanly above gate spires
    const barY = -drawH - 12
    const barW = 104
    const barH = 9
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'
    ctx.beginPath()
    ctx.roundRect(-barW / 2 - 1, barY - 1, barW + 2, barH + 2, 4)
    ctx.fill()
    ctx.fillStyle = crisisTriggered ? '#fb7185' : '#f43f5e'
    ctx.beginPath()
    ctx.roundRect(-barW / 2, barY, barW * clamped, barH, 3)
    ctx.fill()

    ctx.font = "700 12px 'Jua', sans-serif"
    ctx.textAlign = 'center'
    ctx.fillStyle = isDestroyed ? '#cbd5e1' : '#fda4af'
    ctx.strokeStyle = 'rgba(15,23,42,0.88)'
    ctx.lineWidth = 3.2
    ctx.strokeText(`어둠의 문 S${stage}`, 0, barY - 6)
    ctx.fillText(`어둠의 문 S${stage}`, 0, barY - 6)

    ctx.restore()
    return
  }

  // Procedural fallback void rift
  const glow = ctx.createRadialGradient(0, -68, 12, 0, -68, crisisTriggered ? 112 : 92)
  glow.addColorStop(0, crisisTriggered ? 'rgba(244, 63, 94, 0.78)' : 'rgba(244, 63, 94, 0.55)')
  glow.addColorStop(0.6, 'rgba(88, 28, 135, 0.4)')
  glow.addColorStop(1, 'rgba(88, 28, 135, 0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(0, -68, crisisTriggered ? 112 : 92, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = hitFlash > 0.25 ? '#4c1d3d' : '#1e1b2e'
  ctx.strokeStyle = crisisTriggered ? '#f43f5e' : '#6b21a8'
  ctx.lineWidth = crisisTriggered ? 4 : 3
  ctx.beginPath()
  ctx.roundRect(-36, -138, 72, 138, [36, 36, 4, 4])
  ctx.fill()
  ctx.stroke()

  const pulse = 1 + Math.sin(t * (crisisTriggered ? 7.5 : 4.5)) * 0.09
  ctx.save()
  ctx.translate(0, -68)
  ctx.scale(pulse, pulse)
  const portalGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 44)
  portalGrad.addColorStop(0, '#fda4af')
  portalGrad.addColorStop(0.45, '#be123c')
  portalGrad.addColorStop(1, '#1e1036')
  ctx.fillStyle = portalGrad
  ctx.beginPath()
  ctx.ellipse(0, 0, 24, 52, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const barW = 92
  const barH = 8
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
  ctx.beginPath()
  ctx.roundRect(-barW / 2 - 1, -158, barW + 2, barH + 2, 4)
  ctx.fill()
  ctx.fillStyle = crisisTriggered ? '#fb7185' : '#f43f5e'
  ctx.beginPath()
  ctx.roundRect(-barW / 2, -157, barW * clamped, barH, 3)
  ctx.fill()

  ctx.font = "700 12px 'Jua', sans-serif"
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fda4af'
  ctx.strokeStyle = 'rgba(15,23,42,0.85)'
  ctx.lineWidth = 3
  ctx.strokeText(`어둠의 문 S${stage}`, 0, -166)
  ctx.fillText(`어둠의 문 S${stage}`, 0, -166)

  ctx.restore()
}

function drawEntityHpBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  ratio: number,
  fillColor: string,
): void {
  const clamped = Math.max(0, Math.min(1, ratio))
  const h = 6
  const left = x - width / 2

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'
  ctx.beginPath()
  ctx.roundRect(left - 1, y - 1, width + 2, h + 2, 4)
  ctx.fill()

  ctx.fillStyle = fillColor
  ctx.beginPath()
  ctx.roundRect(left, y, width * clamped, h, 3)
  ctx.fill()
}
