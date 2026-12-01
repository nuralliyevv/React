import { COMBO_WINDOW, COMBO_MAX_BONUS } from '../game/formulas'

export default function ComboMeter({ combo, timer }) {
  if (combo < 3) return null
  const tier = combo >= 100 ? 3 : combo >= 50 ? 2 : combo >= 20 ? 1 : 0
  return (
    <div className={`combo tier-${tier}`} aria-live="off">
      <div className="combo-count" key={combo}>
        x{combo}
      </div>
      <div className="combo-bonus">+{Math.min(combo, COMBO_MAX_BONUS)}%</div>
      <div className="combo-bar">
        <i style={{ width: `${Math.max(0, Math.min(1, timer / COMBO_WINDOW)) * 100}%` }} />
      </div>
    </div>
  )
}
