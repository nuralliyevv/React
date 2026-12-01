import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EventsContext, useGame, useGameEvents } from './hooks/useGame'
import { derive } from './game/formulas'
import { UPGRADES, bulkPurchase } from './data/upgrades'
import { ABILITIES, abilityUpgradeCost, ABILITY_MAX_LEVEL } from './data/abilities'
import { configureSound, sfx, unlockAudio } from './audio/sound'
import TopBar from './components/TopBar'
import BossArena from './components/BossArena'
import AbilityBar from './components/AbilityBar'
import SidePanel from './components/SidePanel'
import Toasts from './components/Toasts'
import SettingsModal from './components/SettingsModal'
import OfflineModal from './components/OfflineModal'

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const { state, actions, subscribe, offline } = useGame()
  return (
    <EventsContext.Provider value={subscribe}>
      <Game state={state} actions={actions} offline={offline} />
    </EventsContext.Provider>
  )
}

function Game({ state, actions, offline }) {
  const rootRef = useRef(null)
  const stateRef = useRef(state)
  stateRef.current = state
  const modalOpenRef = useRef(false)

  const [tab, setTab] = useState('shop')
  const [settingsOpen, setSettingsOpen] = useState(false)
  modalOpenRef.current = settingsOpen || Boolean(offline)

  const derived = useMemo(() => derive(state), [state.upgrades, state.level, state.achievements]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => configureSound(state.settings), [state.settings])

  // ---- screen shake ----
  const shake = useCallback((amp, dur = 240) => {
    const el = rootRef.current
    if (!stateRef.current.settings.shake || !el?.animate || reducedMotion()) return
    const frames = Array.from({ length: 8 }, (_, i) => {
      const k = 1 - i / 8
      return { transform: `translate(${(Math.random() - 0.5) * 2 * amp * k}px, ${(Math.random() - 0.5) * 2 * amp * k}px)` }
    })
    frames.push({ transform: 'translate(0,0)' })
    el.animate(frames, { duration: dur, easing: 'linear' })
  }, [])

  // ---- sound + shake reactions ----
  useGameEvents((e) => {
    switch (e.type) {
      case 'hit':
        if (e.source === 'click') {
          if (e.crit) {
            sfx.crit()
            shake(7, 220)
          } else sfx.hit()
        } else if (e.source === 'auto') {
          if (e.crit) sfx.crit()
          else sfx.auto()
        } else if (e.source === 'ability') {
          if (e.abilityId === 'meteor') shake(16, 520)
          else if (e.abilityId === 'fire') shake(6, 260)
          else shake(4, 160)
        }
        break
      case 'ability':
        sfx[e.id]?.()
        break
      case 'defeat':
        sfx.defeat()
        shake(10, 420)
        break
      case 'intro':
        sfx.intro()
        break
      case 'buy':
        sfx.buy()
        break
      case 'denied':
        sfx.deny()
        break
      case 'unlock':
        sfx.unlock()
        break
      case 'levelup':
        sfx.levelup()
        break
      case 'achievement':
        sfx.achievement()
        break
      default:
    }
  })

  // ---- keyboard: SPACE attacks, 1/2/3 cast ----
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || modalOpenRef.current || e.ctrlKey || e.metaKey || e.altKey) return
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.code === 'Space') {
        if (tag === 'BUTTON') return
        e.preventDefault()
        unlockAudio()
        actions.attack(null)
        return
      }
      const ability = ABILITIES.find((a) => a.hotkey === e.key)
      if (ability) actions.castAbility(ability.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [actions])

  // ---- hints (dots on tabs) ----
  const hints = useMemo(() => {
    const shop = UPGRADES.some((u) => {
      const lvl = state.upgrades[u.id]
      if (u.requires && state.upgrades[u.requires.id] < u.requires.level) return false
      return bulkPurchase(u, lvl, state.coins, 1).count > 0
    })
    const skills = ABILITIES.some((a) => {
      const st = state.abilities[a.id]
      return st.unlocked ? st.level < ABILITY_MAX_LEVEL && state.coins >= abilityUpgradeCost(a, st.level) : state.coins >= a.unlockCost
    })
    return { shop, skills }
  }, [state.upgrades, state.abilities, state.coins])

  const openSkills = () => {
    setTab('skills')
    document.querySelector('.side')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="app" ref={rootRef} onPointerDownCapture={unlockAudio}>
      <TopBar state={state} onSettings={() => setSettingsOpen(true)} />

      <main className="layout">
        <div className="main-col">
          <BossArena state={state} derived={derived} actions={actions} />
          <AbilityBar state={state} onCast={actions.castAbility} onLocked={openSkills} />
        </div>
        <SidePanel tab={tab} onTab={setTab} state={state} actions={actions} hints={hints} />
      </main>

      <Toasts />
      {offline && <OfflineModal report={offline} onClose={actions.dismissOffline} />}
      {settingsOpen && (
        <SettingsModal
          settings={state.settings}
          onChange={actions.updateSettings}
          onReset={actions.reset}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  )
}
