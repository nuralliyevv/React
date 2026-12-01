import { Grid, tone, memo } from './grid'

const INK = '#2a0a05'

export function fireballSprite() {
  return memo('fx:fire', () => {
    const g = new Grid(16, 16)
    g.ellipse(8, 8, 7.5, 7.5, (dx, dy) => {
      const d = Math.hypot(dx, dy)
      return d < 0.4 ? '#fffbe0' : d < 0.65 ? '#ffe14a' : d < 0.85 ? '#fb923c' : '#e2433a'
    })
    g.outline(INK)
    return g.toURL(1)
  })
}

export function meteorSprite() {
  return memo('fx:meteor', () => {
    const g = new Grid(32, 32)
    g.poly([[0, 0], [20, 10], [10, 20]], '#e2433a')
    g.poly([[2, 2], [16, 10], [10, 16]], '#fb923c')
    g.poly([[5, 5], [13, 9], [9, 13]], '#ffe14a')
    g.ellipse(21, 21, 10, 10, tone('#a8321f'))
    g.rect(15, 14, 4, 2, '#ffb48a')
    g.rect(24, 22, 3, 3, '#5a1a10')
    g.rect(17, 24, 3, 2, '#5a1a10')
    g.outline('#1a0508')
    return g.toURL(1)
  })
}

export function ringSprite() {
  return memo('fx:ring', () => {
    const g = new Grid(40, 40)
    g.ring(20, 20, 19.5, 19.5, 4, (x, y) => ((x + y) % 2 === 0 ? '#ffffff' : '#ff7a8a'))
    return g.toURL(1)
  })
}
