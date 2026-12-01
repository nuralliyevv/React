import { memo } from 'react'
import { fmt } from '../game/format'
import { CoinIcon, PixelIcon } from './Icons'

function UpgradeCard({ def, level, current, next, cost, count, affordable, maxed, lockedReason, onBuy }) {
  return (
    <article
      className={`card ${affordable ? 'can-buy' : ''} ${lockedReason ? 'is-locked' : ''}`}
      style={{ '--c': def.color }}
      title={def.desc}
    >
      <div className="card-icon">
        <PixelIcon name={def.icon} scale={2} />
      </div>
      <div className="card-body">
        <h3>
          {def.name} <span className="lvl-pill">{level}</span>
        </h3>
        {lockedReason ? (
          <p className="card-note">Needs {lockedReason}</p>
        ) : (
          <p className="stat-line">
            <b>{current}</b>
            {!maxed && (
              <>
                <span className="stat-arrow"> &gt; </span>
                <span className="stat-next">{next}</span>
              </>
            )}
          </p>
        )}
      </div>
      <button className="buy-btn" disabled={!affordable || maxed || Boolean(lockedReason)} onClick={onBuy}>
        {maxed ? (
          'MAX'
        ) : (
          <>
            <CoinIcon scale={2} />
            {fmt(cost)}
            {count > 1 && <small>x{count}</small>}
          </>
        )}
      </button>
    </article>
  )
}

export default memo(UpgradeCard)
