import { memo, useMemo } from 'react'
import { bossFrames } from '../pixel/bossSprites'

// Pixel-art boss: two animation frames that blink between each other (CSS steps).
// Endless-mode bosses reuse the sprite with a hue shift.
function BossArt({ id, hue = 0, className = '' }) {
  const [a, b] = useMemo(() => bossFrames(id), [id])
  return (
    <div className={`boss-art ${className}`} style={hue ? { filter: `hue-rotate(${hue}deg)` } : undefined}>
      <img className="spr f1" src={a} alt="" draggable={false} />
      <img className="spr f2" src={b} alt="" draggable={false} />
    </div>
  )
}

export default memo(BossArt)
