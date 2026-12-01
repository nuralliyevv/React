import { ABILITIES, abilityUpgradeCost, ABILITY_MAX_LEVEL } from '../data/abilities'
import { abilityDamage, abilityCd } from '../game/formulas'
import { fmt, fmtDec } from '../game/format'
import { CoinIcon, PixelIcon } from './Icons'

export default function AbilitiesPanel({ state, actions }) {
  return (
    <div className="panel-content">
      <div className="cards">
        {ABILITIES.map((def) => {
          const a = state.abilities[def.id]
          const dmg = abilityDamage(state, def)
          const cd = abilityCd(state, def)
          const maxed = a.level >= ABILITY_MAX_LEVEL
          const upCost = abilityUpgradeCost(def, a.level)
          let nextDmg = dmg
          if (a.unlocked && !maxed) {
            nextDmg = abilityDamage({ ...state, abilities: { ...state.abilities, [def.id]: { ...a, level: a.level + 1 } } }, def)
          }
          const price = a.unlocked ? upCost : def.unlockCost
          const canBuy = state.coins >= price && !maxed

          return (
            <article key={def.id} className={`card ${canBuy ? 'can-buy' : ''}`} style={{ '--c': def.color }} title={def.desc}>
              <div className="card-icon">
                <PixelIcon name={def.icon} scale={2} />
              </div>
              <div className="card-body">
                <h3>
                  {def.name} {a.unlocked && <span className="lvl-pill">{a.level}</span>}
                </h3>
                <p className="stat-line">
                  <b>{fmt(Math.round(dmg))}</b>
                  {def.hits > 1 && <span className="stat-arrow"> x{def.hits}</span>}
                  {a.unlocked && !maxed && (
                    <>
                      <span className="stat-arrow"> &gt; </span>
                      <span className="stat-next">{fmt(Math.round(nextDmg))}</span>
                    </>
                  )}
                </p>
                <p className="card-note">Cooldown {fmtDec(cd / 1000, 1)}s</p>
              </div>
              <button
                className={`buy-btn ${a.unlocked ? '' : 'unlock'}`}
                disabled={!canBuy}
                onClick={() => (a.unlocked ? actions.upgradeAbility(def.id) : actions.unlockAbility(def.id))}
              >
                {maxed ? (
                  'MAX'
                ) : (
                  <>
                    {a.unlocked ? 'UP' : 'BUY'} <CoinIcon scale={2} />
                    {fmt(price)}
                  </>
                )}
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}
