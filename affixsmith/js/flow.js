// The code that flows around the page: ribbons with lines of Affixsmith's own source, and sparks from the forge.
// One canvas behind everything. At the top the ribbons circle the big frame, further down they run along both sides.
import { LINES } from './code.js'
import { clamp, inOut, mix, part } from './stage.js'

const ROWS = 24, TEX_W = 2048, ROW_H = 42, SEG = 84
const VERTEX = `attribute vec2 p; attribute vec3 uv; attribute vec2 look; uniform vec2 size; varying vec3 v; varying vec2 l;
void main() { v = uv; l = look; gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.); }`
const FRAGMENT = `precision mediump float; varying vec3 v; varying vec2 l; uniform sampler2D text; uniform float rows;
void main() {
  if (v.z > 0.5) { float d = length(v.xy - .5) * 2.; float a = pow(max(0., 1. - d), 2.2) * l.x; gl_FragColor = vec4(mix(vec3(1., .33, .07), vec3(1., .86, .55), a) * a, a * .55); return; }
  float ink = texture2D(text, vec2(v.x, v.y)).a;
  vec3 cool = vec3(.66, .47, .23), hot = vec3(1., .74, .36);
  float a = ink * l.x; gl_FragColor = vec4(mix(cool, hot, l.y) * a, a);
}`

/** The lines, one under the other, in one picture. */
function letters() {
  const c = document.createElement('canvas'); c.width = TEX_W; c.height = ROWS * ROW_H
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = '500 25px "JetBrains Mono", Consolas, monospace'
  let n = 0
  for (let r = 0; r < ROWS; r++) { let x = 0; while (x < TEX_W) { const s = LINES[n++ % LINES.length] + '    '; g.fillText(s, x, (r + 0.5) * ROW_H); x += g.measureText(s).width } }
  return c
}

