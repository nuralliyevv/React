import { Grid, tone, lighten, darken, memo } from './grid'

export const SPRITE = 48
const INK = '#120820'
const GOLD = '#ffd23f'
const GOLD_D = '#d99a14'

// ---------------------------------------------------------------------------
// Each boss is a function (grid, t) where t = 0 | 1 is the animation frame.
// Draw back-to-front. `g.mir = true` mirrors every draw across the centre line.
// ---------------------------------------------------------------------------
const BOSSES = {
  slime(g, t) {
    const base = '#3ddc84'
    g.mir = false
    g.ellipse(24, 34 + t, 19 + t, 14 - t, tone(base))
    g.clear(0, 45, 48, 3)
    g.rect(12, 27, 4, 2, '#eaffdc')
    g.rect(10, 30, 2, 2, '#eaffdc')
    g.rect(33, 39, 2, 2, lighten(base, 0.4))
    g.rect(37, 35, 2, 2, lighten(base, 0.4))
    g.rect(13, 40, 2, 2, darken(base, 0.25))
    g.mir = true
    g.rect(15, 30, 6, 7, '#ffffff')
    g.rect(17, 33, 3, 4, '#0b2a18')
    g.rect(18, 33, 1, 1, '#ffffff')
    g.line(13, 28, 20, 31, '#0b4a2a', 2)
    g.mir = false
    g.rect(19, 40, 10, 2, '#0b2a18')
    g.rect(20, 38, 2, 3, '#ffffff')
    g.rect(27, 38, 2, 3, '#ffffff')
    // crown
    g.mir = true
    g.poly([[14, 22], [15, 10], [20, 16], [24, 6], [24, 22]], GOLD)
    g.rect(14, 19, 20, 4, GOLD_D)
    g.mir = false
    g.rect(23, 19, 2, 2, '#ef4444')
    g.rect(17, 20, 2, 2, '#4aa8ff')
    g.rect(29, 20, 2, 2, '#4aa8ff')
    g.rect(15, 9, 2, 2, '#fff3a8')
    g.rect(31, 9, 2, 2, '#fff3a8')
    g.rect(23, 5, 2, 2, '#fff3a8')
  },

  skeleton(g, t) {
    const bone = '#efe8d0'
    g.mir = true
    g.poly([[10, 22], [24, 19], [24, 44], [19, 45], [14, 40], [8, 44]], '#3a1f5c')
    g.rect(18, 37, 4, 8, bone)
    g.rect(16, 43, 6, 2, '#3b2a4d')
    g.rect(18, 35, 12, 3, bone)
    g.rect(16, 23, 16, 13, bone)
    g.rect(23, 23, 2, 13, lighten(bone, 0.25))
    for (const y of [26, 29, 32]) g.rect(18, y, 5, 1, '#8d845f')
    g.ellipse(12.5, 24, 4.5, 3.5, tone('#8a97a8'))
    g.rect(10, 19, 2, 3, '#c3cbd8')
    g.bevel()
    // skull
    g.ellipse(24, 12, 8.5, 8, tone(bone))
    g.rect(19, 17, 10, 5, bone)
    g.rect(16, 6, 16, 2, '#6b7689')
    g.rect(18, 10, 4, 4, INK)
    g.rect(19, 11, 2, 2, t ? '#b8ffff' : '#2ec4cf')
    g.rect(23, 15, 2, 2, INK)
    for (const x of [20, 22]) g.rect(x, 19, 1, 2, '#8d845f')
    g.mir = false
    // shield
    g.poly([[4, 27], [13, 27], [13, 38], [8, 43], [4, 38]], '#6d3bd1')
    g.rect(7, 31, 2, 6, GOLD)
    g.rect(5, 33, 6, 2, GOLD)
    g.line(14, 26, 11, 33, bone, 2)
    // sword arm
    g.line(34, 26, 38, 22, bone, 2)
    g.rect(38, 3, 3, 20, '#cfd8e3')
    g.rect(38, 3, 1, 20, '#ffffff')
    g.rect(35, 23, 9, 2, GOLD)
    g.rect(38, 25, 3, 4, '#7a4a1f')
    g.rect(38, 29, 3, 1, GOLD)
  },

  knight(g, t) {
    const steel = '#585d80'
    g.mir = true
    g.poly([[8, 22], [24, 20], [24, 42], [5, 46]], '#4b2a85')
    g.rect(16, 37, 6, 8, '#3b3f5c')
    g.rect(15, 43, 7, 3, '#1f2133')
    g.rect(13, 21, 22, 16, steel)
    g.rect(13, 35, 22, 2, GOLD)
    g.ellipse(11, 23, 5.5, 4.5, tone('#6c7196'))
    g.poly([[8, 19], [7, 13], [12, 19]], '#b3b9d0')
    g.bevel()
    // helm
    g.ellipse(24, 11, 9.5, 6, steel)
    g.rect(15, 11, 18, 10, steel)
    g.poly([[15, 10], [9, 7], [4, 1], [8, 2], [12, 5], [16, 7]], '#d3d7e2')
    g.bevel()
    g.rect(16, 12, 16, 3, '#0a0510')
    g.rect(18, 13, 4, 1, t ? '#ff9aa8' : '#ff3355')
    for (const y of [17, 19]) g.rect(18, y, 4, 1, '#0a0510')
    g.rect(23, 6, 2, 6, '#8d93b4')
    g.mir = false
    g.poly([[24, 6], [27, 1], [34, 1], [36, 6], [30, 4], [28, 8]], '#e11d48')
    g.poly([[24, 25], [27, 29], [24, 34], [21, 29]], '#a855f7')
    g.rect(23, 27, 1, 2, '#f0d4ff')
    // sword
    g.rect(38, 9, 3, 28, '#cfd6e6')
    g.rect(38, 9, 1, 28, '#ffffff')
    g.rect(35, 37, 9, 2, GOLD)
    g.rect(38, 39, 3, 5, '#6b3a1a')
    g.rect(41, 12 + t * 3, 1, 4, '#c084fc')
    g.rect(37, 20 - t * 3, 1, 4, '#c084fc')
  },

  fire(g, t) {
    g.mir = true
    g.poly([[24, 2 + t * 2], [30, 12], [36, 8], [38, 20], [44, 18], [42, 36], [36, 45], [24, 46], [12, 45], [6, 36], [4, 18], [10, 20], [12, 8], [18, 12]], '#f97316')
    g.poly([[24, 10 - t], [28, 18], [33, 16], [34, 28], [24, 34], [14, 28], [15, 16], [20, 18]], '#facc15')
    g.ellipse(24, 37, 12, 8, tone('#d1301c'))
    g.line(14, 31, 8, 38, '#b02514', 4)
    g.ellipse(7, 40, 3.5, 3.5, tone('#d1301c'))
    g.rect(3, 43, 1, 2, '#fff7ed')
    g.rect(6, 44, 1, 2, '#fff7ed')
    g.rect(9, 43, 1, 2, '#fff7ed')
    g.ellipse(24, 20, 10, 10, tone('#e8452c'))
    g.poly([[15, 14], [10, 12], [6, 6], [5, 1], [9, 5], [14, 9], [17, 11]], '#2a120b')
    g.poly([[14, 12], [15, 5], [19, 9], [21, 2 - t], [24, 8], [24, 12]], '#ffb21a')
    g.line(17, 16, 22, 18, '#2a0502', 2)
    g.rect(18, 18, 4, 2, '#ffe14a')
    g.rect(20, 18, 1, 2, '#2a0502')
    g.rect(22, 22, 1, 1, '#2a0502')
    g.rect(18, 24, 6, 4, '#1a0503')
    g.rect(19, 24, 2, 2, '#fff7ed')
    g.mir = false
    g.rect(24, 24, 1, 4, '#1a0503')
    g.rect(20, 26, 8, 1, '#fb923c')
    g.line(20, 33, 22, 38, '#ffd23f')
    g.line(28, 33, 26, 38, '#ffd23f')
    g.rect(22, 29, 4, 1, '#ffd23f')
  },

  ice(g, t) {
    const body = '#79c4f5'
    g.mir = true
    g.poly([[16, 24], [4, 10], [6, 20], [1, 25], [7, 28], [5, 35], [15, 32]], '#4f8fd8')
    g.poly([[16, 26], [7, 15], [8, 22], [4, 26], [9, 29], [8, 33], [15, 31]], '#a9dcff')
    g.poly([[16, 30], [15, 46], [24, 46], [24, 30]], '#4a8fd6')
    g.ellipse(24, 20, 10, 11, tone('#a9dcff'))
    g.rect(19, 24, 10, 9, '#a9dcff')
    g.poly([[15, 12], [9, 8], [5, 2], [8, 3], [13, 7], [17, 9]], '#eaf8ff')
    g.poly([[18, 10], [19, 4], [22, 8], [24, 1], [24, 9]], '#eaf8ff')
    g.rect(17, 16, 4, 2, t ? '#c5ffff' : '#38e8ff')
    g.rect(18, 17, 2, 1, INK)
    g.rect(21, 27, 1, 2, '#0c2547')
    g.rect(19, 31, 5, 1, '#0c2547')
    g.rect(20, 32, 1, 2, '#ffffff')
    g.mir = false
    g.rect(10, 38 + t * 2, 2, 2, '#ffffff')
    g.rect(36, 36 - t * 2, 2, 2, '#e0f5ff')
    g.rect(31, 41 + t, 2, 2, '#ffffff')
  },

  shadow(g, t) {
    g.mir = true
    for (let y = 2; y < 46; y++) {
      for (let x = 0; x < 24; x++) {
        const d = Math.hypot(x - 14, y - 28)
        if (d < 16 + ((x + y + t) % 3) && (x + y + t) % 2 === 0) g.set(x, y, '#4a1f80')
      }
    }
    g.poly([[24, 6], [18, 12], [10, 5], [10, 20], [7, 28], [14, 38], [18, 43], [24, 45]], '#2b1250')
    g.poly([[11, 8], [14, 13], [11, 17]], '#9b3fd0')
    g.poly([[14, 26], [24, 22], [24, 38], [19, 42], [15, 36]], '#1b0b36')
    g.bevel(0.2, 0.2)
    g.rect(13, 19, 5, 3, t ? '#ffb6ff' : '#e879f9')
    g.rect(15, 20, 1, 2, '#1a0033')
    g.rect(18, 27, 2, 2, '#e879f9')
    g.rect(21, 22, 3, 3, '#a21caf')
    g.rect(20, 33, 3, 2, '#05020a')
    g.rect(17, 36, 2, 3, '#fdf4ff')
    g.rect(21, 37, 2, 4, '#fdf4ff')
    g.ellipse(11, 44, 5, 2, '#3a1a66')
    g.rect(7, 45, 1, 2, '#fdf4ff')
    g.rect(10, 46, 1, 1, '#fdf4ff')
    g.mir = false
    g.rect(23, 14 + t, 2, 6, '#c026d3')
  },

  golem(g, t) {
    const stone = '#8c8478'
    g.mir = true
    g.rect(15, 37, 7, 9, darken(stone, 0.15))
    g.rect(12, 18, 24, 19, stone)
    g.ellipse(11, 20, 6, 5, tone(stone))
    g.rect(3, 22, 7, 12, stone)
    g.rect(2, 33, 9, 9, tone(stone)(0, 0))
    g.rect(17, 6, 14, 11, stone)
    g.rect(17, 6, 14, 3, darken(stone, 0.25))
    g.rect(14, 28, 6, 3, '#4a7d1a')
    g.rect(14, 26, 3, 2, '#6aa326')
    g.bevel()
    g.rect(19, 11, 3, 2, t ? '#fff0a0' : '#ffb21a')
    g.rect(15, 24, 1, 6, '#3a342d')
    g.rect(5, 26, 1, 5, '#3a342d')
    g.mir = false
    g.rect(23, 14, 2, 1, '#3a342d')
    g.rect(21, 14, 6, 1, '#3a342d')
    const rune = t ? '#fff0a0' : '#ffb21a'
    g.ring(24, 28, 5, 5, 1, rune)
    g.rect(23, 23, 2, 10, rune)
    g.rect(19, 27, 10, 2, rune)
    g.rect(6 + t, 4 - t, 3, 3, '#8c8478')
    g.rect(39, 6 + t, 3, 3, '#8c8478')
    g.rect(41, 14 - t, 2, 2, '#8c8478')
  },

  demon(g, t) {
    g.mir = true
    g.poly([[17, 24], [4, 4], [6, 18], [1, 24], [7, 26], [5, 34], [15, 32]], '#7d1c2e')
    g.line(17, 26, 5, 10, '#b13a4e', 1)
    g.line(16, 28, 3, 24, '#b13a4e', 1)
    g.poly([[10, 48], [12, 31], [24, 27], [24, 48]], '#4a1220')
    g.rect(18, 34, 12, 12, '#5d1727')
    g.ellipse(11, 29, 5, 4, tone('#5d1727'))
    g.poly([[8, 26], [6, 20], [12, 26]], GOLD)
    g.ring(24, 40, 5, 5, 1, GOLD)
    g.bevel(0.18, 0.2)
    g.poly([[16, 24], [18, 33], [24, 36], [24, 24]], '#8a1020')
    g.ellipse(24, 17, 9, 10, tone('#c4243a'))
    g.poly([[16, 12], [10, 12], [5, 8], [3, 1], [8, 5], [13, 8], [17, 10]], '#e8d9a0')
    g.poly([[15, 11], [15, 6], [19, 9], [21, 4], [24, 8], [24, 11]], GOLD)
    g.line(16, 14, 22, 16, '#2a0510', 2)
    g.rect(17, 16, 4, 2, t ? '#ffffff' : '#ffe9ec')
    g.rect(19, 16, 1, 2, '#be123c')
    g.rect(22, 20, 1, 3, '#7a0a1c')
    g.rect(19, 24, 5, 1, '#1f0309')
    g.rect(18, 24, 1, 3, '#fff1f2')
    g.mir = false
    g.rect(24, 20, 1, 3, '#7a0a1c')
    g.rect(23, 38, 2, 5, GOLD)
    g.rect(21, 40, 6, 1, GOLD)
  },

  void(g, t) {
    for (const [x, y] of [[4, 6], [10, 3], [40, 5], [44, 14], [3, 24], [45, 30], [7, 40], [41, 42], [20, 2], [31, 3]]) {
      g.rect(x, y, 1, 1, (x + y + t) % 3 === 0 ? '#ffffff' : '#a78bfa')
    }
    g.ring(24, 25, 23, 7, 2, (x, y) => ((x + y + t) % 4 === 0 ? '#e9b3ff' : '#8b2fe0'))
    for (const x of [14, 20, 28, 34]) {
      g.line(x, 38, x + (t ? -2 : 2), 43, '#7c3aed', 3)
      g.line(x + (t ? -2 : 2), 43, x, 46, '#7c3aed', 3)
    }
    g.ellipse(24, 24, 17, 17, (dx, dy) => {
      const d = Math.hypot(dx, dy)
      if (d < 0.45) return '#07010f'
      if (d < 0.75) return '#1b0638'
      if (d < 0.92) return dx + dy < -0.5 ? '#6e2bd0' : '#4a148f'
      return dx + dy < -0.6 ? '#d49bff' : '#a45cf0'
    })
    g.ellipse(24, 24, 14, 6.5, '#fdf4ff')
    g.ellipse(24, 24, 5.5, 5.5, (dx, dy) => (Math.hypot(dx, dy) < 0.5 ? '#f0abfc' : Math.hypot(dx, dy) < 0.8 ? '#c026d3' : '#6b0f8a'))
    g.rect(23, 18, 2, 12, '#05000d')
    g.rect(21, 21, 2, 2, '#ffffff')
    g.ring(24, 25, 23, 7, 2, (x, y) => (y > 27 ? ((x + y + t) % 4 === 0 ? '#e9b3ff' : '#8b2fe0') : null))
  },

  overlord(g, t) {
    g.mir = true
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI + Math.PI + (t ? 0.2 : 0)
      g.line(24, 24, 24 + Math.cos(a) * 24, 24 + Math.sin(a) * 24 + 8, '#9a6410', 1)
    }
    g.poly([[6, 46], [9, 24], [24, 20], [24, 46]], '#b91c1c')
    g.poly([[6, 46], [9, 24], [11, 24], [9, 46]], GOLD)
    g.rect(14, 24, 20, 22, '#2e2840')
    g.rect(14, 24, 20, 2, GOLD)
    g.rect(23, 26, 2, 20, GOLD_D)
    g.rect(16, 37, 5, 1, GOLD)
    g.ellipse(10, 25, 6, 5, tone('#2e2840'))
    g.poly([[6, 22], [3, 15], [10, 21]], GOLD)
    g.poly([[10, 20], [9, 13], [14, 20]], GOLD)
    g.bevel(0.2, 0.2)
    g.rect(16, 11, 16, 13, '#242034')
    g.rect(16, 11, 16, 1, GOLD)
    g.rect(16, 23, 16, 1, GOLD)
    g.rect(17, 15, 14, 3, '#07040d')
    g.rect(18, 16, 4, 1, t ? '#ffb3b3' : '#ff3b3b')
    g.rect(20, 20, 3, 1, GOLD_D)
    g.poly([[15, 11], [15, 3], [19, 8], [21, 2], [24, 7], [24, 11]], GOLD)
    g.rect(17, 8, 2, 2, '#a855f7')
    g.mir = false
    g.poly([[24, 28], [27, 32], [24, 38], [21, 32]], '#a855f7')
    g.rect(23, 30, 1, 2, '#f5d0fe')
    g.rect(23, 13, 2, 2, '#c084fc')
    g.rect(23, 5, 2, 2, '#ef4444')
    g.poly([[2, 8 + t], [4, 5 + t], [6, 8 + t], [4, 12 + t]], '#c084fc')
    g.poly([[42, 12 - t], [44, 9 - t], [46, 12 - t], [44, 16 - t]], GOLD)
  },
}

export const BOSS_IDS = Object.keys(BOSSES)

// Returns two data-URL frames for the idle animation.
export function bossFrames(id) {
  return memo(`boss:${id}`, () => {
    const draw = BOSSES[id] ?? BOSSES.slime
    return [0, 1].map((t) => {
      const g = new Grid(SPRITE, SPRITE)
      draw(g, t)
      g.mir = false
      g.outline(INK)
      g.shadow(24, 46, 15, 1.5, '#00000070')
      return g.toURL(1)
    })
  })
}
