import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  createInitialState,
  hydrate,
  tick,
  attack,
  nextBoss,
  buyUpgrade,
  unlockAbility,
  upgradeAbility,
  castAbility,
  updateSettings,
  applyOffline,
} from '../game/engine'
import { loadSave, writeSave, clearSave } from '../game/storage'

const TICK_MS = 100
const SAVE_MS = 3000

// ---- event bus context (stable subscribe fn, so consumers don't re-render) ----
export const EventsContext = createContext(() => () => {})

// Subscribe to engine events (hits, defeats, achievements...) from any component.
export function useGameEvents(handler) {
  const subscribe = useContext(EventsContext)
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => subscribe((e) => ref.current(e)), [subscribe])
}

function boot() {
  const saved = loadSave()
  let state = hydrate(saved)
  let offline = null
  if (saved && typeof saved.lastSeen === 'number') {
    const away = Date.now() - saved.lastSeen
    if (away > 0) {
      const r = applyOffline(state, away)
      state = r.state
      const ev = r.events.find((e) => e.type === 'offline')
      if (ev && away >= 30000) offline = ev.report
    }
  }
  return { state, offline }
}

export function useGame() {
  const [bootData] = useState(boot)
  const stateRef = useRef(bootData.state)
  const [state, setState] = useState(bootData.state)
  const [offline, setOffline] = useState(bootData.offline)
  const listeners = useRef(new Set())

  const subscribe = useCallback((fn) => {
    listeners.current.add(fn)
    return () => listeners.current.delete(fn)
  }, [])

  const run = useCallback((fn) => {
    const { state: next, events } = fn(stateRef.current)
    if (next !== stateRef.current) {
      stateRef.current = next
      setState(next)
    }
    for (const e of events) {
      if (e.type === 'offline') {
        if (e.report.ms >= 30000) setOffline(e.report)
        continue
      }
      listeners.current.forEach((l) => l(e))
    }
    return events
  }, [])

  // main loop
  useEffect(() => {
    let last = Date.now()
    const id = setInterval(() => {
      const now = Date.now()
      const dt = now - last
      last = now
      run((s) => tick(s, dt))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [run])

  // persistence
  useEffect(() => {
    const save = () => writeSave(stateRef.current)
    const id = setInterval(save, SAVE_MS)
    const onHide = () => document.visibilityState === 'hidden' && save()
    window.addEventListener('pagehide', save)
    window.addEventListener('beforeunload', save)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      clearInterval(id)
      window.removeEventListener('pagehide', save)
      window.removeEventListener('beforeunload', save)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [])

  const actions = useMemo(
    () => ({
      attack: (pos) => run((s) => attack(s, pos)),
      nextBoss: () => run(nextBoss),
      buyUpgrade: (id, qty) => {
        const ev = run((s) => buyUpgrade(s, id, qty))
        writeSave(stateRef.current)
        return ev
      },
      unlockAbility: (id) => {
        const ev = run((s) => unlockAbility(s, id))
        writeSave(stateRef.current)
        return ev
      },
      upgradeAbility: (id) => {
        const ev = run((s) => upgradeAbility(s, id))
        writeSave(stateRef.current)
        return ev
      },
      castAbility: (id) => run((s) => castAbility(s, id)),
      updateSettings: (patch) => {
        run((s) => updateSettings(s, patch))
        writeSave(stateRef.current)
      },
      dismissOffline: () => setOffline(null),
      reset: () => {
        clearSave()
        const fresh = createInitialState()
        stateRef.current = fresh
        setState(fresh)
        setOffline(null)
        writeSave(fresh)
      },
    }),
    [run],
  )

  return { state, actions, subscribe, offline }
}
