/*
 * The car carousel of the sign-in page. One number, `pos`, drives everything: whole numbers are
 * cars at rest, and each car's place, size, height, blur and the page colour are all worked out
 * from it. Only transforms and opacities change while it moves, so the browser never has to lay
 * out or repaint the page during a slide.
 */

const MOVE_MS = 1400
const REST_MS = 2000
const SIDE_SCALE = 0.6

/** Geometry of the car pictures (public/cars/*.webp): every car stands on the same line. */
const TEXTURE = { width: 1800, height: 900, carWidth: 1400, ground: 800 }

/** cubic-bezier(0.51, 0, 0, 0.98): slow start, fast middle, long soft landing. */
const bezier = (p1: number, p2: number, t: number) => 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3
function solve(f: (t: number) => number, value: number) {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (f(mid) < value) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
const curveX = (t: number) => bezier(0.51, 0, t)
const curveY = (t: number) => bezier(0, 0.98, t)
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : curveY(solve(curveX, x)))
const easeInverse = (y: number) => (y <= 0 ? 0 : y >= 1 ? 1 : curveX(solve(curveY, y)))

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
export const modulo = (n: number, m: number) => ((n % m) + m) % m

/*
 * Page colour, top to bottom. Each row is a height in the 1440 x 810 design and how far the slide's
 * colour goes there: negative towards black, positive towards white (light) or night (dark).
 */
const ROWS = [0, 70, 120, 200, 248, 300, 380, 450, 530, 610, 700, 810]
const LIGHT = [-0.34, -0.26, -0.2, -0.08, 0, 0.08, 0.21, 0.36, 0.53, 0.66, 0.755, 0.82]
const DARK = [0.74, 0.66, 0.58, 0.42, 0.3, 0.2, 0.12, 0.14, 0.26, 0.42, 0.6, 0.74]
const NIGHT = [7, 11, 26]

function gradient(hex: string, dark: boolean, toPixel: (row: number) => number) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const stops = ROWS.map((row, i) => {
    const t = (dark ? DARK : LIGHT)[i]
    const end = dark ? NIGHT : t < 0 ? [0, 0, 0] : [255, 255, 255]
    return `rgb(${rgb.map((v, k) => Math.round(v + (end[k] - v) * Math.abs(t))).join(' ')}) ${toPixel(row).toFixed(1)}px`
  })
  return `linear-gradient(180deg, ${stops.join(', ')})`
}

export interface CarouselOptions {
  /** One page colour per slide. */
  colors: string[]
  /** A car came to the centre. `byVisitor` is false for the automatic moves. */
  onSettle: (index: number, byVisitor: boolean) => void
  /** A car was pressed (without dragging), at the centre or at the side. */
  onPress: (index: number) => void
}

export class Carousel {
  private pos = 0
  private move: { from: number; to: number; start: number } | null = null
  private queued = 0
  private byVisitor = false
  private frame = 0
  private timer = 0
  private running = false
  private held = false
  private drag: { id: number; x: number; y: number; from: number; resume: number; active: boolean; trail: { x: number; t: number }[] } | null = null
  private geo = { cx: 0, step: 1 }
  private readonly cars: HTMLElement[]
  private readonly rooms: HTMLElement[]
  private readonly surface: HTMLElement
  private readonly reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  private readonly resize = new ResizeObserver(() => this.layout())
  private readonly abort = new AbortController()

