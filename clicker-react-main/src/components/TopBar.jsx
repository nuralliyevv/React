import { useEffect, useState } from 'react'
import { fmt } from '../game/format'
import { xpForLevel } from '../data/bosses'
import { CoinIcon, SwordLogo, GearIcon } from './Icons'

export default function TopBar({ state, onSettings }) {
  const need = xpForLevel(state.level)
  const xpPct = Math.min(100, (state.xp / need) * 100)
  const [bump, setBump] = useState(0)
  useEffect(() => {
    setBump((b) => b + 1)
  }, [state.coins])

  return (
    <header className="topbar">
      <div className="logo">
        <SwordLogo />
        <span className="logo-main">BOSS SLAYER</span>
      </div>

      <div className="level-box" title={`${fmt(state.xp)} / ${fmt(need)} XP`}>
        <span className="lvl-badge">LV {state.level}</span>
        <div className="xp-bar">
          <i style={{ width: `${xpPct}%` }} />
        </div>
      </div>

      <div className="topbar-right">
        <div className="coins" aria-label={`${state.coins} coins`}>
          <CoinIcon scale={3} />
          <span key={bump} className="coins-val">
            {fmt(state.coins)}
          </span>
        </div>
        <button className="icon-btn" onClick={onSettings} aria-label="Settings" title="Settings">
          <GearIcon />
        </button>
      </div>
    </header>
  )
}
