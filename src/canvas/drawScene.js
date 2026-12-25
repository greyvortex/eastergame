import { assets } from '../config/assets'

let fogCache = null

function getFogLayer(width, height, density) {
  const key = `${Math.round(width)}x${Math.round(height)}:${density.toFixed(2)}`
  if (fogCache?.key === key) return fogCache.canvas

  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)
  const fogCtx = canvas.getContext('2d')
  const strength = Math.min(0.34, (density - 1.85) * 0.3)
  const radius = Math.min(width * 0.34, height * 0.48)
  for (const [x, y] of [[0, 0], [width, 0], [0, height], [width, height]]) {
    const fog = fogCtx.createRadialGradient(x, y, 0, x, y, radius)
    fog.addColorStop(0, `rgba(226,232,240,${strength})`)
    fog.addColorStop(0.48, `rgba(226,232,240,${strength * 0.58})`)
    fog.addColorStop(1, 'rgba(226,232,240,0)')
    fogCtx.fillStyle = fog
    fogCtx.fillRect(0, 0, width, height)
  }

  fogCache = { key, canvas }
  return canvas
}

export function drawScene(ctx, width, height, state, images) {
  const ground = height * 0.78
  const sky = ctx.createLinearGradient(0, 0, 0, ground)
  sky.addColorStop(0, '#26364d')
  sky.addColorStop(1, '#78889d')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = 'rgba(248,250,252,.55)'
  ctx.beginPath()
  ctx.arc(width * 0.82, height * 0.16, Math.min(42, width * 0.035), 0, Math.PI * 2)
  ctx.fill()

  const mountainBase = ground - height * 0.06
  ctx.fillStyle = '#53667a'
  ctx.beginPath()
  ctx.moveTo(0, ground)
  ctx.lineTo(0, mountainBase)
  for (let x = 0; x <= width; x += width / 7) {
    ctx.lineTo(x + width / 14, mountainBase - height * (0.12 + (x % 3) * 0.012))
  }
  ctx.lineTo(width, ground)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#e8edf3'
  ctx.fillRect(0, ground, width, height - ground)
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(0, ground - 1, width, 2)
  ctx.fillStyle = '#d5dce5'
  ctx.fillRect(0, ground + 14, width, 1)

  const pine = images.pine[state.pineVariant] || images.pine.medium
  if (pine?.complete) {
    const pineHeight = Math.min(height * 0.38, 280)
    const pineWidth = pineHeight * pine.naturalWidth / pine.naturalHeight
    const positions = [0.09, 0.19, 0.72, 0.91]
    positions.forEach((p, i) => {
      ctx.save()
      ctx.translate(width * p, ground)
      ctx.rotate(Math.sin(state.time * 0.001 + i) * 0.008)
      const visibleBottomRatio = 696 / pine.naturalHeight
      ctx.drawImage(pine, -pineWidth / 2, -pineHeight * visibleBottomRatio, pineWidth, pineHeight)
      ctx.restore()
    })
  }

  const cottage = images.cottage[state.lightsOn ? 'on' : 'off']
  if (cottage?.complete) {
    const cottageHeight = Math.min(height * 0.48, 340)
    const cottageWidth = cottageHeight
    ctx.drawImage(cottage, width * 0.28 - cottageWidth / 2, ground - cottageHeight * (604 / cottage.naturalHeight), cottageWidth, cottageHeight)
  }

  const christmas = images.christmas[state.treeVariant]
  if (christmas?.complete) {
    const treeHeight = Math.min(height * 0.53, 390)
    const treeWidth = treeHeight * christmas.naturalWidth / christmas.naturalHeight
    const transition = state.treeTransition
    let transitionAlpha = 0
    if (transition) transitionAlpha = Math.max(0, Math.min(1, (state.time - transition.start) / transition.duration))
    ctx.save()
    ctx.translate(width * 0.64, ground)
    ctx.rotate(Math.sin(state.time * 0.0024) * (state.shaking ? 0.009 : 0.003))
    const visibleBottomRatio = 675 / christmas.naturalHeight
    if (transition && transitionAlpha < 1) {
      const from = images.christmas[transition.from]
      if (from?.complete) {
        ctx.globalAlpha = 1 - transitionAlpha
        ctx.drawImage(from, -treeWidth / 2, -treeHeight * visibleBottomRatio, treeWidth, treeHeight)
      }
      ctx.globalAlpha = transitionAlpha
    }
    ctx.drawImage(christmas, -treeWidth / 2, -treeHeight * visibleBottomRatio, treeWidth, treeHeight)
    ctx.globalAlpha = 1
    ctx.restore()
  }

  ctx.fillStyle = 'rgba(248,250,252,.9)'
  ctx.beginPath()
  ctx.ellipse(width * 0.64, ground - 2, Math.min(95, width * 0.08), 7, 0, 0, Math.PI * 2)
  ctx.fill()

  if (state.snowDensity >= 2) {
    ctx.drawImage(getFogLayer(width, height, state.snowDensity), 0, 0, width, height)
  }

  return { ground }
}
