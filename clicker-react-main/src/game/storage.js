const KEY = 'boss-slayer-save-v1'

const PERSISTED = [
  'version',
  'coins',
  'xp',
  'level',
  'stage',
  'bossHp',
  'upgrades',
  'abilities',
  'cooldowns',
  'stats',
  'achievements',
  'bossKills',
  'settings',
]

export function serialize(state, now = Date.now()) {
  const out = {}
  for (const k of PERSISTED) out[k] = state[k]
  out.lastSeen = now
  return out
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export function writeSave(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(serialize(state)))
    return true
  } catch {
    return false
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
}
