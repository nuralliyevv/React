import { useEffect, useMemo, useRef, useState } from 'react'
import { getBoss } from '../data/bosses'
import { ABILITY_BY_ID } from '../data/abilities'
import { fmt } from '../game/format'
import { useGameEvents } from '../hooks/useGame'
import BossArt from './BossArt'
import HpBar from './HpBar'
import ComboMeter from './ComboMeter'
import FloatingNumbers from './FloatingNumbers'
import ParticleCanvas from './ParticleCanvas'
import AbilityFX from './AbilityFX'
import BossIntro from './BossIntro'
import VictoryScreen from './VictoryScreen'
import { PixelIcon } from './Icons'
import { SPRITE } from '../pixel/bossSprites'

const rand = (a, b) => a + Math.random() * (b - a)

export default function BossArena({ state, derived, actions }) {
  const arenaRef = useRef(null)
  const hitRef = useRef(null)
  const numbersRef = useRef(null)
  const particlesRef = useRef(null)
  const fxRef = useRef(null)
  const stageRef = useRef(null)
  const [spriteSize, setSpriteSize] = useState(SPRITE * 6)
  const settingsRef = useRef(state.settings)
  settingsRef.current = state.settings

  // keep the sprite on whole-pixel multiples so every art pixel is the same size
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const scale = Math.max(3, Math.min(9, Math.floor(Math.min(r.width - 16, r.height - 28) / SPRITE)))
      setSpriteSize(SPRITE * scale)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const victory = state.phase === 'victory' ? state.victory : null
  const displayStage = victory ? victory.stage : state.stage
  const boss = useMemo(() => getBoss(displayStage), [displayStage])
  const theme = boss.theme

  // centre of the boss sprite, relative to the arena
  function bossCenter() {
    const a = arenaRef.current?.getBoundingClientRect()
    const s = hitRef.current?.getBoundingClientRect()
    if (!a) return { x: 0, y: 0, w: 0, h: 0 }
    if (!s) return { x: a.width / 2, y: a.height / 2, w: a.width, h: a.height }
    return { x: s.left - a.left + s.width / 2, y: s.top - a.top + s.height / 2, w: s.width, h: s.height }
  }

  function hitReact(strong) {
    const el = hitRef.current
    if (!el || typeof el.animate !== 'function') return
    el.animate(
      [
        { transform: 'translate(0,0) scale(1)', filter: 'brightness(1)' },
        {
          transform: `translate(${rand(-7, 7)}px,${rand(-5, 2)}px) scale(${strong ? 0.91 : 0.96}) rotate(${rand(-2.5, 2.5)}deg)`,
          filter: `brightness(${strong ? 2.4 : 1.6}) saturate(1.3)`,
        },
        { transform: 'translate(0,0) scale(1)', filter: 'brightness(1)' },
      ],
      { duration: strong ? 240 : 130, easing: 'steps(3)' },
    )
  }

  function onHit(e) {
    const c = bossCenter()
    const showNumbers = settingsRef.current.numbers
    let x
    let y
    let kind = 'normal'
    if (e.source === 'click') {
      x = e.pos?.x ?? c.x + rand(-20, 20)
      y = e.pos?.y ?? c.y + rand(-20, 20)
      kind = e.crit ? 'crit' : 'normal'
    } else if (e.source === 'auto') {
      x = c.x + rand(-c.w * 0.3, c.w * 0.3)
      y = c.y + rand(-c.h * 0.3, c.h * 0.1)
      kind = e.crit ? 'crit auto' : 'auto'
    } else {
      x = c.x + rand(-c.w * 0.25, c.w * 0.25)
      y = c.y + rand(-c.h * 0.25, c.h * 0.15)
      kind = `ability ${e.abilityId}`
    }

    if (showNumbers) {
      numbersRef.current?.add({
        x,
        y,
        text: fmt(e.damage),
        kind,
        label: e.crit ? 'CRIT!' : null,
        dx: rand(-36, 36),
        rot: rand(-10, 10),
      })
      if (e.source === 'click') numbersRef.current?.add({ x, y, kind: 'slash', rot: rand(-60, 60) })
    }

    const strong = e.crit || e.source === 'ability'
    hitReact(strong)

    if (e.source === 'ability') {
      const color = ABILITY_BY_ID[e.abilityId].color
      particlesRef.current?.burst({
        x: c.x,
        y: c.y,
        count: e.abilityId === 'meteor' ? 70 : 22,
        colors: [color, '#fff', ...theme.particles.slice(0, 2)],
        speed: e.abilityId === 'meteor' ? 520 : 340,
        life: 0.8,
        size: 4.5,
        
      })
    } else {
      particlesRef.current?.burst({
        x,
        y,
        count: e.crit ? 24 : e.source === 'auto' ? 4 : 8,
        colors: e.crit ? ['#fde047', '#fb923c', '#fff'] : [...theme.particles, '#fff'],
        speed: e.crit ? 420 : 260,
        life: e.crit ? 0.6 : 0.4,
        size: e.crit ? 4 : 3,
        gravity: 800,
        
      })
    }
  }

  function onDefeat(e) {
    const c = bossCenter()
    const colors = e.boss.theme.particles
    const wave = (count, speed, delay) =>
      setTimeout(() => {
        particlesRef.current?.burst({ x: c.x, y: c.y, count, colors, speed, life: 1.1, size: 5, gravity: 420 })
        particlesRef.current?.burst({ x: c.x, y: c.y, count: count / 2, colors: ['#fff', ...colors], speed: speed * 1.3, life: 0.8, size: 3,  gravity: 200 })
      }, delay)
    wave(60, 380, 0)
    wave(50, 520, 180)
    wave(40, 300, 420)
    // coin shower
    particlesRef.current?.burst({ x: c.x, y: c.y, count: 30, colors: ['#fde047', '#fbbf24', '#f59e0b'], speed: 460, angle: -Math.PI / 2, spread: Math.PI * 0.9, life: 1.3, size: 5.5, gravity: 900 })
  }

  useGameEvents((e) => {
    if (e.type === 'hit') onHit(e)
    else if (e.type === 'defeat') onDefeat(e)
    else if (e.type === 'ability') {
      fxRef.current?.play(e.id, e)
      const c = bossCenter()
      if (e.id === 'fire') {
        particlesRef.current?.burst({ x: c.x, y: c.y + 40, count: 40, colors: ['#fb923c', '#fde047', '#ef4444'], speed: 360, angle: -Math.PI / 2, spread: Math.PI * 1.2, life: 0.9, size: 5, gravity: -120 })
      }
    }
  })

  function handlePointerDown(e) {
    const rect = arenaRef.current.getBoundingClientRect()
    actions.attack({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  const phase = state.phase
  const style = {
    '--bg-top': theme.bgTop,
    '--bg-bottom': theme.bgBottom,
    '--glow': theme.glow,
  }

  return (
    <section
      ref={arenaRef}
      className={`arena phase-${phase} ${boss.isFinal ? 'is-final' : ''}`}
      style={style}
      onPointerDown={handlePointerDown}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`Attack ${boss.displayName}. Click or tap anywhere in this area.`}
    >
      <div className="arena-bg" />
      <div className="arena-floor" />

      <header className="boss-plate">
        <h2 className="boss-name">{boss.displayName}</h2>
        <p className="boss-level">
          LV {boss.level}
          {boss.isFinal && <em>FINAL</em>}
          {boss.endless && <em>ENDLESS</em>}
        </p>
      </header>

      <div className="boss-hp">
        <HpBar key={displayStage} hp={victory ? 0 : state.bossHp} max={boss.maxHp} />
      </div>

      <div className="boss-stage" ref={stageRef}>
        <div
          key={displayStage}
          className={`boss-slot ${phase === 'intro' ? 'enter' : ''} ${victory ? 'dying' : ''}`}
          style={{ width: spriteSize, height: spriteSize }}
        >
          <div className="boss-hit" ref={hitRef}>
            <BossArt id={boss.id} hue={boss.hue} className="boss-bob" />
          </div>
        </div>
      </div>

      <ComboMeter combo={state.combo} timer={state.comboTimer} />

      <FloatingNumbers ref={numbersRef} />
      <ParticleCanvas ref={particlesRef} />
      <AbilityFX ref={fxRef} />
      <BossIntro initialStage={state.stage} />
      {victory && <VictoryScreen victory={victory} onNext={actions.nextBoss} />}

      <footer className="arena-stats">
        <span title="Damage per click">
          <PixelIcon name="sword" scale={2} />
          {fmt(Math.round(derived.clickDmg))}
        </span>
        {derived.autoDps > 0 && (
          <span title="Automatic damage per second">
            <PixelIcon name="ghost" scale={2} />
            {fmt(Math.round(derived.autoDps))}/s
          </span>
        )}
      </footer>

      {state.stats.totalClicks < 12 && phase === 'fight' && <div className="tap-hint">TAP THE BOSS!</div>}
    </section>
  )
}
