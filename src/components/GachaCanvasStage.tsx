import { useEffect, useRef } from 'react'
import type { Rarity } from '../types/game'

export type GachaStagePhase = 'idle' | 'charging' | 'fakeout' | 'bursting' | 'spotlight' | 'revealed'

interface GachaCanvasStageProps {
  phase: GachaStagePhase
  auraRarity: Rarity
}

interface StarParticle {
  angle: number
  dist: number
  speed: number
  size: number
  alpha: number
  vx: number
  vy: number
  hue: string
}

interface ShockRing {
  radius: number
  maxRadius: number
  alpha: number
  color: string
  width: number
}

const AURA_COLORS: Record<Rarity, { primary: string; secondary: string; ray: string }> = {
  normal: { primary: '#94a3b8', secondary: '#e2e8f0', ray: 'rgba(203, 213, 225, 0.22)' },
  rare: { primary: '#38bdf8', secondary: '#bae6fd', ray: 'rgba(56, 189, 248, 0.28)' },
  sr: { primary: '#c084fc', secondary: '#f0abfc', ray: 'rgba(192, 132, 252, 0.34)' },
  usr: { primary: '#facc15', secondary: '#fef08a', ray: 'rgba(250, 204, 21, 0.42)' },
  legendary: { primary: '#f472b6', secondary: '#fde047', ray: 'rgba(244, 114, 182, 0.45)' },
}

const RAINBOW_HUES = ['#f472b6', '#fde047', '#34d399', '#38bdf8', '#c084fc']

