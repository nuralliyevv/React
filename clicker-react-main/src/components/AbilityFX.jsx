import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { fireballSprite, meteorSprite, ringSprite } from '../pixel/fx'

function makeBolt() {
  // jagged lightning path from the top of the arena to the boss (viewBox 0..100)
  const startX = 30 + Math.random() * 40
  const endX = 50 + (Math.random() - 0.5) * 16
  const steps = 9
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = -4 + t * 58
    const x = startX + (endX - startX) * t + (i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 12)
    pts.push(`${Math.round(x / 3) * 3},${Math.round(y / 3) * 3}`)
  }
  return pts.join(' ')
}

// Full-arena ability visuals. Parent calls ref.current.play(id, { hits, hitInterval }).
const AbilityFX = forwardRef(function AbilityFX(_, ref) {
  const [items, setItems] = useState([])
  const seq = useRef(0)

  useImperativeHandle(
    ref,
    () => ({
      play(id, meta = {}) {
        const key = ++seq.current
        const bolts = id === 'lightning' ? Array.from({ length: meta.hits ?? 5 }, makeBolt) : null
        setItems((l) => [...l, { key, id, bolts, interval: meta.hitInterval ?? 140 }])
        setTimeout(() => setItems((l) => l.filter((i) => i.key !== key)), 2000)
      },
    }),
    [],
  )

  return (
    <div className="ability-fx" aria-hidden="true">
      {items.map((it) => {
        if (it.id === 'fire') {
          return (
            <div key={it.key} className="fx-group">
              <img className="fx-fireball px" src={fireballSprite()} alt="" />
              <img className="fx-fire-ring px" src={ringSprite()} alt="" />
              <i className="fx-flash fx-flash-fire" />
            </div>
          )
        }
        if (it.id === 'lightning') {
          return (
            <div key={it.key} className="fx-group">
              <i className="fx-storm" />
              <svg className="fx-bolts" viewBox="0 0 100 100" preserveAspectRatio="none" shapeRendering="crispEdges">
                {it.bolts.map((pts, i) => (
                  <g key={i} className="fx-bolt" style={{ animationDelay: `${i * it.interval}ms` }}>
                    <polyline points={pts} className="bolt-glow" />
                    <polyline points={pts} className="bolt-core" />
                  </g>
                ))}
              </svg>
              {it.bolts.map((_, i) => (
                <i key={i} className="fx-flash fx-flash-bolt" style={{ animationDelay: `${i * it.interval}ms` }} />
              ))}
            </div>
          )
        }
        return (
          <div key={it.key} className="fx-group">
            <img className="fx-meteor px" src={meteorSprite()} alt="" />
            <img className="fx-impact px" src={ringSprite()} alt="" />
            <img className="fx-impact fx-impact-2 px" src={ringSprite()} alt="" />
            <i className="fx-flash fx-flash-meteor" />
          </div>
        )
      })}
    </div>
  )
})

export default AbilityFX
