import { useEffect, useState } from 'react'
import { getUnitAsset, preloadAllUnitAssets, subscribeUnitAssets, UNIT_IMAGE_PATHS } from '../engine/unitAssets'
import type { UnitId } from '../types/game'

interface UnitPortraitProps {
  unitId: UnitId
  size?: number
  className?: string
  animated?: boolean
}

export function UnitPortrait({ unitId, size = 64, className = '', animated = false }: UnitPortraitProps) {
  const [src, setSrc] = useState<string>(() => getUnitAsset(unitId)?.dataUrl ?? UNIT_IMAGE_PATHS[unitId])

  useEffect(() => {
    preloadAllUnitAssets()
    const sync = () => {
      const processed = getUnitAsset(unitId)
      if (processed?.dataUrl) {
        setSrc(processed.dataUrl)
      }
    }
    sync()
    return subscribeUnitAssets(sync)
  }, [unitId])

  return (
    <img
      src={src}
      alt={unitId}
      draggable={false}
      style={{ width: size, height: size }}
      className={`pointer-events-none block object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] ${
        animated ? 'animate-float' : ''
      } ${className}`}
    />
  )
}
