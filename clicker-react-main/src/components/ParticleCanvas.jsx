import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const MAX_PARTICLES = 700

// Imperative canvas particle system. Call ref.current.burst({...}) from the parent.
const ParticleCanvas = forwardRef(function ParticleCanvas(_, ref) {
  const canvasRef = useRef(null)
  const particles = useRef([])
  const startRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dims = { w: 0, h: 0, dpr: 1 }
    let raf = 0
    let last = 0

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect()
      dims.dpr = Math.min(window.devicePixelRatio || 1, 2)
      dims.w = rect.width
      dims.h = rect.height
      canvas.width = Math.max(1, Math.floor(rect.width * dims.dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dims.dpr))
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas.parentElement)

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.setTransform(dims.dpr, 0, 0, dims.dpr, 0, 0)
      ctx.clearRect(0, 0, dims.w, dims.h)

      const arr = particles.current
      let w = 0
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i]
        p.age += dt
        if (p.age >= p.life) continue
        const t = p.age / p.life
        p.vy += p.g * dt
        const drag = Math.pow(p.drag, dt * 60)
        p.vx *= drag
        p.vy *= drag
        p.x += p.vx * dt
        p.y += p.vy * dt

        // chunky square pixels on a 4px grid that shrink and blink out
        const size = Math.max(4, Math.round((p.size * (1 - t * 0.7)) / 4) * 4)
        if (t > 0.7 && Math.floor(p.age * 30) % 2 === 0) {
          arr[w++] = p
          continue
        }
        ctx.fillStyle = p.color
        ctx.fillRect(Math.round(p.x / 4) * 4, Math.round(p.y / 4) * 4, size, size)
        arr[w++] = p
      }
      arr.length = w

      if (w > 0) raf = requestAnimationFrame(frame)
      else {
        raf = 0
        ctx.clearRect(0, 0, dims.w, dims.h)
      }
    }

    startRef.current = () => {
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
      raf = 0
      startRef.current = null
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      burst({
        x,
        y,
        count = 12,
        colors = ['#fff'],
        speed = 240,
        angle = -Math.PI / 2,
        spread = Math.PI * 2,
        gravity = 500,
        life = 0.6,
        size = 3.5,
        drag = 0.985,
        shape = 'circle',
      }) {
        const arr = particles.current
        for (let i = 0; i < count && arr.length < MAX_PARTICLES; i++) {
          const a = angle + (Math.random() - 0.5) * spread
          const v = speed * (0.35 + Math.random() * 0.75)
          arr.push({
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            g: gravity,
            drag,
            age: 0,
            life: life * (0.6 + Math.random() * 0.7),
            size: size * (0.6 + Math.random() * 0.8),
            color: colors[(Math.random() * colors.length) | 0],
            shape,
          })
        }
        startRef.current?.()
      },
    }),
    [],
  )

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />
})

export default ParticleCanvas
