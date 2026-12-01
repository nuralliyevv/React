// Tiny synthesized sound-effect engine (Web Audio, zero asset files).

let ctx = null
let master = null
let muted = false
let volume = 0.6
let noiseBuffer = null
let lastHit = 0

function ensure() {
  if (muted) return null
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    try {
      ctx = new AC()
    } catch {
      return null
    }
    master = ctx.createGain()
    master.gain.value = volume
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

export function configureSound(next) {
  if (typeof next.muted === 'boolean') muted = next.muted
  if (typeof next.volume === 'number') {
    volume = next.volume
    if (master) master.gain.value = volume
  }
}

// Browsers only allow audio after a gesture: call this from the first pointer event.
export function unlockAudio() {
  ensure()
}

function tone({ freq, to, dur = 0.12, type = 'sine', gain = 0.25, delay = 0 }) {
  const c = ensure()
  if (!c) return
  const t0 = c.currentTime + delay
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(master)
  osc.start(t0)
  osc.stop(t0 + dur + 0.03)
}

function noise({ dur = 0.15, gain = 0.2, freq = 1800, to, q = 0.8, type = 'bandpass', delay = 0 }) {
  const c = ensure()
  if (!c) return
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const t0 = c.currentTime + delay
  const src = c.createBufferSource()
  src.buffer = noiseBuffer
  src.loop = true
  const f = c.createBiquadFilter()
  f.type = type
  f.Q.value = q
  f.frequency.setValueAtTime(freq, t0)
  if (to) f.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(f).connect(g).connect(master)
  src.start(t0)
  src.stop(t0 + dur + 0.05)
}

export const sfx = {
  hit() {
    const now = performance.now()
    if (now - lastHit < 35) return
    lastHit = now
    const base = 150 + Math.random() * 60
    tone({ freq: base * 2, to: base * 0.6, dur: 0.1, type: 'triangle', gain: 0.22 })
    noise({ dur: 0.07, gain: 0.16, freq: 2400, to: 900 })
  },
  auto() {
    tone({ freq: 520, to: 260, dur: 0.07, type: 'sine', gain: 0.08 })
  },
  crit() {
    tone({ freq: 220, to: 70, dur: 0.22, type: 'sawtooth', gain: 0.22 })
    tone({ freq: 1200, to: 1800, dur: 0.14, type: 'square', gain: 0.07 })
    noise({ dur: 0.18, gain: 0.3, freq: 3200, to: 600 })
  },
  fire() {
    noise({ dur: 0.7, gain: 0.35, freq: 400, to: 2400, q: 0.5 })
    tone({ freq: 120, to: 50, dur: 0.5, type: 'sawtooth', gain: 0.15 })
  },
  lightning() {
    for (let i = 0; i < 5; i++) {
      noise({ dur: 0.18, gain: 0.3, freq: 5000, to: 800, type: 'highpass', delay: i * 0.14 })
      tone({ freq: 900 + i * 90, to: 120, dur: 0.16, type: 'sawtooth', gain: 0.1, delay: i * 0.14 })
    }
  },
  meteor() {
    noise({ dur: 0.65, gain: 0.2, freq: 3000, to: 200, q: 0.4, type: 'lowpass' })
    tone({ freq: 90, to: 30, dur: 0.6, type: 'sine', gain: 0.35, delay: 0.62 })
    noise({ dur: 0.7, gain: 0.5, freq: 800, to: 80, type: 'lowpass', delay: 0.62 })
  },
  defeat() {
    noise({ dur: 0.9, gain: 0.35, freq: 1800, to: 120, type: 'lowpass' })
    tone({ freq: 160, to: 40, dur: 0.8, type: 'sawtooth', gain: 0.25 })
    ;[523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, dur: 0.22, type: 'triangle', gain: 0.16, delay: 0.35 + i * 0.1 }))
  },
  buy() {
    tone({ freq: 700, dur: 0.07, type: 'square', gain: 0.07 })
    tone({ freq: 1050, dur: 0.12, type: 'square', gain: 0.07, delay: 0.06 })
  },
  deny() {
    tone({ freq: 160, to: 110, dur: 0.16, type: 'square', gain: 0.1 })
  },
  unlock() {
    ;[392, 523, 659, 880].forEach((f, i) => tone({ freq: f, dur: 0.18, type: 'triangle', gain: 0.18, delay: i * 0.07 }))
  },
  levelup() {
    ;[523, 659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, dur: 0.2, type: 'triangle', gain: 0.18, delay: i * 0.08 }))
  },
  achievement() {
    tone({ freq: 880, dur: 0.14, type: 'sine', gain: 0.2 })
    tone({ freq: 1320, dur: 0.3, type: 'sine', gain: 0.2, delay: 0.12 })
    tone({ freq: 1760, dur: 0.4, type: 'sine', gain: 0.1, delay: 0.12 })
  },
  intro() {
    tone({ freq: 70, to: 45, dur: 0.7, type: 'sawtooth', gain: 0.25 })
    noise({ dur: 0.5, gain: 0.18, freq: 300, to: 100, type: 'lowpass' })
  },
  click() {
    tone({ freq: 600, dur: 0.04, type: 'square', gain: 0.05 })
  },
}
