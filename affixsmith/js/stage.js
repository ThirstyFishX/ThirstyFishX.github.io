// A stage plays one scene: real pictures of the game with the app working on them.
// Everything a scene shows is a function of its time, so it can stop, jump to a step or stand still.

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const mix = (a, b, p) => a + (b - a) * p
export const part = (t, from, to) => clamp((t - from) / (to - from))
export const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)
export const out = (p) => 1 - (1 - p) ** 3
export const back = (p) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2
/** 1 between two moments, with a soft start and end. */
export const during = (t, from, to, fade = 0.3) => Math.min(part(t, from, from + fade), 1 - part(t, to - fade, to))

/** Values that hold still and travel to the next key: [{ at, v, d }], where d is how long the way takes. */
export function track(keys, t, d = 1) {
  let v = keys[0].v
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], p = part(t, k.at - (k.d ?? d), k.at)
    if (p <= 0) break
    v = v.map((a, j) => mix(a, k.v[j], inOut(p)))
  }
  return v
}

export function add(parent, cls, html = '', tag = 'div') {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (html) e.innerHTML = html
  parent.append(e)
  return e
}
const move = (e, x, y, s = 1) => { e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${s === 1 ? '' : ` scale(${s.toFixed(4)})`}` }
const fade = (e, o) => { const v = o < 0.004 ? 0 : o > 0.996 ? 1 : +o.toFixed(3); if (e._o !== v) { e._o = v; e.style.opacity = v; e.style.visibility = v ? 'visible' : 'hidden' } }

const WORLD = { wide: [1280, 720], mid: [960, 720], tall: [720, 900] }
const POINTER = '<svg viewBox="0 0 40 52"><path d="M3 2 34 27.500 20.500 29.500 27.500 44.500 20.500 48 13.500 33 3 41.500Z" fill="url(#gold)" stroke="#170e04" stroke-width="3" stroke-linejoin="round"/><path d="M6.500 9.500v24.500l7.800-6.300" fill="none" stroke="#fff6dc" stroke-width="1.600" opacity=".75"/></svg>'

/** What a scene is built with. Each part adds itself to the picture and draws itself for a given moment. */
class Scene {
  constructor(shape, world, shot) {
    this.shape = shape; [this.W, this.H] = WORLD[shape]; this.world = world; this.draws = []; this.camera = [640, 360, 1]
    this.pic = add(world, 'pic'); this.pic.append(shot); this.images = [shot]
  }
  /** One value for each shape of the stage. */
  by(wide, mid, tall) { return this.shape === 'wide' ? wide : this.shape === 'mid' ? mid : tall }
  each(fn) { this.draws.push(fn) }
  image(parent, src, cls = '', w, h) { const i = add(parent, cls, '', 'img'); i.alt = ''; i.decoding = 'async'; if (w) { i.width = w; i.height = h } i.src = `img/${src}.webp`; this.images.push(i); return i }
  /** Another picture of the game in the same place, seen between the given moments. */
  shot(src, times) { const i = this.image(this.pic, src, 'shot', 1600, 900); this.each((t) => fade(i, Math.max(...times.map(([a, b]) => during(t, a, b, 0.35))))); return i }
  /** Where the camera looks: the point of the picture in the middle, and how close. */
  look(keys) {
    const k = keys.map(([at, x, y, z, d]) => ({ at, v: [x, y, z], d }))
    this.draws.unshift((t) => {
      let [x, y, z] = track(k, t, 1.2)
      z = Math.max(z, this.W / 1280, this.H / 720)
      const w = this.W / z / 2, h = this.H / z / 2
      x = clamp(x, w, 1280 - w); y = clamp(y, h, 720 - h)
      this.camera = [x, y, z]
      move(this.pic, this.W / 2 - x * z, this.H / 2 - y * z, z)
    })
  }
  /** A point of the picture as a point of the stage. */
  on(x, y) { return () => { const [cx, cy, z] = this.camera; return [(x - cx) * z + this.W / 2, (y - cy) * z + this.H / 2] } }
  /** The pointer: [when it arrives, where, how long the way takes]. */
  pointer(keys, clicks = [], hide = []) {
    const e = add(this.world, 'pointer', POINTER), ring = add(this.world, 'ring')
    this.each((t) => {
      // A scrolling page doesn't move the mouse: places in the app count as they were when the mouse arrived
      const at = (p, end) => (typeof p === 'function' ? p(Math.min(t, end)) : p)
      let [x, y] = at(keys[0][1], keys[0][0])
      for (let i = 1; i < keys.length; i++) {
        const [end, to, d = 0.8] = keys[i], p = part(t, end - d, end)
        if (p <= 0) break
        const [a, b] = at(to, end), q = inOut(p), bow = Math.sin(Math.PI * q) * 0.07
        ;[x, y] = [mix(x, a, q) + (b - y) * bow, mix(y, b, q) - (a - x) * bow]
      }
      const c = clicks.find((k) => t >= k - 0.1 && t < k + 0.6), down = c === undefined ? 0 : during(t, c - 0.1, c + 0.2, 0.1)
      move(e, x, y, 1 - 0.16 * down)
      fade(e, hide.length ? 1 - Math.max(...hide.map(([a, b]) => during(t, a, b, 0.25))) : 1)
      fade(ring, c === undefined ? 0 : 1 - part(t, c, c + 0.55))
      if (c !== undefined) move(ring, x, y, 0.3 + 1.1 * out(part(t, c, c + 0.55)))
    })
  }
  /** Keys that come up, go down at `hit` and leave. */
  keys(names, hit, [x, y]) {
    const e = add(this.world, 'caps', names.map((n) => `<kbd>${n}</kbd>`).join('')), k = [...e.children]
    this.each((t) => {
      const o = during(t, hit - 0.95, hit + 0.75, 0.25)
      fade(e, o); if (!o) return
      move(e, x, y + 14 * (1 - out(part(t, hit - 0.95, hit - 0.6))))
      k.forEach((c, i) => { const p = during(t, hit - 0.16 * (k.length - 1 - i) - 0.08, hit + 0.32, 0.08); c.style.transform = `translateY(${(6 * p).toFixed(2)}px)`; c.style.setProperty('--hot', p.toFixed(3)) })
    })
  }
  /** What the game itself shows for the item under the mouse. */
  tip(html, from, to, place) {
    const e = add(this.world, 'tip', html)
    this.each((t) => { const o = during(t, from, to, 0.18); fade(e, o); if (o) { const [x, y] = typeof place === 'function' ? place() : place; move(e, x, y) } })
    return e
  }
  /** Turns a cell of the picture bright, as the game does under the mouse. */
  cell(x, y, w, h, from, to) { const e = add(this.pic, 'cell'); Object.assign(e.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); this.each((t) => fade(e, during(t, from, to, 0.2))) }
  /**
   * The window of the app. `pages`: [{ src, h, from, y }] in the app's own units (it is 480 wide), `stops`: [{ at, x, y, w, h, z, mark }],
   * the parts it scrolls to and lights up.
   */
  app({ x, y, w, h }, head, headH, pages, stops, [open, close], units = 480) {
    const k = w / units, e = add(this.world, 'app'), top = Math.round(headH * k), page = add(e, 'app-page'), roll = add(page, 'app-roll'), W = w, H = h - top
    Object.assign(e.style, { width: `${w}px`, height: `${h}px` }); page.style.top = `${top}px`
    if (head) { const i = this.image(e, head, 'app-head', 960, headH * 2); i.style.height = `${top}px` }
    const sheets = pages.map((p) => { const i = this.image(roll, p.src, 'sheet', units * 2, p.h * 2); i.style.width = `${units}px`; i.style.top = `${p.y ?? 0}px`; return { ...p, i } })
    // A part of the page that opens when it is clicked: what lies below it moves down
    for (const s of sheets) if (s.fold) {
      const low = add(roll, 'fold'), i = this.image(low, s.src, 'sheet', units * 2, s.h * 2), f = s.fold; i.style.width = `${units}px`; i.style.top = `${-f.y}px`; s.i.style.clipPath = `inset(0 0 ${s.h - f.y}px 0)`; s.i.style.zIndex = 1; s.low = low
      Object.assign(low.style, { top: `${f.y}px`, width: `${units}px`, height: `${s.h - f.y}px` }); this.each((t) => { low.style.transform = `translateY(${(-f.by * (1 - inOut(part(t, f.at, f.at + 0.35)))).toFixed(2)}px)` })
    }
    const dimA = add(roll, 'dim'), dimB = add(roll, 'dim'), mark = add(roll, 'mark'), tall = Math.max(...pages.map((p) => (p.y ?? 0) + p.h))
    dimA.style.width = dimB.style.width = `${units}px`
    let last = null
    const view = (s) => { const z = k * (s.z ?? 1), ww = s.w ?? units; return [clamp(((s.x ?? 0) + ww / 2) * z - W / 2, 0, Math.max(0, units * z - W)), clamp((s.y + s.h / 2) * z - H / 2, 0, Math.max(0, tall * z - H)), z] }
    const keys = stops.map((s) => ({ at: s.at + (s.d ?? 0.8), v: view(s), d: s.d ?? 0.8 }))
    this.each((t) => {
      const o = during(t, open, close, 0.28)
      fade(e, o); if (!o) return
      const p = out(part(t, open, open + 0.45)); move(e, x, y + 22 * (1 - p), 0.965 + 0.035 * p)
      const [a, b, z] = track(keys, t); move(roll, -a, -b, z)
      for (const s of sheets) { const v = Math.min(s.from === undefined ? 1 : part(t, s.from, s.from + 0.22), s.to === undefined ? 1 : t < s.to ? 1 : 0); fade(s.i, v); if (s.low) fade(s.low, v) }
      const s = stops.findLast((q) => t >= q.at) ?? stops[0], next = stops[stops.indexOf(s) + 1]
      const lit = s.mark === false ? 0 : during(t, s.at + (s.d ?? 0.8) * 0.75, (next?.at ?? close) + 0.02, 0.25)
      if (last !== s) { last = s; const mx = s.x ?? 6, mw = s.w ?? units - 12; Object.assign(mark.style, { left: `${mx}px`, top: `${s.y}px`, width: `${mw}px`, height: `${s.h}px` }); dimA.style.height = `${s.y}px`; dimB.style.top = `${s.y + s.h}px`; dimB.style.height = `${Math.max(0, tall - s.y - s.h)}px` }
      fade(mark, lit); fade(dimA, lit * 0.36); fade(dimB, lit * 0.36)
    })
    /** A point of the app's page as a point of the stage. */
    e.point = (px, py) => (when = this.t) => { const [a, b, z] = track(keys, when); return [x + px * z - a, y + top + py * z - b] }
    return e
  }
  /** A label the app writes on the game, in the app's own style. */
  label(x, y, cls, html, from, to = 1e9, pop = 0.35) {
    const e = add(this.pic, `pricetag ${cls}`, html); e.style.left = `${x}px`; e.style.top = `${y}px`
    this.each((t) => { fade(e, Math.min(part(t, from, from + 0.12), 1 - part(t, to - 0.2, to))); if (e._o) e.style.scale = (1 + 0.55 * (1 - out(part(t, from, from + pop)))).toFixed(3) })
    return e
  }
}

const still = matchMedia('(prefers-reduced-motion: reduce)')

export class Stage {
  constructor(el, scene) {
    this.el = el; el.stage = this; this.scene = scene; this.view = el.querySelector('.view'); this.world = el.querySelector('.world'); this.first = el.querySelector('.shot')
    this.hold = el.querySelector('.hold'); this.steps = [...document.querySelectorAll(`[data-steps="${el.dataset.scene}"] button`)]
    this.t = 0; this.seen = false; this.stopped = still.matches; this.ready = false
    this.hold.addEventListener('click', () => { this.stopped = !this.stopped; this.button(); wake() })
    this.steps.forEach((b, i) => b.addEventListener('click', () => { this.build(); this.t = still.matches ? this.play.still[i] : this.play.steps[i] + 0.02; if (!still.matches) this.stopped = false; this.button(); this.draw(); wake() }))
    this.button()
  }
  button() { this.hold.hidden = still.matches; this.hold.setAttribute('aria-label', this.stopped ? 'Play the demo' : 'Pause the demo'); this.hold.innerHTML = `<svg><use href="#i-${this.stopped ? 'play' : 'pause'}"/></svg>` }
  /** Builds the scene for the shape of the stage, again when the shape changes. */
  build() {
    const w = this.el.clientWidth, r = w / this.el.clientHeight, shape = r < 1 ? 'tall' : r < 1.55 ? 'mid' : 'wide'
    if (shape !== this.shape) {
      this.shape = shape; this.world.replaceChildren(); const [W, H] = WORLD[shape]; this.world.style.width = `${W}px`; this.world.style.height = `${H}px`
      this.set = new Scene(shape, this.world, this.first); this.play = this.scene(this.set); this.step = -1
      const got = this.set.images.map((i) => (i.loading = 'eager', i.decode().catch(() => {})))
      this.ready = false; const mine = this.set; Promise.race([Promise.all(got), new Promise((f) => setTimeout(f, 6000))]).then(() => { if (mine === this.set) { this.ready = true; wake() } })
      if (still.matches && !this.t) this.t = this.play.still[0]
    }
    this.world.style.transform = `scale(${w / WORLD[shape][0]})`
  }
  draw() {
    const { steps, length } = this.play, t = this.t
    this.set.t = t
    for (const d of this.set.draws) d(t)
    const i = Math.max(0, steps.findLastIndex((s) => t >= s))
    if (i !== this.step) { this.step = i; this.steps.forEach((b, n) => (n === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'))); this.el.dispatchEvent(new CustomEvent('step', { detail: i })) }
    this.steps[i]?.style.setProperty('--p', part(t, steps[i], steps[i + 1] ?? length).toFixed(3))
  }
  /** Shows one moment and stays there. */
  seek(t) { this.build(); this.stopped = true; this.button(); this.t = t; this.draw() }
}

const all = []
let run = 0, before = 0
function tick(now) {
  const dt = Math.min(0.1, (now - before) / 1000); before = now
  const on = all.filter((s) => s.seen && s.ready && !s.stopped)
  for (const s of on) { s.t = (s.t + dt) % s.play.length; s.draw() }
  run = on.length && !document.hidden ? requestAnimationFrame(tick) : 0
}
function wake() { if (!run) { before = performance.now(); run = requestAnimationFrame(tick) } }

export function start(scenes) {
  const near = new IntersectionObserver((list) => { for (const { target, isIntersecting } of list) if (isIntersecting) { near.unobserve(target); target.stage.build(); target.stage.draw() } }, { rootMargin: '900px 0px' })
  const seen = new IntersectionObserver((list) => { for (const { target, isIntersecting } of list) target.stage.seen = isIntersecting; wake() }, { threshold: 0.3 })
  for (const el of document.querySelectorAll('[data-scene]')) { const f = scenes[el.dataset.scene]; if (!f) continue; const s = new Stage(el, f); all.push(s); near.observe(el); seen.observe(el) }
  const size = new ResizeObserver((list) => { for (const { target } of list) { const s = target.stage; if (s.set) { s.build(); s.draw() } } }); for (const s of all) size.observe(s.el)
  document.addEventListener('visibilitychange', wake)
  still.addEventListener('change', () => { for (const s of all) { s.stopped = still.matches; s.button(); if (still.matches && s.play) { s.t = s.play.still[Math.max(0, s.step)]; s.draw() } } wake() })
}
