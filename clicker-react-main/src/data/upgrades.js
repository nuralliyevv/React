// Shop upgrade definitions. Stat maths lives in game/formulas.js.

export const UPGRADES = [
  {
    id: 'damage',
    group: 'offense',
    name: 'Blade Honing',
    icon: 'sword',
    color: '#ef4444',
    desc: 'Sharpen your steel. More damage with every click.',
    baseCost: 10,
    growth: 1.15,
    max: Infinity,
    stat: 'clickDmg',
    statLabel: 'dmg / click',
  },
  {
    id: 'auto',
    group: 'offense',
    name: 'Shadow Familiar',
    icon: 'ghost',
    color: '#8b5cf6',
    desc: 'A spectral minion that attacks the boss automatically.',
    baseCost: 45,
    growth: 1.17,
    max: Infinity,
    stat: 'autoHit',
    statLabel: 'dmg / hit',
  },
  {
    id: 'autoSpeed',
    group: 'offense',
    name: 'Haste Rune',
    icon: 'bolt',
    color: '#38bdf8',
    desc: 'Your familiar strikes faster.',
    baseCost: 120,
    growth: 1.38,
    max: 24,
    stat: 'autoRate',
    statLabel: 'hits / sec',
    requires: { id: 'auto', level: 1, label: 'Shadow Familiar' },
  },
  {
    id: 'critChance',
    group: 'offense',
    name: 'Eagle Eye',
    icon: 'target',
    color: '#f59e0b',
    desc: 'Increase your chance to land a critical strike.',
    baseCost: 40,
    growth: 1.24,
    max: 45,
    stat: 'critChance',
    statLabel: 'crit chance',
  },
  {
    id: 'critMult',
    group: 'offense',
    name: 'Executioner',
    icon: 'skull',
    color: '#fb7185',
    desc: 'Critical hits deal far more damage.',
    baseCost: 60,
    growth: 1.22,
    max: Infinity,
    stat: 'critMult',
    statLabel: 'crit damage',
  },
  {
    id: 'coinMult',
    group: 'fortune',
    name: 'Midas Touch',
    icon: 'coin',
    color: '#facc15',
    desc: 'Defeated bosses drop more gold.',
    baseCost: 80,
    growth: 1.33,
    max: Infinity,
    stat: 'coinMult',
    statLabel: 'coin bonus',
  },
]

export const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]))

export function upgradeCost(def, level) {
  return Math.ceil(def.baseCost * Math.pow(def.growth, level))
}

// Total cost + count when buying `qty` levels ('max' = as many as affordable).
export function bulkPurchase(def, level, coins, qty) {
  const limit = qty === 'max' ? 400 : qty
  let count = 0
  let total = 0
  while (count < limit && level + count < def.max) {
    const c = upgradeCost(def, level + count)
    if (total + c > coins) break
    total += c
    count++
  }
  return { count, total }
}

// What the card shows for a "buy xN" button even when you cannot afford it yet.
export function bulkPreview(def, level, qty) {
  const n = qty === 'max' ? 1 : qty
  let count = 0
  let total = 0
  while (count < n && level + count < def.max) {
    total += upgradeCost(def, level + count)
    count++
  }
  return { count, total }
}
