// Pure game engine. Every exported action takes a state and returns { state, events }.
// React never mutates game state directly — see hooks/useGame.js.

import { bossMaxHp, killCoins, killXp, xpForLevel, getBoss, CAMPAIGN_LENGTH } from '../data/bosses'
import { UPGRADE_BY_ID, bulkPurchase } from '../data/upgrades'
import { ABILITY_BY_ID, ABILITIES, abilityUpgradeCost, ABILITY_MAX_LEVEL } from '../data/abilities'
import { ACHIEVEMENTS } from '../data/achievements'
import { derive, comboMult, abilityDamage, abilityCd, COMBO_WINDOW } from './formulas'

export const INTRO_MS = 900
export const VICTORY_MS = 3200
export const VICTORY_SKIP_AFTER = 650
export const OFFLINE_EFFICIENCY = 0.5
export const OFFLINE_CAP_MS = 8 * 3600 * 1000

const noop = (state) => ({ state, events: [] })

// ---------- state creation ----------
export function createInitialState() {
  return {
    version: 1,
    coins: 0,
    xp: 0,
    level: 1,
    stage: 0,
    bossHp: bossMaxHp(0),
    upgrades: { damage: 0, auto: 0, autoSpeed: 0, critChance: 0, critMult: 0, coinMult: 0 },
    abilities: {
      fire: { unlocked: false, level: 0 },
      lightning: { unlocked: false, level: 0 },
      meteor: { unlocked: false, level: 0 },
    },
    cooldowns: { fire: 0, lightning: 0, meteor: 0 },
    stats: {
      totalDamage: 0,
      totalClicks: 0,
      bossesDefeated: 0,
      highestStage: 0,
      totalCoins: 0,
      crits: 0,
      maxCombo: 0,
      biggestHit: 0,
      abilitiesUsed: 0,
      upgradesBought: 0,
      fastestKill: null,
      playTime: 0,
      damageBy: { click: 0, auto: 0, ability: 0 },
    },
    achievements: {},
    bossKills: {},
    settings: { muted: false, volume: 0.6, shake: true, numbers: true },
    ...runtimeFields(),
  }
}