export function flow(canvas, frame) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  let prog, buffer, where
  const setup = () => {
    prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERTEX)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAGMENT)); gl.linkProgram(prog); gl.useProgram(prog)
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letters())
    // The width is a power of two and repeats; the height isn't, so there are no smaller copies of the picture
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    for (const [name, n, off] of [['p', 2, 0], ['uv', 3, 2], ['look', 2, 5]]) { const a = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 28, off * 4) }
    where = gl.getUniformLocation(prog, 'size'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }
  setup()

  // Where the page stands. Asking the browser for it while drawing would make it lay out the page again each time.
  let page = scrollY
  let w = 0, h = 0, small = false, words = 0, gap = 0, ribbons = [], sparks = [], data, hero = { x: 0, y: 0, w: 1, h: 1 }
  const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) }
  function size() {
    w = innerWidth; h = canvas.clientHeight || innerHeight; small = w < 760; gap = small ? 26 : clamp((w - 1240) / 2, 34, 190)
    const d = light ? 0.7 : Math.min(devicePixelRatio || 1, small ? 2 : 1.5); canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(where, w, h)
    const n = (small ? 8 : 16) >> (light ? 1 : 0); ribbons = Array.from({ length: n }, (_, i) => ({ i, side: i % 2 ? 1 : -1, row: i % ROWS, a: rnd(i, 1), b: rnd(i, 2), c: rnd(i, 3), speed: (0.6 + 0.5 * rnd(i, 4)) * (i % 3 ? 1 : -1) }))
    sparks = Array.from({ length: small ? 34 : 90 }, (_, i) => ({ i, x: rnd(i, 5), s: rnd(i, 6), v: rnd(i, 7), o: rnd(i, 8) }))
    data = new Float32Array((ribbons.length * SEG + sparks.length) * 6 * 7)
    words = Math.min(620, w / 2); const r = frame.getBoundingClientRect(); hero = { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width, h: r.height }
  }

  const P = [0, 0, 0]
  /** Around the frame: rings that lean, each a little different. Returns x, y and how close it is (0 far, 1 near). */
  function ring(r, s, t) {
    const n = ribbons.length, lap = r.i / n, a = s * 4.4 + r.i * 2.4 + t * 0.045, lean = -0.16 + 0.05 * Math.sin(t * 0.13), step = small ? 13 : 21, far = r.i * step
    const rx = hero.w / 2 + (small ? 4 : 44) + far, ry = hero.h / 2 + (small ? 8 : 20) + far * 0.62, wave = 7 * Math.sin(a * 3 + t * 0.3 + lap * 2.2)
    const x = Math.cos(a) * (rx + wave), y = Math.sin(a) * (ry + wave)
    P[0] = hero.x + x * Math.cos(lean) - y * Math.sin(lean); P[1] = hero.y - page * 0.92 + x * Math.sin(lean) + y * Math.cos(lean)
    // Quiet behind the headline above the frame and the buttons below it
    const up = hero.y - page - hero.h / 2 - 6 - P[1], down = P[1] - (hero.y - page + hero.h / 2 + 40), text = clamp(Math.max(up, down) / 60) * clamp((words * (down > 0 ? 0.8 : 1) - Math.abs(P[0] - hero.x)) / 90)
    P[2] = (0.62 + 0.38 * Math.sin(a * 2 + 0.8 + lap * 3)) * (1 - 0.35 * lap) * (1 - 0.9 * text)
  }
  /** Along the sides: columns that sway. */
  function column(r, s, t) {
    const depth = r.c, y = mix(-0.16, 1.16, r.speed > 0 ? s : 1 - s) * h, k = y + page * (0.18 + 0.5 * depth)
    const from = r.side < 0 ? gap * (0.06 + 0.86 * r.a) : w - gap * (0.06 + 0.86 * r.a)
    P[0] = from + Math.sin(k * 0.0052 + r.b * 20 + t * 0.12) * gap * 0.24 + Math.sin(k * 0.0127 + r.a * 14 - t * 0.09) * gap * 0.07; P[1] = y; P[2] = depth
  }

  // A slow PC gets a lighter effect: first a smaller picture with fewer ribbons, then one that only moves with the page.
  // 30 pictures a second is not slow: a browser that saves power, or a screen, can ask for just that. And a gap of half a second is a pause.
  let last = 0, id = 0, clock = 7, light = 0, beats = 0, took = 0, from = performance.now() + 2500
  const pace = (now) => {
    if (now < from || light > 1) return
    const gone = now - last; if (gone > 500) return
    took += gone
    if (++beats < 80 && took < 3000) return
    if (took / beats > (light ? 66 : 43)) { light++; size(); from = now + 800 }
    beats = took = 0
  }
  function draw(now) {
    pace(now); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!still.matches) clock += dt
    const t = clock, top = page / Math.max(1, h); let o = 0
    const put = (x, y, u, v, k, a, b) => { data[o++] = x; data[o++] = y; data[o++] = u; data[o++] = v; data[o++] = k; data[o++] = a; data[o++] = b }
    for (const r of ribbons) {
      const lead = inOut(clamp((top - 0.18 - 0.34 * r.b) / 0.6)), half = (small ? 7.5 : 9.5) * mix(1, 0.86, lead) * (0.82 + 0.4 * r.c), scale = ROW_H / 2 / half, v0 = r.row / ROWS + 0.004, v1 = (r.row + 1) / ROWS - 0.004
      const dim = mix(small ? 0.7 : 0.95, small ? 0.24 : 0.5, lead), room = clamp(gap / 17 - (r.i >> 1)) // only as many columns as the side of the page can hold
      const run = (t * 26 * Math.abs(r.speed) + r.a * 900) * scale
      let px = 0, py = 0, len = 0, ax = 0, ay = 0, bx = 0, by = 0, pa = 0, pb = 0, pu = 0, x0 = 0, y0 = 0
      for (let j = 0; j <= SEG; j++) {
        // A tail grows out of the ring and runs to its place at the side, so the ribbon unwinds instead of jumping
        const s = j / SEG, p = inOut(clamp(lead * 1.7 - (1 - s) * 0.7)); let x, y, near
        if (p < 1) { ring(r, s, t); x = P[0]; y = P[1]; near = P[2] }
        if (p > 0) { column(r, s, t); if (p < 1) { x = mix(x, P[0], p); y = mix(y, P[1], p); near = mix(near, P[2], p) } else { x = P[0]; y = P[1]; near = P[2] } }
        if (!j) { px = x; py = y }
        const dx = x - px, dy = y - py, d = Math.hypot(dx, dy) || 1; len += j ? d : 0
        const nx = j ? -dy / d : 0, ny = j ? dx / d : 0, a = dim * mix(1, room, p) * (0.10 + 0.90 * near) * (1 - 0.75 * Math.sin(Math.PI * p)) * Math.min(1, s * 7, (1 - s) * 7), hot = clamp(near * 0.75 + 0.45 * Math.sin(s * 9 - t * 0.7 + r.a * 9) - 0.12)
        const wide = half * (0.78 + 0.34 * near), cx = x + nx * wide, cy = y + ny * wide, ex = x - nx * wide, ey = y - ny * wide, u = (len * scale + run) / TEX_W
        if (j) {
          // Each piece starts inside the picture of the letters, so the line can be endless
          const base = Math.floor(pu), u0 = pu - base, u1 = u - base, k0 = Math.min(u0, 1), k1 = Math.min(u1, 1)
          if (j === 1) { ax = x0 + nx * wide; ay = y0 + ny * wide; bx = x0 - nx * wide; by = y0 - ny * wide }
          put(ax, ay, k0, v1, 0, pa, pb); put(bx, by, k0, v0, 0, pa, pb); put(cx, cy, k1, v1, 0, a, hot); put(cx, cy, k1, v1, 0, a, hot); put(bx, by, k0, v0, 0, pa, pb); put(ex, ey, k1, v0, 0, a, hot)
        } else { x0 = x; y0 = y }
        ax = cx; ay = cy; bx = ex; by = ey; pa = a; pb = hot; pu = u; px = x; py = y
      }
    }
    for (const q of sparks) {
      const life = (t * (0.035 + 0.06 * q.v) + q.o) % 1, y = h * (1.06 - 1.2 * life), x = q.x * w + Math.sin(t * (0.4 + q.v) + q.i) * 22 + Math.sin(life * 9 + q.i) * 12
      const a = Math.sin(Math.PI * life) * (0.35 + 0.65 * Math.abs(Math.sin(t * (1.5 + 3 * q.v) + q.i * 3))) * (small ? 0.6 : 0.85), z = 1.6 + 3.6 * q.s * q.s
      put(x - z, y - z, 0, 0, 1, a, 0); put(x + z, y - z, 1, 0, 1, a, 0); put(x - z, y + z, 0, 1, 1, a, 0); put(x - z, y + z, 0, 1, 1, a, 0); put(x + z, y - z, 1, 0, 1, a, 0); put(x + z, y + z, 1, 1, 1, a, 0)
    }
    gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, o / 7)
    id = still.matches || light > 1 || document.hidden ? 0 : requestAnimationFrame(draw)
  }
  const wake = () => { if (!id) { last = performance.now(); id = requestAnimationFrame(draw) } }
  const begin = () => { page = scrollY; size(); wake() }
  let timer = 0
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(begin, 60) }).observe(document.documentElement)
  document.addEventListener('visibilitychange', wake); still.addEventListener('change', wake)
  addEventListener('scroll', () => { page = scrollY; if (still.matches || light > 1) wake() }, { passive: true })
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(id); id = 0 }); canvas.addEventListener('webglcontextrestored', () => { setup(); begin() })
  begin()
}
