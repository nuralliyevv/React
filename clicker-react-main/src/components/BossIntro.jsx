import { useEffect, useRef, useState } from 'react'
import { getBoss } from '../data/bosses'
import { useGameEvents } from '../hooks/useGame'

const SHOW_MS = 1900

// Short banner shown when a new boss walks in.
export default function BossIntro({ initialStage }) {
  const [shown, setShown] = useState({ stage: initialStage, key: 0 })
  const [visible, setVisible] = useState(true)
  const timer = useRef(0)

  useEffect(() => {
    timer.current = setTimeout(() => setVisible(false), SHOW_MS)
    return () => clearTimeout(timer.current)
  }, [])

  useGameEvents((e) => {
    if (e.type !== 'intro') return
    clearTimeout(timer.current)
    setShown((s) => ({ stage: e.stage, key: s.key + 1 }))
    setVisible(true)
    timer.current = setTimeout(() => setVisible(false), SHOW_MS)
  })

  if (!visible) return null
  const boss = getBoss(shown.stage)
  return (
    <div className={`intro ${boss.isFinal ? 'final' : ''}`} key={shown.key} aria-hidden="true">
      <div className="intro-text">
        <span className="intro-kicker">{boss.isFinal ? 'FINAL BOSS' : boss.endless ? 'ENDLESS' : `BOSS ${boss.level}`}</span>
        <span className="intro-name">{boss.displayName}</span>
      </div>
    </div>
  )
}
