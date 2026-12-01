import { Grid, tone, lighten, darken, memo } from './grid'

const INK = '#14091f'

const ICONS = {
  sword(g) {
    g.line(13, 2, 6, 9, '#dfe6f1', 2)
    g.line(13, 2, 12, 3, '#ffffff', 1)
    g.line(4, 7, 9, 12, '#ffd23f', 2)
    g.line(5, 10, 2, 13, '#8a4b1f', 2)
    g.rect(1, 13, 2, 2, '#ffd23f')
  },
  ghost(g) {
    g.ellipse(8, 7, 5.5, 5.5, tone('#d8ccff'))
    g.rect(3, 7, 10, 7, '#c6b7f5')
    g.rect(3, 13, 2, 2, '#c6b7f5')
    g.rect(7, 13, 2, 2, '#c6b7f5')
    g.rect(11, 13, 2, 2, '#c6b7f5')
    g.clear(5, 14, 2, 2)
    g.clear(9, 14, 2, 2)
    g.rect(5, 6, 2, 3, INK)
    g.rect(9, 6, 2, 3, INK)
    g.rect(7, 10, 2, 1, INK)
  },
  bolt(g) {
    g.poly([[10, 1], [3, 9], [7, 9], [5, 15], [13, 6], [9, 6], [12, 1]], '#ffe14a')
    g.poly([[10, 2], [6, 8], [9, 8], [8, 11]], '#fff7b0')
  },
  target(g) {
    g.ellipse(8, 8, 6.5, 6.5, '#ef4444')
    g.ellipse(8, 8, 4.5, 4.5, '#ffffff')
    g.ellipse(8, 8, 2.5, 2.5, '#ef4444')
    g.rect(7, 7, 2, 2, '#ffd23f')
  },
  skull(g) {
    g.ellipse(8, 7, 5.5, 5.5, tone('#efe8d0'))
    g.rect(5, 10, 6, 4, '#efe8d0')
    g.rect(4, 6, 3, 3, INK)
    g.rect(9, 6, 3, 3, INK)
    g.rect(7, 9, 2, 2, INK)
    g.rect(6, 12, 1, 2, INK)
    g.rect(9, 12, 1, 2, INK)
  },
  coin(g) {
    g.ellipse(6, 6, 5.5, 5.5, tone('#ffd23f'))
    g.rect(5, 3, 2, 6, '#b97a0c')
    g.rect(3, 2, 2, 1, '#fff3a8')
  },
  flame(g) {
    g.poly([[8, 1], [11, 5], [13, 10], [11, 14], [5, 14], [3, 10], [5, 6], [7, 8]], '#f97316')
    g.poly([[8, 6], [10, 9], [10, 13], [6, 13], [6, 9]], '#ffd23f')
    g.rect(7, 11, 2, 2, '#fff7b0')
  },
  meteor(g) {
    g.poly([[1, 1], [9, 5], [5, 9]], '#f97316')
    g.poly([[1, 1], [6, 4], [4, 6]], '#ffd23f')
    g.ellipse(10, 10, 4.5, 4.5, tone('#e2433a'))
    g.rect(8, 8, 2, 2, '#ffb48a')
  },
  shop(g) {
    g.rect(6, 2, 4, 3, '#a8672a')
    g.ellipse(8, 10, 5.5, 4.5, tone('#c98a4b'))
    g.rect(5, 5, 6, 1, '#ffd23f')
    g.rect(7, 8, 2, 5, '#ffd23f')
    g.rect(6, 8, 4, 1, '#ffd23f')
    g.rect(6, 12, 4, 1, '#ffd23f')
  },
  wand(g) {
    g.line(3, 14, 10, 7, '#8a4b1f', 2)
    g.line(3, 14, 4, 13, '#ffd23f', 1)
    g.rect(11, 1, 2, 6, '#fff3a8')
    g.rect(9, 3, 6, 2, '#fff3a8')
    g.rect(10, 2, 4, 4, '#ffe14a')
    g.rect(2, 3, 2, 2, '#c4b5fd')
    g.rect(13, 10, 2, 2, '#c4b5fd')
  },
  chart(g) {
    g.rect(2, 9, 3, 5, '#4aa8ff')
    g.rect(6, 5, 3, 9, '#4ade80')
    g.rect(10, 2, 3, 12, '#ffd23f')
    g.rect(1, 14, 14, 1, '#cfc6ee')
  },
  trophy(g) {
    g.poly([[4, 2], [12, 2], [11, 8], [9, 10], [7, 10], [5, 8]], tone('#ffd23f'))
    g.ring(3.5, 5, 2.5, 2.5, 1, '#e0a312')
    g.ring(12.5, 5, 2.5, 2.5, 1, '#e0a312')
    g.rect(7, 10, 2, 2, '#e0a312')
    g.rect(5, 12, 6, 2, '#b97a0c')
  },
  lock(g) {
    g.ring(8, 6, 3.5, 4.5, 1.5, '#cfd6e4')
    g.rect(3, 7, 10, 7, tone('#ffd23f'))
    g.rect(7, 9, 2, 3, INK)
  },
  gear(g) {
    g.ellipse(8, 8, 5, 5, '#b4bdcc')
    for (const [x, y] of [[7, 1], [7, 12], [1, 7], [12, 7]]) g.rect(x, y, 3, 3, '#b4bdcc')
    for (const [x, y] of [[2, 2], [11, 2], [2, 11], [11, 11]]) g.rect(x, y, 3, 3, '#8c96a8')
    g.ellipse(8, 8, 2, 2, INK)
  },
  sound(g) {
    g.rect(2, 6, 3, 4, '#dfe6f1')
    g.poly([[5, 6], [9, 3], [9, 13], [5, 10]], '#dfe6f1')
    g.rect(11, 6, 1, 4, '#ffd23f')
    g.rect(13, 4, 1, 8, '#ffd23f')
  },
  mute(g) {
    g.rect(2, 6, 3, 4, '#8f98aa')
    g.poly([[5, 6], [9, 3], [9, 13], [5, 10]], '#8f98aa')
    g.line(11, 5, 14, 11, '#ef4444', 2)
    g.line(14, 5, 11, 11, '#ef4444', 2)
  },
  star(g) {
    const pts = []
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const r = i % 2 === 0 ? 7 : 3
      pts.push([8 + Math.cos(a) * r, 8.4 + Math.sin(a) * r])
    }
    g.poly(pts, '#ffd23f')
    g.rect(7, 6, 2, 3, '#fff3a8')
  },
  burst(g) {
    const pts = []
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      const r = i % 2 === 0 ? 7.5 : 3.5
      pts.push([8 + Math.cos(a) * r, 8 + Math.sin(a) * r])
    }
    g.poly(pts, '#ff7a1a')
    g.ellipse(8, 8, 3.2, 3.2, '#ffe14a')
  },
  clock(g) {
    g.ellipse(8, 8, 6.5, 6.5, tone('#f2ecff'))
    g.rect(7, 3, 2, 6, INK)
    g.rect(7, 8, 5, 2, INK)
  },
  crown(g) {
    g.poly([[2, 12], [2, 5], [5, 8], [8, 3], [11, 8], [14, 5], [14, 12]], tone('#ffd23f'))
    g.rect(2, 11, 12, 3, '#e0a312')
    g.rect(7, 8, 2, 2, '#ef4444')
  },
  pointer(g) {
    g.poly([[4, 2], [4, 13], [7, 10], [9, 14], [11, 13], [9, 9], [13, 9]], '#ffffff')
  },
  gift(g) {
    g.rect(3, 7, 10, 7, '#ef4444')
    g.rect(2, 5, 12, 3, '#ff6b81')
    g.rect(7, 5, 2, 9, '#ffe14a')
    g.rect(5, 3, 3, 2, '#ffe14a')
    g.rect(9, 3, 3, 2, '#ffe14a')
  },
  check(g) {
    g.line(3, 8, 6, 11, '#4ade80', 3)
    g.line(6, 11, 13, 3, '#4ade80', 3)
  },
  close(g) {
    g.line(3, 3, 12, 12, '#f2ecff', 3)
    g.line(12, 3, 3, 12, '#f2ecff', 3)
  },
  flag(g) {
    g.rect(3, 2, 2, 13, '#8a4b1f')
    g.poly([[5, 2], [14, 5], [5, 9]], '#ef4444')
  },
  chain(g) {
    g.ring(5.5, 8, 4.5, 3.5, 1.5, '#c3cbd8')
    g.ring(10.5, 8, 4.5, 3.5, 1.5, '#e5eaf3')
  },
  gem(g) {
    g.poly([[8, 2], [13, 6], [8, 14], [3, 6]], tone('#5fe0ff'))
    g.poly([[8, 2], [10, 6], [8, 14], [6, 6]], '#c2f6ff')
  },
  book(g) {
    g.rect(3, 2, 10, 12, '#6d3bd1')
    g.rect(3, 2, 2, 12, '#4a2594')
    g.rect(6, 4, 5, 8, '#efe8d0')
    g.rect(8, 6, 1, 4, '#b97a0c')
    g.rect(7, 7, 3, 1, '#b97a0c')
  },
  hourglass(g) {
    g.rect(3, 1, 10, 2, '#b97a0c')
    g.rect(3, 13, 10, 2, '#b97a0c')
    g.poly([[4, 3], [12, 3], [9, 8], [12, 13], [4, 13], [7, 8]], '#d9efff')
    g.poly([[6, 11], [10, 11], [8, 9]], '#ffd23f')
  },
  logo(g) {
    // two crossed swords on a 24x24 grid
    for (const flip of [false, true]) {
      g.mir = flip
      g.line(20, 2, 8, 14, '#dfe6f1', 3)
      g.line(20, 2, 19, 3, '#ffffff', 1)
      g.line(5, 11, 12, 18, '#ffd23f', 3)
      g.line(7, 16, 3, 20, '#8a4b1f', 3)
      g.rect(1, 20, 3, 3, '#ffd23f')
      g.mir = false
    }
  },
}

const BIG = { logo: 24, coin: 12 }

export function icon(name) {
  return memo(`icon:${name}`, () => {
    const draw = ICONS[name] ?? ICONS.star
    const size = BIG[name] ?? 16
    const g = new Grid(size, size)
    draw(g)
    g.outline(INK)
    return { url: g.toURL(1), w: size, h: size }
  })
}

// used by the CSS-free spots that want a lighter/darker version of an icon colour
export const iconInk = INK
export { lighten, darken }