function runtimeFields() {
  return {
    phase: 'intro', // intro | fight | victory
    phaseTimer: INTRO_MS,
    phaseAge: 0,
    victory: null,
    combo: 0,
    comboTimer: 0,
    autoCharge: 0,
    bossTimer: 0,
    pending: [],
    cooldownMax: { fire: 1, lightning: 1, meteor: 1 },
  }
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

function mergeDefaults(def, saved) {
  if (def === null) return typeof saved === 'number' && Number.isFinite(saved) ? saved : null
  if (isObj(def)) {
    if (!isObj(saved)) return def
    const out = { ...def }
    for (const k of Object.keys(def)) if (k in saved) out[k] = mergeDefaults(def[k], saved[k])
    return out
  }
  if (typeof def === 'number') return typeof saved === 'number' && Number.isFinite(saved) ? saved : def
  return typeof saved === typeof def ? saved : def
}

export function hydrate(saved) {
  const base = createInitialState()
  if (!isObj(saved)) return base
  const s = mergeDefaults(base, saved)
  if (isObj(saved.achievements)) s.achievements = { ...saved.achievements }
  if (isObj(saved.bossKills)) s.bossKills = { ...saved.bossKills }
  s.stage = Math.max(0, Math.floor(s.stage))
  s.level = Math.max(1, Math.floor(s.level))
  const max = bossMaxHp(s.stage)
  s.bossHp = Math.min(max, Math.max(1, s.bossHp))
  if (!(s.bossHp > 0)) s.bossHp = max
  Object.assign(s, runtimeFields())
  return s
}

// ---------- helpers ----------
function draft(state) {
  return {
    ...state,
    upgrades: { ...state.upgrades },
    abilities: { ...state.abilities },
    cooldowns: { ...state.cooldowns },
    cooldownMax: { ...state.cooldownMax },
    stats: { ...state.stats, damageBy: { ...state.stats.damageBy } },
    achievements: { ...state.achievements },
    bossKills: { ...state.bossKills },
    pending: [...state.pending],
  }
}

function addXp(s, xp, ev) {
  s.xp += xp
  let levels = 0
  while (levels < 500 && s.xp >= xpForLevel(s.level)) {
    s.xp -= xpForLevel(s.level)
    s.level += 1
    levels += 1
    ev.push({ type: 'levelup', level: s.level })
  }
  return levels
}

function checkAchievements(s, ev) {
  for (let pass = 0; pass < 3; pass++) {
    let any = false
    for (const a of ACHIEVEMENTS) {
      if (s.achievements[a.id]) continue
      if (a.stat(s) < a.target) continue
      s.achievements[a.id] = Date.now()
      const coins = Math.ceil(a.reward.coins * killCoins(s.stage))
      s.coins += coins
      s.stats.totalCoins += coins
      ev.push({ type: 'achievement', achievement: a, coins })
      any = true
    }
    if (!any) break
  }
}

function applyHit(s, ev, dmg, meta) {
  if (s.phase !== 'fight') return
  s.bossHp -= dmg
  s.stats.totalDamage += dmg
  s.stats.damageBy[meta.source] += dmg
  if (dmg > s.stats.biggestHit) s.stats.biggestHit = dmg
  ev.push({ type: 'hit', damage: dmg, ...meta })
  if (s.bossHp <= 0) defeatBoss(s, ev)
}

function defeatBoss(s, ev) {
  const stage = s.stage
  const boss = getBoss(stage)
  const d = derive(s)
  const coins = Math.ceil(killCoins(stage) * d.coinMult)
  const xp = killXp(stage)
  const time = s.bossTimer

  s.coins += coins
  s.stats.totalCoins += coins
  s.stats.bossesDefeated += 1
  s.stats.highestStage = Math.max(s.stats.highestStage, stage + 1)

  const rec = s.bossKills[boss.index] ?? { kills: 0, best: null }
  const newBest = rec.best === null || time < rec.best
  s.bossKills[boss.index] = { kills: rec.kills + 1, best: newBest ? time : rec.best }
  if (s.stats.fastestKill === null || time < s.stats.fastestKill) s.stats.fastestKill = time

  const levels = addXp(s, xp, ev)

  s.victory = {
    stage,
    name: boss.displayName,
    coins,
    xp,
    time,
    levels,
    newBest,
    campaignComplete: stage === CAMPAIGN_LENGTH - 1,
  }
  s.stage = stage + 1
  s.bossHp = bossMaxHp(s.stage)
  s.bossTimer = 0
  s.phase = 'victory'
  s.phaseTimer = VICTORY_MS
  s.phaseAge = 0
  s.pending = []
  s.autoCharge = 0
  ev.push({ type: 'defeat', stage, boss, coins, xp })
  checkAchievements(s, ev)
}

// ---------- actions ----------
export function attack(state, pos) {
  if (state.phase === 'victory') return state.phaseAge >= VICTORY_SKIP_AFTER ? nextBoss(state) : noop(state)
  if (state.phase !== 'fight') return noop(state)

  const s = draft(state)
  const ev = []
  const d = derive(s)

  s.combo += 1
  s.comboTimer = COMBO_WINDOW
  s.stats.totalClicks += 1
  if (s.combo > s.stats.maxCombo) s.stats.maxCombo = s.combo

  const crit = Math.random() < d.critChance
  if (crit) s.stats.crits += 1
  const dmg = Math.max(1, Math.round(d.clickDmg * comboMult(s.combo) * (crit ? d.critMult : 1)))

  applyHit(s, ev, dmg, { source: 'click', crit, pos, combo: s.combo })
  checkAchievements(s, ev)
  return { state: s, events: ev }
}

export function nextBoss(state) {
  if (state.phase !== 'victory') return noop(state)
  const s = draft(state)
  s.phase = 'intro'
  s.phaseTimer = INTRO_MS
  s.phaseAge = 0
  s.victory = null
  return { state: s, events: [{ type: 'intro', stage: s.stage }] }
}

export function castAbility(state, id) {
  const def = ABILITY_BY_ID[id]
  const a = state.abilities[id]
  if (!def || !a.unlocked || state.cooldowns[id] > 0 || state.phase !== 'fight') return noop(state)

  const s = draft(state)
  const ev = []
  const total = abilityDamage(s, def)
  const per = Math.max(1, Math.round(total / def.hits))
  const cd = abilityCd(s, def)

  s.cooldowns[id] = cd
  s.cooldownMax[id] = cd
  s.stats.abilitiesUsed += 1
  ev.push({ type: 'ability', id, hits: def.hits, hitInterval: def.hitInterval ?? 0, delay: def.delay })

  for (let i = 0; i < def.hits; i++) {
    if (s.phase !== 'fight') break
    const t = def.delay + i * (def.hitInterval ?? 0)
    const meta = { source: 'ability', abilityId: id, crit: false, index: i }
    if (t <= 0) applyHit(s, ev, per, meta)
    else s.pending.push({ t, dmg: per, meta })
  }
  checkAchievements(s, ev)
  return { state: s, events: ev }
}

export function buyUpgrade(state, id, qty = 1) {
  const def = UPGRADE_BY_ID[id]
  if (!def) return noop(state)
  if (def.requires && state.upgrades[def.requires.id] < def.requires.level) {
    return { state, events: [{ type: 'denied' }] }
  }
  const level = state.upgrades[id]
  const { count, total } = bulkPurchase(def, level, state.coins, qty)
  if (count === 0) return { state, events: [{ type: 'denied' }] }

  const s = draft(state)
  const ev = [{ type: 'buy', id, count }]
  s.coins -= total
  s.upgrades[id] = level + count
  s.stats.upgradesBought += count
  checkAchievements(s, ev)
  return { state: s, events: ev }
}

export function unlockAbility(state, id) {
  const def = ABILITY_BY_ID[id]
  if (!def || state.abilities[id].unlocked || state.coins < def.unlockCost) {
    return { state, events: [{ type: 'denied' }] }
  }
  const s = draft(state)
  const ev = [{ type: 'unlock', id }]
  s.coins -= def.unlockCost
  s.abilities[id] = { unlocked: true, level: 0 }
  checkAchievements(s, ev)
  return { state: s, events: ev }
}

export function upgradeAbility(state, id) {
  const def = ABILITY_BY_ID[id]
  const a = state.abilities[id]
  if (!def || !a.unlocked || a.level >= ABILITY_MAX_LEVEL) return { state, events: [{ type: 'denied' }] }
  const cost = abilityUpgradeCost(def, a.level)
  if (state.coins < cost) return { state, events: [{ type: 'denied' }] }
  const s = draft(state)
  const ev = [{ type: 'buy', id, count: 1 }]
  s.coins -= cost
  s.abilities[id] = { ...a, level: a.level + 1 }
  s.stats.upgradesBought += 1
  checkAchievements(s, ev)
  return { state: s, events: ev }
}

export function updateSettings(state, patch) {
  return { state: { ...state, settings: { ...state.settings, ...patch } }, events: [] }
}

// ---------- offline progress ----------
// The familiar keeps farming the boss you were facing at 50% efficiency (max 8h).
export function applyOffline(state, ms) {
  const d = derive(state)
  if (d.autoDps <= 0 || ms < 5000) return noop(state)

  const s = draft(state)
  const ev = []
  const seconds = Math.min(ms, OFFLINE_CAP_MS) / 1000
  const totalDamage = d.autoDps * seconds * OFFLINE_EFFICIENCY
  const stage = s.stage
  const maxHp = bossMaxHp(stage)

  let remaining = totalDamage
  let kills = 0
  if (remaining >= s.bossHp) {
    remaining -= s.bossHp
    kills = 1 + Math.floor(remaining / maxHp)
    remaining %= maxHp
    s.bossHp = maxHp - remaining
  } else {
    s.bossHp -= remaining
  }

  const coins = Math.ceil(kills * killCoins(stage) * d.coinMult)
  const xp = kills * killXp(stage)
  const levelsBefore = s.level
  s.coins += coins
  s.stats.totalCoins += coins
  s.stats.totalDamage += totalDamage
  s.stats.damageBy.auto += totalDamage
  s.stats.bossesDefeated += kills
  if (kills > 0) {
    const idx = getBoss(stage).index
    const rec = s.bossKills[idx] ?? { kills: 0, best: null }
    s.bossKills[idx] = { ...rec, kills: rec.kills + kills }
  }
  addXp(s, xp, [])
  checkAchievements(s, ev)

  ev.push({
    type: 'offline',
    report: { ms, counted: Math.min(ms, OFFLINE_CAP_MS), kills, coins, xp, damage: totalDamage, levels: s.level - levelsBefore, stage },
  })
  return { state: s, events: ev }
}

// ---------- game loop ----------
export function tick(state, dtRaw) {
  let working = state
  const events = []

  // Tab was frozen / laptop slept: treat the gap as offline time.
  if (dtRaw > 5000) {
    const r = applyOffline(working, dtRaw)
    working = r.state
    events.push(...r.events)
  }
  const dt = Math.min(dtRaw, 250)

  const s = draft(working)
  s.stats.playTime += dt
  s.phaseAge += dt

  for (const a of ABILITIES) if (s.cooldowns[a.id] > 0) s.cooldowns[a.id] = Math.max(0, s.cooldowns[a.id] - dt)

  if (s.comboTimer > 0) {
    s.comboTimer -= dt
    if (s.comboTimer <= 0) {
      s.comboTimer = 0
      s.combo = 0
    }
  }

  if (s.phase === 'intro') {
    s.phaseTimer -= dt
    if (s.phaseTimer <= 0) s.phase = 'fight'
  } else if (s.phase === 'victory') {
    s.phaseTimer -= dt
    if (s.phaseTimer <= 0) {
      const r = nextBoss(s)
      return { state: r.state, events: [...events, ...r.events] }
    }
  } else {
    s.bossTimer += dt

    // delayed ability hits (meteor impact, chained lightning)
    if (s.pending.length) {
      const queue = s.pending
      s.pending = []
      for (const p of queue) {
        const t = p.t - dt
        if (s.phase !== 'fight') break
        if (t <= 0) applyHit(s, events, p.dmg, p.meta)
        else s.pending.push({ ...p, t })
      }
    }

    // familiar attacks
    const d = derive(s)
    if (d.autoRate > 0 && s.phase === 'fight') {
      s.autoCharge += (dt / 1000) * d.autoRate
      let n = 0
      while (s.autoCharge >= 1 && s.phase === 'fight' && n < 12) {
        s.autoCharge -= 1
        n += 1
        const crit = Math.random() < d.critChance
        if (crit) s.stats.crits += 1
        const dmg = Math.max(1, Math.round(d.autoHit * (crit ? d.critMult : 1)))
        applyHit(s, events, dmg, { source: 'auto', crit })
      }
      if (n >= 12) s.autoCharge = 0
    }
  }

  checkAchievements(s, events)
  return { state: s, events }
}
