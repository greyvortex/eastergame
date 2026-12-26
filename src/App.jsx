import { useEffect, useRef, useState } from 'react'
import { assets } from './config/assets'
import { SnowSystem } from './canvas/snowSystem'
import { drawScene } from './canvas/drawScene'
import { EggTracker, useEggTracker } from './components/EggTracker'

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

function SnowmanCards({ onNext }) {
  const { collectEgg } = useEggTracker()
  const [status, setStatus] = useState('idle')
  const [target, setTarget] = useState(null)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(5)
  const [eggWon, setEggWon] = useState(false)
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('snowman-high-score') || 0))
  const scoreRef = useRef(0)
  useEffect(() => { scoreRef.current = score }, [score])

  const chooseTarget = previous => {
    let next
    do next = Math.floor(Math.random() * 9)
    while (next === previous)
    return next
  }

  const startGame = () => {
    setScore(0)
    setTimeLeft(5)
    setEggWon(false)
    setStatus('playing')
    setTarget(chooseTarget(null))
  }

  useEffect(() => {
    if (status !== 'playing') return
    const started = Date.now()
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, 5 - (Date.now() - started) / 1000)
      setTimeLeft(remaining)
      if (remaining <= 0) setStatus(current => {
        if (current === 'playing') {
          setHighScore(best => {
            const next = Math.max(best, scoreRef.current)
            localStorage.setItem('snowman-high-score', String(next))
            return next
          })
        }
        return 'finished'
      })
    }, 50)
    return () => window.clearInterval(timer)
  }, [status])

  const hitTarget = index => {
    if (status !== 'playing' || index !== target) return
    setTarget(current => chooseTarget(current))
    setScore(current => {
      const next = current + 1
      if (next >= 10) {
        setStatus('finished')
        setEggWon(true)
        collectEgg('winter-page-2')
      }
      return next
    })
  }

  return (
    <section className="snowman-game">
      <div className="game-status">
        <span>{status === 'playing' ? `${timeLeft.toFixed(1)}s` : status === 'finished' ? 'Finished' : 'Ready'}</span>
        <span>{score}/10</span>
        <span>Best: {highScore}</span>
      </div>
      {status === 'idle' && <button className="game-start" onClick={startGame}>Start</button>}
      {status === 'finished' && (
        <div className="game-result">
          {eggWon ? <>
            <h2>Egg earned</h2>
            <img className="reward-eggs" src={assets.eggs[3]} alt="Earned easter egg" />
            <p>You hit 10 cards in time.</p>
            <button onClick={onNext}>Next game</button>
          </> : <><h2>Try again</h2><p>Reach 10 cards in 5 seconds.</p></>}
          <button onClick={startGame}>Play again</button>
        </div>
      )}
      <div className="snowman-card-grid">
        {Array.from({ length: 9 }, (_, index) => (
          <button
            key={index}
            className={`snowman-card ${status === 'playing' && target === index ? 'target' : ''}`}
            onClick={() => hitTarget(index)}
            aria-label={`Card ${index + 1}`}
          >
            <span className="card-face">
              {status === 'playing' && target === index && <img src={assets.snowman} alt="" />}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

function ReactionGame({ onNext }) {
  const { collectEgg } = useEggTracker()
  const [mode, setMode] = useState('idle')
  const [elapsed, setElapsed] = useState(null)
  const [liveMs, setLiveMs] = useState(0)
  const startedRef = useRef(null)
  const waitTimerRef = useRef(null)
  const frameRef = useRef(null)

  useEffect(() => () => {
    window.clearTimeout(waitTimerRef.current)
    cancelAnimationFrame(frameRef.current)
  }, [])

  const tick = () => {
    if (startedRef.current !== null) {
      setLiveMs(performance.now() - startedRef.current)
      frameRef.current = requestAnimationFrame(tick)
    }
  }

  const press = () => {
    if (mode === 'waiting') return
    if (mode === 'running') {
      const ms = performance.now() - startedRef.current
      cancelAnimationFrame(frameRef.current)
      setElapsed(ms)
      setLiveMs(ms)
      setMode('stopped')
      if (ms <= 300) collectEgg('reaction-page-3')
      return
    }
    window.clearTimeout(waitTimerRef.current)
    setElapsed(null)
    setLiveMs(0)
    setMode('waiting')
    const wait = 3000 + Math.random() * 2000
    waitTimerRef.current = window.setTimeout(() => {
      startedRef.current = performance.now()
      setMode('running')
      tick()
    }, wait)
  }

  const won = elapsed !== null && elapsed <= 300
  return (
    <section className="reaction-page">
      <h1>Reaction timer</h1>
      <p className="reaction-rule">Press within 300 ms to earn the egg.</p>
      <button
        className={`reaction-circle ${mode}`}
        onClick={press}
        aria-label={mode === 'running' ? 'Stop reaction timer' : 'Start reaction timer'}
      />
      <strong className="reaction-live">{mode === 'running' ? `${liveMs.toFixed(0)} ms` : elapsed !== null ? `${elapsed.toFixed(0)} ms` : '0 ms'}</strong>
      <div className="reaction-controls">
        <span className="reaction-instruction">{mode === 'waiting' ? 'Press when it turns green' : ''}</span>
        <button className="reaction-button" onClick={press} disabled={mode === 'waiting'}>
          {mode === 'idle' || mode === 'stopped' ? 'Start' : mode === 'waiting' ? 'Idle' : 'Stop'}
        </button>
      </div>
      <div className="reaction-result">
        {won && <>
          <h2>Egg earned</h2>
          <img className="reward-eggs" src={assets.eggs[4]} alt="Earned easter egg" />
          <button onClick={onNext}>Next game</button>
        </>}
      </div>
    </section>
  )
}

function Scene() {
  const canvasRef = useRef(null)
  const snowRef = useRef(new SnowSystem())
  const imagesRef = useRef(loadImages())
  const stateRef = useRef({ lightsOn: false, treeVariant: 'heavy', pineVariant: 'snowed', shaking: false, time: 0, treeTransition: null, snowDensity: 0.25 })
  const lastTapRef = useRef(0)
  const accumulationTimersRef = useRef([])
  const [lightsOn, setLightsOn] = useState(false)
  const [treeVariant, setTreeVariant] = useState('heavy')
  const [snowDensity, setSnowDensity] = useState(0.25)
  const [showRules, setShowRules] = useState(true)
  const [openedGifts, setOpenedGifts] = useState([])
  const [spawnedEgg, setSpawnedEgg] = useState(false)
  const [eggCollected, setEggCollected] = useState(false)
  const [nextPage, setNextPage] = useState(null)
  const [mobileHint, setMobileHint] = useState(null)
  const sceneViewportRef = useRef(null)
  const { collectEgg, foundEggs } = useEggTracker()

  useEffect(() => {
    const navigate = event => {
      if (event.detail === 'scene') {
        setNextPage(null)
        setEggCollected(false)
        setSpawnedEgg(false)
      } else {
        setNextPage(event.detail)
      }
    }
    window.addEventListener('egg-navigate', navigate)
    return () => window.removeEventListener('egg-navigate', navigate)
  }, [])

  useEffect(() => {
    if (!window.matchMedia('(max-width: 700px)').matches) return
    const viewport = sceneViewportRef.current
    if (!viewport) return
    const updateHint = () => {
      if (mobileHint === 'swipe' && viewport.scrollLeft > 12) setMobileHint('tree')
      if (mobileHint === 'swipeback' && viewport.scrollLeft < 80) setMobileHint('cabin')
    }
    viewport.addEventListener('scroll', updateHint)
    return () => viewport.removeEventListener('scroll', updateHint)
  }, [mobileHint])

  useEffect(() => {
    if (!window.matchMedia('(max-width: 700px)').matches) return
    const viewport = sceneViewportRef.current
    if (!viewport || !['cabin', 'tree'].includes(mobileHint)) return
    const updateHint = () => {
      const width = viewport.clientWidth
      const cabinX = 760 * 0.28 - viewport.scrollLeft
      const treeX = 760 * 0.64 - viewport.scrollLeft
      if (treeX > 20 && treeX < width - 20) setMobileHint('tree')
      else if (cabinX > 20 && cabinX < width - 20 && viewport.scrollLeft < 80) setMobileHint('cabin')
    }
    viewport.addEventListener('scroll', updateHint)
    updateHint()
    return () => viewport.removeEventListener('scroll', updateHint)
  }, [mobileHint])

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
      if (!canvasRef.current) {
        frame = requestAnimationFrame(loop)
        return
      }
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) {
        frame = requestAnimationFrame(loop)
        return
      }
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
      if (window.matchMedia('(max-width: 700px)').matches && mobileHint === 'cabin') setMobileHint(null)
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

  const openGift = gift => {
    if (openedGifts.includes(gift.id)) return
    setOpenedGifts(current => [...current, gift.id])
    if (gift.id === 'egg-left-pine' && gift.hasEgg) {
      setSpawnedEgg(false)
      setTimeout(() => setSpawnedEgg(true), 300)
    }
  }

  const collectFoundEgg = () => {
    collectEgg('winter-page-1')
    setEggCollected(true)
  }

  return (
    <>
    {nextPage === 'cards' && (
      <main className="next-page">
        <h1>Find the matching snowmen</h1>
        <SnowmanCards onNext={() => setNextPage('reaction')} />
      </main>
    )}
    {nextPage === 'reaction' && (
      <main className="next-page">
        <ReactionGame onNext={() => setNextPage('next')} />
      </main>
    )}
    {nextPage === 'next' && (
      <main className="next-page">
        <h1>Happy New Year!</h1>
        <p>Wishing you a bright and cozy new year.</p>
      </main>
    )}
    <div className="scene-viewport" ref={sceneViewportRef} style={{ display: nextPage ? 'none' : 'block' }}>
    {showRules && (
      <div className="rules-backdrop" role="dialog" aria-modal="true">
        <section className="rules-card">
          <p className="rules-kicker">Welcome to the winter trail</p>
          <h1>Find the hidden surprise</h1>
          <p>Explore the cozy clearing, open gifts, and follow any unusual sparkles. There is one easter egg in this scene.</p>
          <button onClick={() => {
            setShowRules(false)
            window.dispatchEvent(new CustomEvent('start-music'))
            if (window.matchMedia('(max-width: 700px)').matches) setMobileHint('swipe')
          }}>Begin exploring</button>
        </section>
      </div>
    )}
    <main className="scene">
      {mobileHint === 'swipe' && <div className="mobile-onboarding mobile-swipe">Swipe sideways to explore</div>}
      {mobileHint === 'cabin' && <div className="mobile-onboarding mobile-cabin">Tap the cabin</div>}
      {mobileHint === 'tree' && <div className="mobile-onboarding mobile-tree">Double-tap the Christmas tree</div>}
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
          if (Math.abs(x - rect.width * 0.64) < treeWidth * 0.42 && y > ground - treeHeight * 0.94 && y < ground) {
            if (window.matchMedia('(max-width: 700px)').matches && mobileHint === 'tree') setMobileHint('swipeback')
            triggerTree(performance.now())
          }
        }}
        aria-label="Interactive winter cottage scene"
      />
      <div className="foreground-pines" aria-hidden="true">
        <div className="foreground-pine left" />
        <div className="foreground-pine right" />
      </div>
      {[
        { id: 'egg-left-pine', color: 'purple', x: 10, y: 78, z: 8, scale: .9, hasEgg: true, behind: true },
        { id: 'blue-house-front', color: 'blue', x: 31, y: 78, z: 18, scale: 1.08, hasEgg: false },
        { id: 'green-house-front', color: 'green', x: 37, y: 78, z: 19, scale: .92, hasEgg: false },
        { id: 'purple-xmas-left', color: 'purple', x: 59, y: 78, z: 18, scale: .95, hasEgg: false },
        { id: 'blue-xmas-right', color: 'blue', x: 64, y: 78, z: 17, scale: 1.05, hasEgg: false },
        { id: 'green-edge', color: 'green', x: 88, y: 78, z: 16, scale: .86, hasEgg: false },
        { id: 'purple-pine', color: 'purple', x: 76, y: 78, z: 15, scale: .82, hasEgg: false },
      ].map(gift => (
        <button
          key={gift.id}
          className={`gift-sprite ${gift.behind ? 'behind-pine' : ''} ${openedGifts.includes(gift.id) ? 'opened' : ''}`}
          style={{ left: `${gift.x}%`, bottom: `${100 - gift.y}%`, zIndex: gift.z, '--gift-scale': gift.scale }}
          onClick={() => openGift(gift)}
          aria-label={openedGifts.includes(gift.id) ? 'Opened gift' : 'Closed gift'}
        >
          <img src={openedGifts.includes(gift.id) ? assets.gifts[gift.color].open : assets.gifts[gift.color].closed} alt="" />
          <span className="gift-snow" aria-hidden="true" />
        </button>
      ))}
      {spawnedEgg && !eggCollected && (
        <button className="spawned-egg" onClick={collectFoundEgg} aria-label="Collect easter egg">
          <img src={assets.eggs[2]} alt="" />
        </button>
      )}
      {eggCollected && (
        <section className="egg-achievement" role="dialog">
          <span>✦</span>
          <h2>Easter egg found!</h2>
          <p>1 egg collected</p>
          <button onClick={() => setNextPage('cards')}>Continue</button>
        </section>
      )}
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
    </>
  )
}

export default function App() {
  const musicRef = useRef(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const audio = musicRef.current
    if (!audio) return
    audio.volume = 0.32
    audio.loop = true
    const startMusic = () => audio.play().catch(() => {})
    const startMusicEvent = () => startMusic()
    const ensureLoop = () => {
      if (audio.ended || audio.paused) audio.play().catch(() => {})
    }
    audio.addEventListener('ended', ensureLoop)
    window.addEventListener('start-music', startMusicEvent)
    startMusic()
    window.addEventListener('pointerdown', startMusic, { once: true })
    window.addEventListener('keydown', startMusic, { once: true })
    return () => {
      audio.removeEventListener('ended', ensureLoop)
      window.removeEventListener('start-music', startMusicEvent)
      window.removeEventListener('pointerdown', startMusic)
      window.removeEventListener('keydown', startMusic)
    }
  }, [])

  useEffect(() => {
    if (musicRef.current) musicRef.current.muted = muted
  }, [muted])

  return (
    <EggTracker>
      <audio ref={musicRef} src={assets.music} loop autoPlay />
      <button className="music-toggle" onClick={() => setMuted(value => !value)} aria-label={muted ? 'Turn music on' : 'Mute music'}>
        {muted ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm11.5 1.5 4 4m0-4-4 4" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5-.5a5 5 0 0 1 0 7M19 6a8 8 0 0 1 0 12" /></svg>
        )}
      </button>
      <Scene />
    </EggTracker>
  )
}
