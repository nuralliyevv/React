import { CoinIcon, PixelIcon } from './Icons'
import { fmt } from '../game/format'
import { VICTORY_MS } from '../game/engine'

export default function VictoryScreen({ victory, onNext }) {
  return (
    <div className="victory" onPointerDown={(e) => e.stopPropagation()}>
      <div className="victory-card">
        <h3 className="victory-title">VICTORY!</h3>
        <p className="victory-name">{victory.name}</p>
        {victory.campaignComplete && <p className="victory-banner">Campaign complete! Endless mode unlocked.</p>}
        <div className="victory-rewards">
          <span>
            <CoinIcon scale={3} /> +{fmt(victory.coins)}
          </span>
          <span>
            <PixelIcon name="star" scale={2} /> +{fmt(victory.xp)} XP
          </span>
        </div>
        {victory.levels > 0 && <p className="victory-level">LEVEL UP!</p>}
        <button className="btn btn-gold victory-btn" onClick={onNext}>
          NEXT BOSS
        </button>
        <div className="victory-timer">
          <i style={{ animationDuration: `${VICTORY_MS}ms` }} />
        </div>
      </div>
    </div>
  )
}
