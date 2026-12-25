import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { EASTER_EGGS } from './data/easterEggs'

function SnowCanvas({ muted }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let frame
    let flakes = []
    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio
      canvas.height = window.innerHeight * devicePixelRatio
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
      flakes = Array.from({ length: muted ? 55 : 110 }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 0.8 + Math.random() * 2.8,
        s: 0.35 + Math.random() * 0.9,
        p: Math.random() * Math.PI * 2,
      }))
    }
    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (const f of flakes) {
        f.p += 0.012
        f.y += f.s
        f.x += Math.sin(f.p) * 0.28
        if (f.y > window.innerHeight + 5) { f.y = -5; f.x = Math.random() * window.innerWidth }
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(241,245,249,.78)'
        ctx.fill()
      }
      frame = requestAnimationFrame(draw)
    }
    resize()
    window.addEventListener('resize', resize)
    draw()
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize) }
  }, [muted])
  return <canvas ref={ref} className="snow" aria-hidden="true" />
}

function Pine({ left, secret, onSecret }) {
  const [shakes, setShakes] = useState(0)
  const [burst, setBurst] = useState(false)
  const tap = () => {
    setShakes(v => v + 1)
    setBurst(true)
    setTimeout(() => setBurst(false), 500)
    if (secret && shakes >= 2) onSecret()
  }
  return (
    <button className="pine-wrap" style={{ left }} onClick={tap} aria-label="Shake pine tree">
      {burst && <span className="snow-burst" />}
      <motion.svg className="pine" viewBox="0 0 130 260"
        animate={{ rotate: [0, 0, -4, 5, -3, 0] }} transition={{ duration: .55 }}
        key={shakes}>
        <path d="M58 250h14l-2-72H60z" fill="#5c4033" />
        <path d="M65 4 18 91h28L8 164h114L84 91h28z" fill="#2d4f43" />
        <path d="M65 18 33 89h17L18 151h94l-32-62h17z" fill="#365e50" opacity=".65" />
        <path d="M18 91h94M8 164h114" stroke="#e2e8f0" strokeWidth="7" strokeLinecap="round" />
      </motion.svg>
    </button>
  )
}

function House({ left, windowSecret, chimneySecret, onWindow, onChimney }) {
  const [on, setOn] = useState(true)
  return (
    <div className="house" style={{ left }}>
      <svg viewBox="0 0 240 210" aria-hidden="true">
        <path d="M22 92 120 22l98 70v108H22z" fill="#6b4a3b" />
        <path d="m10 96 110-82 110 82-18 20-92-68-92 68z" fill="#d8dee8" />
        <path d="M168 35h24v55h-24z" fill="#5c4033" />
        <rect x="54" y="112" width="48" height="52" rx="3" fill={on ? '#fbbf24' : '#334155'} />
        <rect x="138" y="112" width="48" height="52" rx="3" fill={on ? '#fbbf24' : '#334155'} />
        <path d="M78 112v52M54 138h48M162 112v52M138 138h48" stroke="#5c4033" strokeWidth="5" />
      </svg>
      <button className="window-button" style={{ left: '20%', top: '57%' }} onClick={() => setOn(v => !v)} aria-label="Toggle left window" />
      {windowSecret && <button className="secret-window" style={{ left: '58%', top: '57%' }} onClick={onWindow} aria-label="Small window" />}
      {chimneySecret && <button className="chimney-button" style={{ left: '72%', top: '13%' }} onClick={onChimney} aria-label="Chimney" />}
    </div>
  )
}

function Gift({ left, secret, onSecret }) {
  const [open, setOpen] = useState(false)
  const openGift = () => { setOpen(true); if (secret) onSecret() }
  return (
    <button className={`gift ${open ? 'open' : ''}`} style={{ left }} onClick={openGift} aria-label="Open gift">
      <motion.span className="gift-lid" animate={open ? { y: -42, rotate: -18 } : {}} />
      <span className="gift-box" />
      {open && <motion.span className="gift-surprise" initial={{ y: 15, scale: 0 }} animate={{ y: -18, scale: 1 }}>✦</motion.span>}
    </button>
  )
}

