import { useEffect, useRef, useState } from 'react'
import { assets } from './config/assets'
import { SnowSystem } from './canvas/snowSystem'
import { drawScene } from './canvas/drawScene'

function loadImages() {
  const entries = {
    cottage: {},
    pine: {},
    christmas: {},
  }
  for (const [name, src] of Object.entries(assets.cottage)) entries.cottage[name] = load(src)
  for (const [name, src] of Object.entries(assets.pine)) entries.pine[name] = load(src)
  for (const [name, src] of Object.entries(assets.christmas)) entries.christmas[name] = load(src)
  return entries
}

function load(src) {
  const image = new Image()
  image.src = src
  return image
}

export default function App() {
  const canvasRef = useRef(null)
  const snowRef = useRef(new SnowSystem())
  const imagesRef = useRef(loadImages())
  const stateRef = useRef({ lightsOn: false, treeVariant: 'heavy', pineVariant: 'snowed', shaking: false, time: 0, treeTransition: null, snowDensity: 0.25 })
  const lastTapRef = useRef(0)
  const accumulationTimersRef = useRef([])
  const [lightsOn, setLightsOn] = useState(false)
  const [treeVariant, setTreeVariant] = useState('heavy')
  const [snowDensity, setSnowDensity] = useState(0.25)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let frame

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      snowRef.current.resize(rect.width, rect.height)
    }

    const loop = now => {
      const rect = canvas.getBoundingClientRect()
      stateRef.current.time = now
      drawScene(ctx, rect.width, rect.height, {
        ...stateRef.current,
        pineVariant: stateRef.current.pineVariant,
      }, {
        cottage: imagesRef.current.cottage,
        pine: imagesRef.current.pine,
        christmas: imagesRef.current.christmas,
      })
      snowRef.current.update(now)
      snowRef.current.draw(ctx)
      frame = requestAnimationFrame(loop)
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(frame)
    }
  }, [])

  const triggerTree = now => {
    if (stateRef.current.shaking || stateRef.current.treeVariant === 'least') return
    const rect = canvasRef.current.getBoundingClientRect()
    const ground = rect.height * 0.78
    const treeHeight = Math.min(rect.height * 0.53, 390)
    accumulationTimersRef.current.forEach(timer => window.clearTimeout(timer))
    accumulationTimersRef.current = []
    snowRef.current.burst(rect.width * 0.64, ground - treeHeight * 0.36, now)
    stateRef.current.treeTransition = { from: stateRef.current.treeVariant, to: 'least', start: now, duration: 1200 }
    stateRef.current.treeVariant = 'least'
    stateRef.current.shaking = true
    setTreeVariant('least')
    accumulationTimersRef.current.push(window.setTimeout(() => { stateRef.current.shaking = false }, 900))
    accumulationTimersRef.current.push(window.setTimeout(() => { stateRef.current.treeTransition = null }, 1200))
    accumulationTimersRef.current.push(window.setTimeout(() => {
      stateRef.current.treeTransition = { from: 'least', to: 'medium', start: performance.now(), duration: 1800 }
      stateRef.current.treeVariant = 'medium'
      setTreeVariant('medium')
      accumulationTimersRef.current.push(window.setTimeout(() => { stateRef.current.treeTransition = null }, 1800))
    }, 7000))
    accumulationTimersRef.current.push(window.setTimeout(() => {
      stateRef.current.treeTransition = { from: 'medium', to: 'heavy', start: performance.now(), duration: 2200 }
      stateRef.current.treeVariant = 'heavy'
      setTreeVariant('heavy')
      accumulationTimersRef.current.push(window.setTimeout(() => { stateRef.current.treeTransition = null }, 2200))
    }, 14000))
  }

  const handlePointer = event => {
    const rect = canvasRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const ground = rect.height * 0.78
    const cottageHeight = Math.min(rect.height * 0.48, 340)
    const cottageX = rect.width * 0.28
    if (Math.abs(x - cottageX) < cottageHeight * 0.34 && y > ground - cottageHeight * 0.92 && y < ground) {
      const next = !stateRef.current.lightsOn
      stateRef.current.lightsOn = next
      setLightsOn(next)
      return
    }

    const treeX = rect.width * 0.64
    const treeHeight = Math.min(rect.height * 0.53, 390)
    const treeWidth = treeHeight * (432 / 768)
    if (Math.abs(x - treeX) < treeWidth * 0.42 && y > ground - treeHeight * 0.94 && y < ground) {
      const now = performance.now()
      if (now - lastTapRef.current < 420) triggerTree(now)
      lastTapRef.current = now
    }
  }

  return (
    <div className="scene-viewport">
    <main className="scene">
      <canvas
        ref={canvasRef}
        className="scene-canvas"
        onPointerUp={handlePointer}
        onDoubleClick={event => {
          const rect = canvasRef.current.getBoundingClientRect()
          const x = event.clientX - rect.left
          const ground = rect.height * 0.78
          const treeHeight = Math.min(rect.height * 0.53, 390)
          const y = event.clientY - rect.top
          const treeWidth = treeHeight * (432 / 768)
          if (Math.abs(x - rect.width * 0.64) < treeWidth * 0.42 && y > ground - treeHeight * 0.94 && y < ground) triggerTree(performance.now())
        }}
        aria-label="Interactive winter cottage scene"
      />
      <label className="snow-control">
        <span>
          Snow: {snowDensity < 0.8 ? 'light' : snowDensity < 1.8 ? 'medium' : 'heavy'}
        </span>
        <small>light</small>
        <input
          type="range"
          min="0.25"
          max="3"
          step="0.05"
          value={snowDensity}
          onChange={event => {
            const value = Number(event.target.value)
            setSnowDensity(value)
            stateRef.current.snowDensity = value
            snowRef.current.setDensity(value)
          }}
          aria-label="Snow density"
        />
        <small>heavy</small>
      </label>
      <div className="scene-status" aria-live="polite">
        <span>{lightsOn ? 'Cottage lights on' : 'Cottage lights off'}</span>
        <i />
        <span>{treeVariant === 'least' ? 'Fresh snow' : treeVariant === 'medium' ? 'Snow settling' : 'Snowy tree'}</span>
      </div>
    </main>
    </div>
  )
}
