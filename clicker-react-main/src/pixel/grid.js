// Tiny pixel-art toolkit: draw shapes into a grid of colours, auto-outline, export as PNG data URL.
// Everything is drawn without anti-aliasing so sprites stay crisp when upscaled with `image-rendering: pixelated`.

const toRgb = (c) => {
  let h = c.replace('#', '')
  if (h.length === 3) h = h.split('').map((x) => x + x).join('')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}
const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')

export function mix(a, b, t) {
  const A = toRgb(a)
  const B = toRgb(b)
  return toHex(A.map((v, i) => v + (B[i] - v) * t))
}
export const lighten = (c, t) => mix(c, '#ffffff', t)
export const darken = (c, t) => mix(c, '#000000', t)

// 4-level cel shading for rounded shapes (light from the top-left).
export function tone(base) {
  const L = lighten(base, 0.3)
  const D = darken(base, 0.2)
  const DD = darken(base, 0.4)
  return (dx, dy) => {
    const l = -(dx * 0.55 + dy * 0.8)
    if (l > 0.55) return L
    if (l < -0.72) return DD
    if (l < -0.22) return D
    return base
  }
}

export class Grid {
  constructor(w, h) {
    this.w = w
    this.h = h
    this.d = new Array(w * h).fill(null)
    this.mir = false // when true every draw is mirrored left<->right
  }

  inb(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h
  }
  get(x, y) {
    return this.inb(x, y) ? this.d[y * this.w + x] : null
  }
  put(x, y, c) {
    if (this.inb(x, y)) this.d[y * this.w + x] = c
  }
  set(x, y, c) {
    x = Math.floor(x)
    y = Math.floor(y)
    this.put(x, y, c)
    if (this.mir) this.put(this.w - 1 - x, y, c)
  }

  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c)
  }
  clear(x, y, w, h) {
    this.rect(x, y, w, h, null)
  }

  // c may be a colour or (dx, dy, x, y) => colour | null
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx
        const dy = (y + 0.5 - cy) / ry
        if (dx * dx + dy * dy <= 1) {
          const col = typeof c === 'function' ? c(dx, dy, x, y) : c
          if (col) this.set(x, y, col)
        }
      }
    }
  }

  ring(cx, cy, rx, ry, t, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const o = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2
        const i = ((x + 0.5 - cx) / (rx - t)) ** 2 + ((y + 0.5 - cy) / (ry - t)) ** 2
        if (o <= 1 && i > 1) {
          const col = typeof c === 'function' ? c(x, y) : c
          if (col) this.set(x, y, col)
        }
      }
    }
  }

  poly(pts, c) {
    const ys = pts.map((p) => p[1])
    const y0 = Math.floor(Math.min(...ys))
    const y1 = Math.ceil(Math.max(...ys))
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5
      const xs = []
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i]
        const [bx, by] = pts[(i + 1) % pts.length]
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) * (bx - ax)) / (by - ay))
      }
      xs.sort((a, b) => a - b)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.5); x + 0.5 < xs[k + 1]; x++) {
          const col = typeof c === 'function' ? c(x, y) : c
          if (col) this.set(x, y, col)
        }
      }
    }
  }

  line(x0, y0, x1, y1, c, th = 1) {
    x0 = Math.round(x0)
    y0 = Math.round(y0)
    x1 = Math.round(x1)
    y1 = Math.round(y1)
    const dx = Math.abs(x1 - x0)
    const dy = -Math.abs(y1 - y0)
    const sx = x0 < x1 ? 1 : -1
    const sy = y0 < y1 ? 1 : -1
    let err = dx + dy
    const off = -Math.floor((th - 1) / 2)
    for (;;) {
      for (let j = 0; j < th; j++) for (let i = 0; i < th; i++) this.set(x0 + off + i, y0 + off + j, c)
      if (x0 === x1 && y0 === y1) break
      const e2 = 2 * err
      if (e2 >= dy) {
        err += dy
        x0 += sx
      }
      if (e2 <= dx) {
        err += dx
        y0 += sy
      }
    }
  }

  // Rim light: lighter on top/left edges, darker on bottom/right edges of every shape.
  bevel(light = 0.22, dark = 0.26) {
    const src = [...this.d]
    const at = (x, y) => (this.inb(x, y) ? src[y * this.w + x] : null)
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        let c = src[y * this.w + x]
        if (!c || c.length > 7) continue
        if (!at(x, y - 1)) c = lighten(c, light)
        else if (!at(x - 1, y)) c = lighten(c, light * 0.55)
        if (!at(x, y + 1)) c = darken(c, dark)
        else if (!at(x + 1, y)) c = darken(c, dark * 0.55)
        this.d[y * this.w + x] = c
      }
    }
  }

  outline(color) {
    const src = [...this.d]
    const at = (x, y) => (this.inb(x, y) ? src[y * this.w + x] : null)
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (src[y * this.w + x]) continue
        if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) this.d[y * this.w + x] = color
      }
    }
  }

  // Flat ground shadow written only into empty cells.
  shadow(cx, cy, rx, ry, color) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx
        const dy = (y + 0.5 - cy) / ry
        if (dx * dx + dy * dy <= 1 && !this.get(x, y)) this.put(x, y, color)
      }
    }
  }

  toURL(scale = 1) {
    const canvas = document.createElement('canvas')
    canvas.width = this.w * scale
    canvas.height = this.h * scale
    const ctx = canvas.getContext('2d')
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const c = this.d[y * this.w + x]
        if (!c) continue
        ctx.fillStyle = c
        ctx.fillRect(x * scale, y * scale, scale, scale)
      }
    }
    return canvas.toDataURL('image/png')
  }
}

const cache = new Map()
export function memo(key, fn) {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key)
}