function Snowman() {
  const [balls, setBalls] = useState([])
  const [snowLevel, setSnowLevel] = useState(38)
  const [mount, setMount] = useState(0)
  const zoneRef = useRef(null)
  const activeRef = useRef(null)
  const phaseRef = useRef('falling')

  useEffect(() => {
    const timer = setInterval(() => {
      setSnowLevel(level => {
        if (phaseRef.current === 'falling') {
          if (level >= 58) { phaseRef.current = 'melting'; return level - 1.1 }
          return level + 1.15
        }
        if (level <= 10) { phaseRef.current = 'falling'; return level + 1.15 }
        return level - 1.1
      })
    }, 700)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    let frame
    let last = performance.now()
    const physics = now => {
      const dt = Math.min(2, (now - last) / 16.67)
      last = now
      setBalls(current => current.map(ball => {
        if (ball.dragging) return ball
        let target = 296 - ball.r
        for (const other of current) {
          if (other.id === ball.id || other.dragging) continue
          if (other.y > ball.y && Math.abs(other.x - ball.x) < (other.r + ball.r) * .72) {
            target = Math.min(target, other.y - other.r - ball.r)
          }
        }
        if (ball.y >= target - 2) return { ...ball, y: target, vy: 0 }
        return { ...ball, y: ball.y + (ball.vy || 0) * dt + 1.1 * dt * dt, vy: (ball.vy || 0) + .18 * dt }
      }))
      frame = requestAnimationFrame(physics)
    }
    frame = requestAnimationFrame(physics)
    return () => cancelAnimationFrame(frame)
  }, [])

  const point = event => {
    const rect = zoneRef.current.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const startGather = event => {
    const p = point(event)
    if (snowLevel < 8 || p.y < 230) return
    const id = Date.now()
    activeRef.current = id
    setBalls(current => [...current, { id, x: p.x, y: p.y, r: 13, vy: 0, dragging: true }])
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const gatherMove = event => {
    if (activeRef.current === null) return
    const p = point(event)
    setBalls(current => current.map(ball => {
      if (ball.id !== activeRef.current) return ball
      if (p.y > 245 && snowLevel > 7) {
        setSnowLevel(level => Math.max(7, level - .18))
        return { ...ball, x: p.x, y: p.y, r: Math.min(58, ball.r + .45) }
      }
      return { ...ball, x: p.x, y: p.y }
    }))
  }

  const finishGather = () => {
    if (activeRef.current === null) return
    setBalls(current => {
      const active = current.find(ball => ball.id === activeRef.current)
      if (!active) return current
      const resting = current.filter(ball => !ball.dragging)
      if (resting.length >= 3) {
        setMount(value => value + 1)
        setTimeout(() => setMount(value => Math.max(0, value - 1)), 2400)
        return current.filter(ball => ball.id !== active.id)
      }
      return current.map(ball => ball.id === active.id ? { ...ball, dragging: false, vy: 0 } : ball)
    })
    activeRef.current = null
  }

  const restingCount = balls.filter(ball => !ball.dragging).length
  return (
    <div className="snowman-zone" ref={zoneRef}
      onPointerDown={startGather} onPointerMove={gatherMove} onPointerUp={finishGather} onPointerCancel={finishGather}>
      <div className="falling-snow" aria-hidden="true">
        {Array.from({ length: 22 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--delay': `${-(i % 9) * .7}s`, '--speed': `${3.8 + (i % 5) * .55}s` }} />)}
      </div>
      <div className="snow-ground" style={{ height: `${Math.max(8, snowLevel)}px` }} />
      {mount > 0 && <div className="snow-mount" />}
      {balls.map(ball => (
        <div key={ball.id} className="physics-ball"
          style={{ left: ball.x, top: ball.y, width: ball.r * 2, height: ball.r * 2 }} />
      ))}
      {!restingCount && <p className="snow-instruction">drag snow from the ground</p>}
      {restingCount >= 2 && <><div className="physics-nose" /><div className="physics-arms" /></>}
      {restingCount >= 3 && <div className="physics-scarf" />}
    </div>
  )
}

export default function App() {
  const [found, setFound] = useState(() => JSON.parse(localStorage.getItem('winter-eggs') || '[]'))
  const [muted, setMuted] = useState(false)
  const [hintVisible, setHintVisible] = useState(true)
  const viewport = useRef(null)
  const discover = id => setFound(prev => {
    if (prev.includes(id)) return prev
    const next = [...prev, id]
    localStorage.setItem('winter-eggs', JSON.stringify(next))
    return next
  })
  const progress = useMemo(() => EASTER_EGGS.filter(e => found.includes(e.id)).length, [found])
  useEffect(() => {
    const el = viewport.current
    const wheel = e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); el.scrollLeft += e.deltaY }
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])
  const scroll = e => { setHintVisible(false); e.currentTarget.scrollLeft }
  return (
    <main ref={viewport} className="viewport" onScroll={scroll}>
      <SnowCanvas muted={muted} />
      <div className="hud">
        <span>Eggs found: {progress}/5</span>
        <button onClick={() => setMuted(v => !v)} aria-label={muted ? 'Enable sound' : 'Mute ambience'}>{muted ? '◦' : '♪'}</button>
      </div>
      {hintVisible && <div className="scroll-hint">scroll to wander →</div>}
      <div className="world">
        <div className="sky">
          <button className="moon" onClick={() => discover('moon')} aria-label="Moon" />
          <span className="star s1">✦</span><span className="star s2">✦</span>
          <svg className="mountains" viewBox="0 0 1600 300" preserveAspectRatio="none">
            <path d="M0 260 220 90l155 170 230-205 190 205 210-180 170 180 205-225 220 225v40H0z" fill="#334155" />
            <path d="m220 90 52 58 103 112 230-205 58 63 132 142 210-180 58 62 112 118 205-225 70 73 150 152v35H0v-40z" fill="#e2e8f0" opacity=".38" />
          </svg>
        </div>
        <div className="midground">
          <Pine left="18%" secret onSecret={() => discover('tree')} />
          <Pine left="31%" />
          <House left="43%" windowSecret onWindow={() => discover('window')} />
          <Pine left="67%" />
          <Pine left="78%" />
          <House left="88%" chimneySecret onChimney={() => discover('chimney')} />
        </div>
        <div className="foreground">
          <div className="snowbank b1" /><div className="snowbank b2" />
          <Snowman />
          <Gift left="58%" secret onSecret={() => discover('gifts')} />
          <Gift left="61%" />
        </div>
      </div>
    </main>
  )
}
