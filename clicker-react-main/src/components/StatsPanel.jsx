import { fmt, fmtInt, fmtTime, fmtSeconds } from '../game/format'

export default function StatsPanel({ state }) {
  const s = state.stats

  // personal records, best-looking first
  const records = [
    ['Highest boss', s.highestStage ? `LV ${s.highestStage}` : '-'],
    ['Bosses slain', fmtInt(s.bossesDefeated)],
    ['Total damage', fmt(s.totalDamage)],
    ['Biggest hit', fmt(s.biggestHit)],
    ['Best combo', `x${s.maxCombo}`],
    ['Total clicks', fmtInt(s.totalClicks)],
    ['Fastest kill', s.fastestKill === null ? '-' : fmtSeconds(s.fastestKill)],
    ['Time played', fmtTime(s.playTime)],
  ]

  return (
    <div className="panel-content">
      <ol className="records">
        {records.map(([label, value], i) => (
          <li key={label} className={i < 3 ? `top top-${i + 1}` : ''}>
            <span className="rec-rank">{i + 1}</span>
            <span className="rec-label">{label}</span>
            <b className="rec-value">{value}</b>
          </li>
        ))}
      </ol>
    </div>
  )
}
