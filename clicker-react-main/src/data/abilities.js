// Special abilities. Damage = clickDamage * mult * (1 + 0.3*level) + bossMaxHp * hpPct * (1 + 0.1*level)

export const ABILITIES = [
  {
    id: 'fire',
    name: 'Fire Strike',
    icon: 'flame',
    color: '#fb923c',
    hotkey: '1',
    desc: 'Hurl a blast of living flame at the boss.',
    cooldown: 8000,
    mult: 14,
    hpPct: 0,
    hits: 1,
    delay: 0,
    unlockCost: 150,
    upgradeBase: 400,
    upgradeGrowth: 1.9,
  },
  {
    id: 'lightning',
    name: 'Lightning Bolt',
    icon: 'bolt',
    color: '#7dd3fc',
    hotkey: '2',
    desc: 'Call down five chained bolts from the storm.',
    cooldown: 16000,
    mult: 42,
    hpPct: 0,
    hits: 5,
    hitInterval: 140,
    delay: 0,
    unlockCost: 2500,
    upgradeBase: 4000,
    upgradeGrowth: 2.0,
  },
  {
    id: 'meteor',
    name: 'Meteor',
    icon: 'meteor',
    color: '#f43f5e',
    hotkey: '3',
    desc: 'Tear a burning meteor from the heavens. Devastating.',
    cooldown: 42000,
    mult: 220,
    hpPct: 0,
    hits: 1,
    delay: 650,
    unlockCost: 40000,
    upgradeBase: 60000,
    upgradeGrowth: 2.2,
  },
]

export const ABILITY_BY_ID = Object.fromEntries(ABILITIES.map((a) => [a.id, a]))

export function abilityUpgradeCost(def, level) {
  return Math.ceil(def.upgradeBase * Math.pow(def.upgradeGrowth, level))
}

export const ABILITY_MAX_LEVEL = 15

export function abilityCooldown(def, level) {
  return Math.max(def.cooldown * 0.5, def.cooldown * Math.pow(0.96, level))
}
