import { useState } from 'react'
import { UPGRADES, bulkPurchase, bulkPreview } from '../data/upgrades'
import { statWith } from '../game/formulas'
import { formatStat } from '../game/format'
import UpgradeCard from './UpgradeCard'

const QTYS = [1, 10, 'max']

export default function Shop({ state, actions }) {
  const [qty, setQty] = useState(1)

  return (
    <div className="panel-content">
      <div className="qty-toggle" role="group" aria-label="Purchase amount">
        {QTYS.map((q) => (
          <button key={q} className={qty === q ? 'active' : ''} onClick={() => setQty(q)}>
            {q === 'max' ? 'MAX' : `x${q}`}
          </button>
        ))}
      </div>

      <div className="cards">
        {UPGRADES.map((def) => {
          const level = state.upgrades[def.id]
          const maxed = level >= def.max
          const req = def.requires
          const lockedReason = req && state.upgrades[req.id] < req.level ? req.label : null

          const buy = bulkPurchase(def, level, state.coins, qty)
          const preview = bulkPreview(def, level, qty)
          const count = buy.count > 0 ? buy.count : preview.count
          const cost = buy.count > 0 ? buy.total : preview.total

          return (
            <UpgradeCard
              key={def.id}
              def={def}
              level={level}
              current={formatStat(def.stat, statWith(state, def.id, 0)[def.stat])}
              next={formatStat(def.stat, statWith(state, def.id, Math.max(1, count))[def.stat])}
              cost={cost}
              count={count}
              affordable={buy.count > 0 && !lockedReason}
              maxed={maxed}
              lockedReason={lockedReason}
              onBuy={() => actions.buyUpgrade(def.id, qty)}
            />
          )
        })}
      </div>
    </div>
  )
}
