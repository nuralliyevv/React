import { useCallback, useRef, useState } from 'react'
import { ABILITY_BY_ID } from '../data/abilities'
import { useGameEvents } from '../hooks/useGame'
import { PixelIcon } from './Icons'

const LIFETIME = 3600

export default function Toasts() {
  const [toasts, setToasts] = useState([])
  const seq = useRef(0)

  const push = useCallback((toast) => {
    const key = ++seq.current
    setToasts((l) => [...l.slice(-2), { ...toast, key }])
    setTimeout(() => setToasts((l) => l.filter((t) => t.key !== key)), LIFETIME)
  }, [])

  useGameEvents((e) => {
    if (e.type === 'achievement') {
      push({ icon: e.achievement.icon, title: 'ACHIEVEMENT', text: e.achievement.name })
    } else if (e.type === 'levelup') {
      push({ icon: 'star', title: 'LEVEL UP', text: `Level ${e.level}` })
    } else if (e.type === 'unlock') {
      const a = ABILITY_BY_ID[e.id]
      push({ icon: a.icon, title: 'SPELL UNLOCKED', text: a.name })
    }
  })

  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.key} className="toast">
          <PixelIcon name={t.icon} scale={3} />
          <div>
            <b>{t.title}</b>
            <span>{t.text}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