  constructor(
    private readonly root: HTMLElement,
    private readonly options: CarouselOptions,
  ) {
    this.cars = [...root.querySelectorAll<HTMLElement>('[data-car]')]
    this.rooms = [...root.querySelectorAll<HTMLElement>('[data-room]')]
    this.surface = this.part('surface')
    const { signal } = this.abort
    this.surface.addEventListener('pointerdown', this.onDown, { signal })
    this.surface.addEventListener('pointermove', this.onMove, { signal })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) this.surface.addEventListener(type, this.onUp, { signal })
    document.addEventListener('visibilitychange', this.schedule, { signal })
    this.reduced.addEventListener('change', this.schedule, { signal })
    root.addEventListener('focusin', this.schedule, { signal })
    root.addEventListener('focusout', () => setTimeout(this.schedule), { signal })
    this.resize.observe(root)
    this.resize.observe(this.part('panel'))
    this.layout()
    // The word is measured with its real font, which may arrive after the first layout.
    document.fonts.load('700 100px Inter').then(() => !signal.aborted && this.layout(), () => {})
  }

  /** Starts the automatic moves (once the cars are loaded). */
  start() {
    this.running = true
    this.schedule()
  }

  /** Keeps the cars still while something covers them. */
  hold(held: boolean) {
    this.held = held
    this.schedule()
  }

  destroy() {
    this.abort.abort()
    this.resize.disconnect()
    cancelAnimationFrame(this.frame)
    clearTimeout(this.timer)
  }

  /** Arrow buttons. A click during a slide waits for it to land. */
  step(by: 1 | -1) {
    if (this.drag?.active) return
    if (this.move) this.queued = by
    else this.go(Math.round(this.pos) + by, true)
  }

  private part(name: string) {
    return this.root.querySelector<HTMLElement>(`[data-part="${name}"]`)!
  }

  // ---------------------------------------------------------------- movement

  private go(to: number, byVisitor: boolean, start = performance.now(), from = this.pos) {
    clearTimeout(this.timer)
    this.byVisitor = byVisitor
    if (this.reduced.matches) return this.land(to)
    this.move = { from, to, start }
    cancelAnimationFrame(this.frame)
    this.frame = requestAnimationFrame(this.tick)
  }

  private readonly tick = (now: number) => {
    if (!this.move) return
    const { from, to, start } = this.move
    const x = clamp((now - start) / MOVE_MS, 0, 1)
    if (x === 1) return this.land(to)
    this.pos = from + (to - from) * ease(x)
    this.draw()
    this.frame = requestAnimationFrame(this.tick)
  }

  private land(to: number) {
    this.move = null
    this.pos = to
    this.draw()
    this.options.onSettle(modulo(to, this.options.colors.length), this.byVisitor)
    const by = this.queued
    this.queued = 0
    if (by) this.go(to + by, true)
    else this.schedule()
  }

  /** The next automatic move, unless something should hold the cars still. */
  private readonly schedule = () => {
    clearTimeout(this.timer)
    const focused = document.activeElement
    const reading = focused !== null && this.root.contains(focused) && focused.matches(':focus-visible')
    if (!this.running || this.held || this.move || this.drag || document.hidden || this.reduced.matches || reading) return
    this.timer = window.setTimeout(() => this.go(Math.round(this.pos) + 1, false), REST_MS)
  }

  // ---------------------------------------------------------------- drag and swipe

  private readonly onDown = (e: PointerEvent) => {
    if (this.drag || !e.isPrimary || e.button !== 0) return
    clearTimeout(this.timer)
    cancelAnimationFrame(this.frame)
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: this.pos, resume: this.move?.to ?? Math.round(this.pos), active: false, trail: [{ x: e.clientX, t: e.timeStamp }] }
    this.move = null
    this.queued = 0
    this.surface.setPointerCapture(e.pointerId)
  }

  private readonly onMove = (e: PointerEvent) => {
    const d = this.drag
    if (!d || e.pointerId !== d.id) return
    const dx = e.clientX - d.x
    if (!d.active) {
      if (Math.abs(dx) < 5 || Math.abs(dx) <= Math.abs(e.clientY - d.y)) return
      d.active = true
      this.surface.dataset.dragging = ''
    }
    d.trail.push({ x: e.clientX, t: e.timeStamp })
    d.trail = d.trail.filter((p) => e.timeStamp - p.t <= 90)
    this.pos = d.from - dx / this.geo.step
    this.draw()
  }

  private readonly onUp = (e: PointerEvent) => {
    const d = this.drag
    if (!d || e.pointerId !== d.id) return
    this.drag = null
    delete this.surface.dataset.dragging
    let target = d.resume
    const pressed = !d.active && e.type === 'pointerup' ? this.carAt(e.clientX, e.clientY) : -1
    if (d.active) {
      const first = d.trail[0]
      const last = d.trail[d.trail.length - 1]
      const speed = first && last && last.t > first.t && e.timeStamp - last.t < 90 ? (last.x - first.x) / (last.t - first.t) : 0
      target = Math.round(this.pos)
      if (Math.abs(speed) > 0.45 && e.type === 'pointerup') target = speed < 0 ? Math.ceil(this.pos) : Math.floor(this.pos)
    }
    if (pressed >= 0) {
      this.options.onPress(pressed % this.options.colors.length)
    }
    const left = target - this.pos
    if (Math.abs(left) < 0.001) {
      this.byVisitor = d.active
      return this.land(target)
    }
    // Join the usual curve part-way, so the car carries on from exactly where it was let go.
    const reach = Math.max(1, Math.abs(left))
    this.go(target, d.active || this.byVisitor, performance.now() - easeInverse(1 - Math.abs(left) / reach) * MOVE_MS, target - Math.sign(left) * reach)
  }

  /** The car drawn at this point of the window, front one first, or -1. */
  private carAt(x: number, y: number) {
    const hit = this.cars
      .map((car, i) => ({ i, z: Number(car.style.zIndex), visible: car.style.visibility !== 'hidden', r: car.getBoundingClientRect() }))
      .filter(({ visible, r }) => {
        // The picture has empty margins around the car.
        const fx = (x - r.left) / r.width
        const fy = (y - r.top) / r.height
        return visible && fx > 0.16 && fx < 0.84 && fy > 0.2 && fy < 0.92
      })
      .sort((a, b) => b.z - a.z)[0]
    return hit?.i ?? -1
  }

  // ---------------------------------------------------------------- drawing

  private draw() {
    const { cx, step } = this.geo
    const n = this.cars.length
    this.cars.forEach((car, i) => {
      // Each car takes the free place nearest to the centre, which makes the row endless.
      const offset = modulo(i - this.pos + n / 2, n) - n / 2
      const t = Math.min(1, Math.abs(offset))
      const near = Math.abs(offset) < 2
      car.style.visibility = near ? 'visible' : 'hidden'
      if (!near) return
      car.style.transform = `translate3d(${(cx + offset * step).toFixed(2)}px, 0, 0) scale(${(1 + (SIDE_SCALE - 1) * t).toFixed(4)})`
      car.style.zIndex = t < 0.5 ? '2' : '1'
      // The blurred picture fades in under the sharp one, then the sharp one fades out.
      const [blurred, sharp] = car.children as unknown as HTMLElement[]
      blurred.style.opacity = clamp(t * 2.5, 0, 1).toFixed(3)
      sharp.style.opacity = clamp((1 - t) * 1.6, 0, 1).toFixed(3)
    })
    this.root.dataset.car = String(modulo(Math.round(this.pos), this.options.colors.length))
    // Page colour: the next slide's room fades in over the current one.
    const count = this.rooms.length
    const current = modulo(Math.floor(this.pos), count)
    const next = (current + 1) % count
    const mix = this.pos - Math.floor(this.pos)
    this.rooms.forEach((room, i) => {
      room.style.opacity = i === current ? '1' : i === next ? mix.toFixed(3) : '0'
      room.style.zIndex = i === next ? '1' : '0'
    })
  }

  /** Places the word, the cars and the arrows for this window size (design frame: 1440 x 810). */
  private layout() {
    const W = this.root.clientWidth
    const H = this.root.clientHeight
    if (!W || !H) return
    const tall = W / H < 1.2
    const short = !tall && (H <= 500 || W < 900)
    const root = this.root
    root.dataset.tier = tall ? 'tall' : short ? 'short' : 'wide'
    root.toggleAttribute('data-large', tall && W >= 580 && H >= 900)
    root.toggleAttribute('data-three', tall ? W >= 560 : short && W < 900)
    const u0 = Math.min(W / 1440, H / 810)
    root.style.setProperty('--u', !tall && !short ? `${u0}px` : '1px')

    const panelTop = this.part('panel').offsetTop
    let word: { x: number; y: number; w: number; cap: number }
    let car: { w: number; ground: number }
    let arrows: { y: number; dx: number; d: number }
    if (tall) {
      const nav = root.hasAttribute('data-large') ? 92 : 64
      const band = panelTop - nav
      const d = root.hasAttribute('data-large') ? 54 : H >= 720 ? 44 : 38
      const gap = d + 14
      const wordK = (W - 28) / 1357
      const carW = 0.94 * W
      const carH = 0.5 * carW
      const overlap = 0.3 * 198.5 * wordK
      const k = clamp((band - 16 - gap) / (overlap + carH), 0.2, 1)
      const top = nav + (band - (overlap + carH) * k - gap) / 2
      const ground = top + (overlap + carH) * k
      word = { w: 1357 * wordK * k, x: (W - 1357 * wordK * k) / 2, y: top, cap: 198.5 * wordK * k }
      car = { w: carW * k, ground }
      arrows = { y: ground + 14 + d / 2, dx: 0.85 * d, d }
      this.geo = { cx: W / 2, step: W / 2 - 0.022 * W + (car.w * SIDE_SCALE) / 2 }
    } else {
      const nav = short ? 50 : 0
      const band = panelTop - nav
      const u = short ? Math.min(W / 1440, (band - 10) / 478) : u0
      let oy = short ? nav + (band - 478 * u) / 2 - 150 * u : (H - 810 * u) / 2
      if (!short) oy += Math.min(0, panelTop - 14 - (oy + 628 * u))
      const ox = W / 2 - 720 * u
      word = { x: ox + 41.5 * u, y: oy + 150 * u, w: 1357 * u, cap: 198.5 * u }
      car = { w: 790 * u, ground: oy + 628 * u }
      arrows = { y: oy + 433 * u, dx: 490 * u, d: Math.max(32, 40 * u) }
      this.geo = { cx: W / 2, step: 790 * u }
    }

    this.fitWord(word)
    const scale = car.w / TEXTURE.carWidth
    const css: Record<string, number> = {
      '--car-w': TEXTURE.width * scale,
      '--car-h': TEXTURE.height * scale,
      '--car-top': car.ground - TEXTURE.ground * scale,
      '--arrow-y': arrows.y,
      '--arrow-dx': arrows.dx,
      '--arrow-d': arrows.d,
      '--dots-h': word.y + 0.75 * word.cap,
    }
    for (const [name, value] of Object.entries(css)) root.style.setProperty(name, `${value.toFixed(2)}px`)

    // Keep the colour saturated behind the word and pale under the tyres at every size.
    const anchors = [[0, 0], [159, word.y], [628, car.ground], [810, H]]
    const toPixel = (row: number) => {
      const i = Math.max(1, anchors.findIndex(([r]) => row <= r))
      const [[r0, p0], [r1, p1]] = [anchors[i - 1], anchors[i]]
      return clamp(p0 + ((row - r0) / (r1 - r0)) * (p1 - p0), 0, H)
    }
    this.rooms.forEach((room, i) => {
      room.style.setProperty('--room-light', gradient(this.options.colors[i], false, toPixel))
      room.style.setProperty('--room-dark', gradient(this.options.colors[i], true, toPixel))
    })
    this.draw()
  }

  /** Makes the ink of the word fill its box exactly, whichever font is loaded. */
  private fitWord(box: { x: number; y: number; w: number; cap: number }) {
    const el = this.part('word')
    const ctx = document.createElement('canvas').getContext('2d')
    if (!ctx) return
    ctx.font = `700 200px ${getComputedStyle(el).fontFamily}`
    const text = el.textContent ?? ''
    const cap = ctx.measureText('P').actualBoundingBoxAscent
    const ink = ctx.measureText(text)
    const size = (200 * box.cap) / cap
    const k = size / 200
    const sx = box.w / ((ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight) * k)
    el.style.fontSize = `${size}px`
    // line-height is 0, so the box's top edge is the middle of the line: measure the baseline from it.
    const baseline = ((ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent) / 2) * k
    el.style.transform = `translate(${box.x + ink.actualBoundingBoxLeft * k * sx}px, ${box.y + box.cap - baseline}px) scaleX(${sx})`
  }
}
