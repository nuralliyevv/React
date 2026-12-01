import { ACHIEVEMENTS } from '../data/achievements'
import { fmt } from '../game/format'
import { achievementDmgPct } from '../game/formulas'
import { PixelIcon } from './Icons'

export default function AchievementsPanel({ state }) {
  const done = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length

  // unfinished first, closest to completion on top; finished ones sink to the bottom
  const list = [...ACHIEVEMENTS].sort((a, b) => {
    const da = state.achievements[a.id] ? 1 : 0
    const db = state.achievements[b.id] ? 1 : 0
    if (da !== db) return da - db
    return Math.min(1, b.stat(state) / b.target) - Math.min(1, a.stat(state) / a.target)
  })

  return (
    <div className="panel-content">
      <div className="ach-summary">
        <b>
          {done}/{ACHIEVEMENTS.length}
        </b>
        <div className="ach-bar">
          <i style={{ width: `${(done / ACHIEVEMENTS.length) * 100}%` }} />
        </div>
        <span>+{achievementDmgPct(state.achievements)}% DMG</span>
      </div>

      <div className="cards">
        {list.map((a) => {
          const unlocked = Boolean(state.achievements[a.id])
          const cur = Math.min(a.target, a.stat(state))
          return (
            <article key={a.id} className={`ach ${unlocked ? 'unlocked' : ''}`} title={`Reward: +${a.reward.dmgPct}% damage and coins`}>
              <div className="card-icon">
                <PixelIcon name={a.icon} scale={2} />
              </div>
              <div className="card-body">
                <h3>{a.name}</h3>
                <p className="card-note">{a.desc}</p>
                {!unlocked && (
                  <div className="ach-progress">
                    <i style={{ width: `${(cur / a.target) * 100}%` }} />
                    <span>
                      {fmt(Math.floor(cur))}/{fmt(a.target)}
                    </span>
                  </div>
                )}
              </div>
              {unlocked ? <PixelIcon name="check" scale={2} /> : <span className="ach-reward">+{a.reward.dmgPct}%</span>}
            </article>
          )
        })}
      </div>
    </div>
  )
}