export function GachaCanvasStage({ phase, auraRarity }: GachaCanvasStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const phaseRef = useRef<GachaStagePhase>(phase)
  const rarityRef = useRef<Rarity>(auraRarity)
  const prevPhaseRef = useRef<GachaStagePhase>(phase)
  const flashRef = useRef(0)
  const ringsRef = useRef<ShockRing[]>([])
  const burstParticlesRef = useRef<StarParticle[]>([])

  phaseRef.current = phase
  rarityRef.current = auraRarity

  useEffect(() => {
    const prev = prevPhaseRef.current
    prevPhaseRef.current = phase
    if (prev === phase) return

    const pal = AURA_COLORS[rarityRef.current]
    if (phase === 'fakeout' || phase === 'bursting' || phase === 'spotlight') {
      flashRef.current = phase === 'bursting' ? 0.85 : 0.55
      ringsRef.current.push({
        radius: 18,
        maxRadius: phase === 'bursting' ? 320 : 240,
        alpha: 0.95,
        color: pal.secondary,
        width: phase === 'bursting' ? 7 : 5,
      })
      if (phase === 'bursting' || phase === 'spotlight') {
        ringsRef.current.push({
          radius: 10,
          maxRadius: 210,
          alpha: 0.85,
          color: pal.primary,
          width: 4,
        })
      }
      const count = phase === 'bursting' ? 42 : 24
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22
        const spd = 110 + Math.random() * 240
        burstParticlesRef.current.push({
          angle: ang,
          dist: 8,
          speed: spd,
          size: 2.5 + Math.random() * 4.5,
          alpha: 1,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          hue:
            rarityRef.current === 'legendary'
              ? RAINBOW_HUES[i % RAINBOW_HUES.length]
              : i % 2 === 0
                ? pal.secondary
                : pal.primary,
        })
      }
    }
  }, [phase])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let last = performance.now()
    let time = 0

    // Ambient converging motes
    const motes: StarParticle[] = Array.from({ length: 34 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 34 + Math.random() * 0.4,
      dist: 60 + Math.random() * 210,
      speed: 35 + Math.random() * 65,
      size: 1.5 + Math.random() * 2.8,
      alpha: 0.35 + Math.random() * 0.65,
      vx: 0,
      vy: 0,
      hue: RAINBOW_HUES[i % RAINBOW_HUES.length],
    }))

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(300, Math.round(rect.width * dpr))
      canvas.height = Math.max(180, Math.round(rect.height * dpr))
    }
    resize()
    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt

      const w = canvas.width
      const h = canvas.height
      const cx = w * 0.5
      const cy = h * 0.5
      const curPhase = phaseRef.current
      const curRarity = rarityRef.current
      const pal = AURA_COLORS[curRarity]

      ctx.clearRect(0, 0, w, h)

      // 1. Radial God-Ray Light Beams (strong in bursting, spotlight, fakeout, subtle in charging)
      const rayStrength =
        curPhase === 'bursting'
          ? 1
          : curPhase === 'spotlight'
            ? 0.85
            : curPhase === 'fakeout'
              ? 0.72
              : curPhase === 'charging'
                ? 0.42
                : curPhase === 'revealed'
                  ? 0.16
                  : 0.12

      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const rayCount = curRarity === 'legendary' || curRarity === 'usr' ? 14 : 10
      const rayLen = Math.max(w, h) * 0.72
      for (let i = 0; i < rayCount; i++) {
        const baseAng = (Math.PI * 2 * i) / rayCount + time * (curPhase === 'spotlight' ? 0.25 : 0.45)
        const spread = 0.085 + 0.03 * Math.sin(time * 3 + i)
        const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, rayLen)
        const color =
          curRarity === 'legendary'
            ? `${RAINBOW_HUES[i % RAINBOW_HUES.length]}55`
            : pal.ray
        grad.addColorStop(0, pal.secondary)
        grad.addColorStop(0.28, color)
        grad.addColorStop(1, 'rgba(0,0,0,0)')

        ctx.globalAlpha = rayStrength * (0.45 + 0.35 * Math.sin(time * 4 + i * 1.3))
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, rayLen, baseAng - spread, baseAng + spread)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()

      // 2. Rotating Arcane Constellation Rings
      if (curPhase !== 'revealed') {
        const ringScale =
          curPhase === 'bursting'
            ? 1.25
            : curPhase === 'spotlight'
              ? 1.12
              : curPhase === 'charging' || curPhase === 'fakeout'
                ? 0.92 + Math.sin(time * 8) * 0.03
                : 0.78
        const baseR = Math.min(w, h) * 0.26 * ringScale

        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.translate(cx, cy)

        // Outer rune ring
        ctx.save()
        ctx.rotate(time * (curPhase === 'charging' || curPhase === 'fakeout' ? 1.4 : 0.4))
        ctx.strokeStyle = pal.primary
        ctx.globalAlpha = curPhase === 'idle' ? 0.26 : 0.65
        ctx.lineWidth = 2.5
        ctx.setLineDash([12, 8, 4, 8])
        ctx.beginPath()
        ctx.arc(0, 0, baseR, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()

        // Inner hexagram star ring
        ctx.save()
        ctx.rotate(-time * (curPhase === 'charging' || curPhase === 'fakeout' ? 1.9 : 0.55))
        ctx.strokeStyle = pal.secondary
        ctx.globalAlpha = curPhase === 'idle' ? 0.2 : 0.52
        ctx.lineWidth = 1.8
        const innerR = baseR * 0.74
        for (let tri = 0; tri < 2; tri++) {
          ctx.beginPath()
          for (let v = 0; v < 3; v++) {
            const a = (Math.PI * 2 * v) / 3 + (tri * Math.PI) / 3
            const px = Math.cos(a) * innerR
            const py = Math.sin(a) * innerR
            if (v === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.closePath()
          ctx.stroke()
        }
        ctx.restore()
        ctx.restore()
      }

      // 3. Converging Starlight Motes (sucked inward during charging / fakeout)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const sucking = curPhase === 'charging' || curPhase === 'fakeout'
      for (const m of motes) {
        if (sucking) {
          m.dist -= m.speed * dt * 2.2
          m.angle += dt * 1.8
          if (m.dist < 10) {
            m.dist = 150 + Math.random() * 140
            m.angle = Math.random() * Math.PI * 2
          }
        } else {
          m.angle += dt * 0.25
        }
        const mx = cx + Math.cos(m.angle) * m.dist
        const my = cy + Math.sin(m.angle) * m.dist
        ctx.globalAlpha = sucking ? m.alpha * 0.9 : m.alpha * 0.35
        ctx.fillStyle = curRarity === 'legendary' ? m.hue : pal.secondary
        ctx.beginPath()
        ctx.arc(mx, my, m.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      // 4. Expanding Shockwave Rings
      ringsRef.current = ringsRef.current.filter((ring) => {
        ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, dt * 8) + 120 * dt
        ring.alpha -= dt * 1.85
        if (ring.alpha <= 0.02) return false
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = Math.max(0, ring.alpha)
        ctx.strokeStyle = ring.color
        ctx.lineWidth = ring.width
        ctx.beginPath()
        ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
        return true
      })

      // 5. Burst Starburst Particles
      burstParticlesRef.current = burstParticlesRef.current.filter((pt) => {
        pt.dist += pt.speed * dt
        pt.speed *= Math.pow(0.25, dt)
        pt.alpha -= dt * 1.35
        if (pt.alpha <= 0.02) return false
        const px = cx + Math.cos(pt.angle) * pt.dist
        const py = cy + Math.sin(pt.angle) * pt.dist
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = Math.max(0, pt.alpha)
        ctx.fillStyle = pt.hue
        ctx.beginPath()
        ctx.arc(px, py, pt.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        return true
      })

      // 6. Screen Flash Decay
      if (flashRef.current > 0.01) {
        ctx.save()
        ctx.globalAlpha = flashRef.current * 0.65
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, w, h)
        ctx.restore()
        flashRef.current = Math.max(0, flashRef.current - dt * 2.6)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}
