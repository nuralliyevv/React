import Shop from './Shop'
import AbilitiesPanel from './AbilitiesPanel'
import StatsPanel from './StatsPanel'
import AchievementsPanel from './AchievementsPanel'
import { PixelIcon } from './Icons'

const TABS = [
  { id: 'shop', label: 'SHOP', icon: 'shop' },
  { id: 'skills', label: 'SPELLS', icon: 'wand' },
  { id: 'stats', label: 'STATS', icon: 'chart' },
  { id: 'trophies', label: 'AWARDS', icon: 'trophy' },
]

export default function SidePanel({ tab, onTab, state, actions, hints }) {
  return (
    <aside className="side">
      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => onTab(t.id)}
          >
            <PixelIcon name={t.icon} scale={2} />
            <span className="tab-label">{t.label}</span>
            {hints[t.id] && <i className="tab-dot" />}
          </button>
        ))}
      </nav>
      <div className="side-scroll">
        {tab === 'shop' && <Shop state={state} actions={actions} />}
        {tab === 'skills' && <AbilitiesPanel state={state} actions={actions} />}
        {tab === 'stats' && <StatsPanel state={state} />}
        {tab === 'trophies' && <AchievementsPanel state={state} />}
      </div>
    </aside>
  )
}
