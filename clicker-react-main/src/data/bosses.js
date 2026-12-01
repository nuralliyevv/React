// Boss roster + scaling formulas.
// Stages 0..9 are the campaign. From stage 10 on we are in endless mode:
// the same ten designs come back with new epithets, shifted colours and much more HP.

export const CAMPAIGN_LENGTH = 10

export const BOSSES = [
  {
    id: 'slime',
    name: 'Slime King',
    title: 'Sovereign of the Ooze Caverns',
    theme: {
      bgTop: '#12361f',
      bgBottom: '#050f09',
      glow: '#4ade80',
      particles: ['#4ade80', '#bbf7d0', '#16a34a', '#fde047'],
    },
  },
  {
    id: 'skeleton',
    name: 'Skeleton Warrior',
    title: 'Bonebound Guardian of the Crypt',
    theme: {
      bgTop: '#1d2b3a',
      bgBottom: '#06090d',
      glow: '#67e8f9',
      particles: ['#e7e2cf', '#67e8f9', '#f5f5f4', '#94a3b8'],
    },
  },
  {
    id: 'knight',
    name: 'Dark Knight',
    title: 'The Fallen Blade of the Order',
    theme: {
      bgTop: '#2a1740',
      bgBottom: '#07040d',
      glow: '#a78bfa',
      particles: ['#a78bfa', '#ef4444', '#cbd5e1', '#7c3aed'],
    },
  },
  {
    id: 'fire',
    name: 'Fire Demon',
    title: 'Herald of the Burning Pit',
    theme: {
      bgTop: '#4a1405',
      bgBottom: '#0d0301',
      glow: '#fb923c',
      particles: ['#fb923c', '#fde047', '#ef4444', '#fff7ed'],
    },
  },
  {
    id: 'ice',
    name: 'Ice Dragon',
    title: 'Wyrm of the Eternal Winter',
    theme: {
      bgTop: '#0f2f4f',
      bgBottom: '#030a12',
      glow: '#7dd3fc',
      particles: ['#7dd3fc', '#e0f2fe', '#38bdf8', '#ffffff'],
    },
  },
  {
    id: 'shadow',
    name: 'Shadow Beast',
    title: 'Hunter Between the Worlds',
    theme: {
      bgTop: '#241038',
      bgBottom: '#05020a',
      glow: '#c026d3',
      particles: ['#c026d3', '#6d28d9', '#e879f9', '#1e1b4b'],
    },
  },
  {
    id: 'golem',
    name: 'Ancient Golem',
    title: 'Titan of the Forgotten Ruins',
    theme: {
      bgTop: '#33281a',
      bgBottom: '#0b0804',
      glow: '#fbbf24',
      particles: ['#fbbf24', '#a8a29e', '#78716c', '#fde68a'],
    },
  },
  {
    id: 'demon',
    name: 'Demon Lord',
    title: 'Tyrant of the Nine Hells',
    theme: {
      bgTop: '#4a0a18',
      bgBottom: '#0c0206',
      glow: '#f43f5e',
      particles: ['#f43f5e', '#fbbf24', '#be123c', '#fecdd3'],
    },
  },
  {
    id: 'void',
    name: 'Void Titan',
    title: 'The Hunger Between Stars',
    theme: {
      bgTop: '#1c0a3d',
      bgBottom: '#020008',
      glow: '#a855f7',
      particles: ['#a855f7', '#f0abfc', '#ffffff', '#4c1d95'],
    },
  },
  {
    id: 'overlord',
    name: 'The Final Overlord',
    title: 'End of All Things',
    theme: {
      bgTop: '#4a2a07',
      bgBottom: '#0a0402',
      glow: '#fbbf24',
      particles: ['#fbbf24', '#ef4444', '#a855f7', '#fff7ed'],
    },
  },
]

const EPITHETS = [
  '', // campaign
  'Eternal',
  'Cursed',
  'Mythic',
  'Abyssal',
  'Cosmic',
  'Primordial',
  'Wrathful',
  'Ascended',
  'Godslayer',
]

// ---------- scaling ----------
export function bossMaxHp(stage) {
  const final = stage % CAMPAIGN_LENGTH === CAMPAIGN_LENGTH - 1 ? 1.8 : 1
  return Math.ceil(80 * Math.pow(1.5, stage) * final)
}

export function killCoins(stage) {
  return Math.ceil(6 * Math.pow(1.32, stage))
}

export function killXp(stage) {
  return Math.ceil(9 * Math.pow(1.22, stage))
}

export function xpForLevel(level) {
  return Math.floor(35 * Math.pow(1.3, level - 1))
}

export function getBoss(stage) {
  const index = stage % CAMPAIGN_LENGTH
  const cycle = Math.floor(stage / CAMPAIGN_LENGTH)
  const base = BOSSES[index]
  const epithet = EPITHETS[cycle] ?? `Ω${cycle - EPITHETS.length + 2}`
  return {
    ...base,
    index,
    cycle,
    stage,
    level: stage + 1,
    endless: stage >= CAMPAIGN_LENGTH,
    isFinal: stage === CAMPAIGN_LENGTH - 1,
    displayName: epithet ? `${epithet} ${base.name}` : base.name,
    hue: (cycle * 47) % 360,
    maxHp: bossMaxHp(stage),
  }
}
