import { ACHIEVEMENTS } from '../data/achievements'
import { bossMaxHp } from '../data/bosses'
import { abilityCooldown } from '../data/abilities'

export const LEVEL_DMG_BONUS = 0.03 // +3% damage per player level
export const COMBO_WINDOW = 1500 // ms to keep the combo alive
export const COMBO_MAX_BONUS = 100 // combo hits that count towards the bonus (+1% each)

export function comboMult(combo) {
  return 1 + Math.min(combo, COMBO_MAX_BONUS) * 0.01
}

export function achievementDmgPct(achievements) {
  let pct = 0
  for (const a of ACHIEVEMENTS) if (achievements[a.id]) pct += a.reward.dmgPct
  return pct
}

// Every number the UI and the engine need, derived from the saved state.
export function derive(state) {
  const u = state.upgrades
  const global = (1 + LEVEL_DMG_BONUS * (state.level - 1)) * (1 + achievementDmgPct(state.achievements) / 100)

  const clickBase = (1 + u.damage) * Math.pow(2, Math.floor(u.damage / 10))
  const autoBase = u.auto === 0 ? 0 : u.auto * 2 * Math.pow(2, Math.floor(u.auto / 10))

  const critChance = Math.min(0.5, 0.05 + 0.01 * u.critChance)
  const critMult = 2 + 0.15 * u.critMult
  const autoRate = u.auto === 0 ? 0 : 1 + 0.25 * u.autoSpeed
  const autoHit = autoBase * global
  const clickDmg = clickBase * global

  return {
    global,
    clickDmg,
    autoHit,
    autoRate,
    critChance,
    critMult,
    coinMult: 1 + 0.15 * u.coinMult,
    autoDps: autoHit * autoRate * (1 + critChance * (critMult - 1)),
    // Average damage per second if the player taps ~5 times per second.
    clickDps: clickDmg * 5 * (1 + critChance * (critMult - 1)),
  }
}

export function abilityDamage(state, def) {
  const d = derive(state)
  const lvl = state.abilities[def.id].level
  const flat = d.clickDmg * def.mult * (1 + 0.3 * lvl)
  const pct = bossMaxHp(state.stage) * def.hpPct * (1 + 0.1 * lvl)
  return flat + pct
}

export function abilityCd(state, def) {
  return abilityCooldown(def, state.abilities[def.id].level)
}

// For shop cards: value of a stat for a hypothetical level.
export function statWith(state, upgradeId, delta = 0) {
  if (!delta) return derive(state)
  const next = { ...state, upgrades: { ...state.upgrades, [upgradeId]: state.upgrades[upgradeId] + delta } }
  return derive(next)
}
