import { memo } from 'react'
import { fmt } from '../game/format'

// Segmented HP bar: the bright fill snaps to the new value, the pale "ghost" trails behind it.
function HpBar({ hp, max }) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100))
  return (
    <div className={`hpbar ${pct < 25 ? 'low' : ''}`}>
      <div className="hpbar-track">
        <div className="hpbar-ghost" style={{ width: `${pct}%` }} />
        <div className="hpbar-fill" style={{ width: `${pct}%` }} />
        <div className="hpbar-segments" />
        <div className="hpbar-text">
          {fmt(Math.max(0, Math.ceil(hp)))} / {fmt(max)}
        </div>
      </div>
    </div>
  )
}

export default memo(HpBar)
