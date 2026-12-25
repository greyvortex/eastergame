export class SnowSystem {
  constructor() {
    this.flakes = []
    this.density = 0.25
    this.burstUntil = 0
    this.burstX = 0
    this.burstY = 0
    this.shedFlakes = []
  }

  resize(width, height) {
    this.width = width
    this.height = height
    this.syncDensity()
  }

  setDensity(value) {
    this.density = Math.max(0.25, Math.min(3, value))
    this.syncDensity()
  }

  syncDensity() {
    if (!this.width || !this.height) return
    const count = Math.round(Math.max(55, this.width * this.height / 14000) * this.density)
    if (this.flakes.length < count) {
      this.flakes.push(...Array.from({ length: count - this.flakes.length }, () => this.makeFlake(true)))
    } else if (this.flakes.length > count) {
      this.flakes.splice(count)
    }
  }

  makeFlake(anywhere = false) {
    return {
      x: Math.random() * this.width,
      y: anywhere ? Math.random() * this.height : -10,
      r: 0.8 + Math.random() * 2.4,
      speed: 0.35 + Math.random() * 0.75,
      sway: Math.random() * Math.PI * 2,
    }
  }

  burst(x, y, now) {
    this.burstX = x
    this.burstY = y
    this.burstUntil = now + 1800
    this.shedFlakes = []
    for (let i = 0; i < 58; i++) {
      this.shedFlakes.push({
        x: x + (Math.random() - 0.5) * 82,
        y: y + (Math.random() - 0.5) * 70,
        r: 1.1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 1.15,
        vy: 0.28 + Math.random() * 0.75,
        life: 0,
      })
    }
  }

  update(now) {
    for (const flake of this.flakes) {
      flake.sway += 0.012
      flake.x += Math.sin(flake.sway) * 0.32
      flake.y += flake.speed
      if (flake.y > this.height || flake.x < -20 || flake.x > this.width + 20) {
        Object.assign(flake, this.makeFlake(false))
      }
    }

    for (const flake of this.shedFlakes) {
      flake.life += 1
      flake.vy += 0.006
      flake.x += flake.vx + Math.sin(flake.life * 0.04) * 0.16
      flake.y += flake.vy
    }
    this.shedFlakes = this.shedFlakes.filter(flake => flake.y < this.height && flake.life < 240)
  }

  draw(ctx) {
    ctx.save()
    ctx.fillStyle = 'rgba(248,250,252,.82)'
    for (const flake of this.flakes) {
      ctx.beginPath()
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
      ctx.fill()
    }
    for (const flake of this.shedFlakes) {
      ctx.beginPath()
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
}
