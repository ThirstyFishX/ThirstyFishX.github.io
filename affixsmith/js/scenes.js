// The scenes. Pictures of the game are real; the items, prices and chances the app shows are examples.
import { add, clamp, during, inOut, mix, out, part } from './stage.js'

const CTRL = 'Ctrl'
/** The text the game shows for an item. */
const tip = (kind, name, base, lines) => `<header class="${kind}"><b>${name}</b>${base ? `<b>${base}</b>` : ''}</header><div>${lines.map(([c, x]) => (c === '-' ? '<hr>' : `<p class="${c}">${x}</p>`)).join('')}</div>`
const BOOTS = tip('rare', 'Gale Stride', 'Rawhide Boots', [['g', 'Evasion Rating: <b>210</b>'], ['-'], ['g', 'Item Level: <b>82</b>'], ['-'], ['m', '35% increased Movement Speed'], ['m', '+110 to maximum Life'], ['m', '17% increased Rarity of Items found'], ['m', '+23% to Chaos Resistance'], ['m', '+33% to Fire Resistance'], ['m', '+28% to Cold Resistance']])
const ROBE = tip('rare', 'Ember Shroud', 'Vile Robe', [['g', 'Quality: <b class="m">+20%</b>'], ['g', 'Energy Shield: <b class="m">548</b>'], ['-'], ['g', 'Item Level: <b>82</b>'], ['-'], ['m', '+94 to maximum Energy Shield'], ['m', '88% increased Energy Shield'], ['m', '+39% to Fire Resistance'], ['m', '+69 to Stun Threshold']])
const DIAMOND = tip('unique', 'Diamond', '', [['r', 'Unidentified']])

// Places on the pictures, in points of 1280 x 720
const boots = [328, 326], robe = [258, 238], diamond = [205, 273]
const cells = { boots: [293, 291, 70, 70], robe: [222.500, 186.500, 70, 104], diamond: [187.500, 255.500, 35, 35] }

const PRICE = { head: 'head-price', headH: 56, pages: [{ src: 'app-price', h: 934 }] }
const CRAFT = { head: 'head-craft', headH: 99, pages: [{ src: 'app-craft', h: 1424.5 }] }
const UNID = { head: 'head-price', headH: 56, pages: [{ src: 'app-unid', h: 650 }] }
const box = { wide: { x: 672, y: 34, w: 540, h: 652 }, mid: { x: 400, y: 22, w: 538, h: 676 }, tall: { x: 10, y: 214, w: 700, h: 676 } }
const open = (s, a, stops, time) => s.app(box[s.shape], a.head, a.headH, a.pages, stops, time)

const EX = '<img class="coin" src="img/coin-exalted.webp" alt="" width="64" height="64">', DIV = '<img class="coin" src="img/coin-divine.webp" alt="" width="64" height="64">'
const cost = (n, div) => `<span class="cost">${n}${div ? DIV : EX}</span>`
/** The currency tab: where a stack lies on the 1600 x 900 picture, and what it is worth at our example prices. */
const STACKS = [
  [53, 175, '28'], [103, 175, '2.1'], [154, 175, '125'], [222, 175, '30'], [278, 175, '1.2', 1], [334, 175, '3.4', 1], [402, 175, '14'], [453, 175, '19'], [503, 175, '260'],
  [53, 231, '22'], [103, 231, '11'], [154, 231, '57'], [222, 231, '65'], [334, 231, '2', 1], [503, 231, '48'],
  [53, 287, '12'], [103, 287, '11'], [154, 287, '98'], [390, 304, '42'], [447, 304, '33'], [503, 304, '23'],
  [53, 343, '159'], [103, 343, '23'], [447, 360, '61'], [503, 360, '126'],
  [53, 400, '3.6', 1, 'best'], [103, 400, '1.3', 1], [503, 434, '4'],
  [193, 506, '0.1'], [250, 506, '0.7'], [306, 506, '2.6'], [362, 506, '0.1'],
  [126, 568, '15'], [177, 568, '56'], [227, 568, '8.5'], [278, 568, '4.2'], [126, 619, '6.3'], [177, 619, '133'],
]
/** Prices appear from top to bottom, as if the tab was read. */
function prices(s, from, to) {
  for (const [x, y, n, div, cls = ''] of STACKS) s.label(x * 0.8, y * 0.8, `under ${cls}`, cost(n, div), from + (y - 170) / 430 * 0.9 + (x / 560) * 0.25, to)
  s.label(20, 20, 'note', `<span class="sum">This tab ${cost('17', 1)}</span>`, from + 1.35, to)
  const line = add(s.pic, 'sweep'); s.each((t) => { const p = part(t, from - 0.1, from + 1.1); line.style.opacity = p > 0 && p < 1 ? 1 : 0; line.style.transform = `translateY(${(82 + 424 * p).toFixed(1)}px)` })
}
const besideItem = (s, item, dx = 60, dy = -120) => (s.shape === 'tall' ? [195, 300] : () => { const [x, y] = s.on(...item)(); return [x + dx, clamp(y + dy, 12, s.H - 420)] })
const under = (s, w) => s.by([s.W * 0.27 - w / 2, 596], [200 - w / 2, 600], [360 - w / 2, 730])

function hero(s) {
  const focus = (p) => s.by([525, 330, 1.24], [p[0] + 167, p[1] + 30, 1.5], [p[0] + 60, p[1] + 170, 2.05]), far = s.by([640, 360, 1], [480, 360, 1], [360, 300, 1.25])
  const tab = s.by([452, 262, 1.42], [330, 268, 1.45], [212, 290, 1.66]), near = s.by(tab, tab, [128, 205, 2.75])
  s.shot('stash-currency', [[14.4, 21.4]])
  s.look([[0, ...far], [1.5, ...focus(boots), 1.5], [8.3, ...focus(robe), 1.1], [15.3, ...tab, 1.1], [18.4, ...near, 1.4], [22.3, ...focus(diamond), 1.1], [28.6, ...far, 0.9]])
  s.cell(...cells.boots, 1.25, 6.9); s.cell(...cells.robe, 8.2, 14.1); s.cell(...cells.diamond, 22.1, 28)
  s.tip(BOOTS, 1.3, 2.55, besideItem(s, boots)); s.tip(ROBE, 8.25, 9.65, besideItem(s, robe)); s.tip(DIAMOND, 22.15, 23.55, besideItem(s, diamond, 46, -60))
  open(s, PRICE, [{ at: 2.5, x: 4, y: 91, w: 463, h: 87 }, { at: 4.700, x: 4, y: 589, w: 463, h: 157 }], [2.45, 7])
  open(s, CRAFT, [{ at: 9.6, x: 10, y: 540, w: 450, h: 224 }, { at: 11.900, x: 10, y: 1046, w: 450, h: 272 }], [9.55, 14.2])
  open(s, UNID, [{ at: 23.5, y: 150, h: 50 }, { at: 25.2, y: 211, h: 359 }], [23.45, 28.1])
  prices(s, 16.6, 21.2)
  s.keys([CTRL, 'G'], 2.35, under(s, 190)); s.keys([CTRL, 'Alt', 'C'], 9.45, under(s, 270)); s.keys(['Your key'], 16.3, under(s, 170)); s.keys([CTRL, 'G'], 23.35, under(s, 190))
  s.pointer([[0, s.by([720, 560], [360, 600], [560, 700])], [1.3, s.on(...boots), 1.1], [8.2, s.on(...robe), 0.8], [15.5, s.on(330, 330), 1], [22.1, s.on(...diamond), 0.8]], [], [[14.8, 21.4]])
  return { length: 28.8, steps: [0, 7.2, 14.4, 21.4], still: [4.2, 13.4, 20.5, 26.8] }
}

function price(s) {
  s.look([[0, ...s.by([525, 346, 1.5], [515, 346, 1.5], [383, 495, 2])]])
  s.cell(...cells.boots, 0.9, 99); s.tip(BOOTS, 1, 2.35, besideItem(s, boots, 46, -150))
  // One more mod is ticked and the app sorts what it has; then a listing is opened
  const w = open(s, { ...PRICE, pages: [...PRICE.pages, { src: 'app-price-tick', h: 1058, from: 6.15 }, { src: 'app-price-open', y: 758, h: 493, from: 13.5 }] }, [{ at: 2.25, x: 4, y: 91, w: 463, h: 87 }, { at: 4.8, x: 16, y: 285, w: 440, h: 305 }, { at: 7, x: 10, y: 596, w: 451, h: 47 }, { at: 9.6, x: 4, y: 650, w: 463, h: 203 }, { at: 13.5, x: 4, y: 759, w: 463, h: 351 }], [2.2, 18.2])
  s.keys([CTRL, 'G'], 2.1, under(s, 190))
  s.pointer([[0, s.by([120, 640], [90, 640], [600, 300])], [0.95, s.on(...boots), 0.8], [5.9, w.point(40, 489), 0.9], [13.3, w.point(202, 782), 0.9], [15, w.point(404, 868), 0.7]], [6.1, 13.45])
  return { length: 18.4, steps: [0, 4.8, 9.6, 13.4], still: [4.2, 9, 12.4, 17] }
}

function craft(s) {
  s.look([[0, ...s.by([425, 278, 1.5], [438, 278, 1.5], [313, 408, 2])]])
  s.cell(...cells.robe, 0.9, 99); s.tip(ROBE, 1, 2.45, besideItem(s, robe, 66, -130))
  const w = open(s, { ...CRAFT, pages: [...CRAFT.pages, { src: 'app-craft-open', y: 1018, h: 602, from: 10.9 }] }, [{ at: 2.35, x: 10, y: 540, w: 450, h: 224 }, { at: 6.2, x: 10, y: 1046, w: 450, h: 272 }, { at: 10.9, x: 10, y: 1122, w: 450, h: 166 }, { at: 15, x: 10, y: 1293, w: 450, h: 128 }], [2.3, 19.4])
  s.keys([CTRL, 'Alt', 'C'], 2.2, under(s, 270))
  s.pointer([[0, s.by([120, 640], [90, 640], [600, 300])], [0.95, s.on(...robe), 0.8], [10.5, w.point(440, 1084), 0.9]], [10.7])
  return { length: 19.6, steps: [0, 6.2, 10.6, 15], still: [5.4, 9.6, 14, 18] }
}

function make(s) {
  s.look([[0, ...s.by([425, 278, 1.5], [438, 278, 1.5], [313, 408, 2])]]); s.cell(...cells.robe, -1, 99)
  const w = s.app(box[s.shape], 'head-make', 99, [{ src: 'app-make-1', h: 642, fold: { y: 467, by: 44, at: 1.75 }, to: 4.6 }, { src: 'app-make-2', h: 642, from: 4.4, to: 8.9 }, { src: 'app-make-3', h: 642, from: 8.7 }],
    [{ at: 0, y: 330, h: 180, mark: false }, { at: 1.9, x: 21, y: 431, w: 429, h: 78, d: 0.5 }, { at: 4.500, x: 11, y: 225, w: 449, h: 214 }, { at: 8.8, x: 11, y: 3, w: 449, h: 175 }, { at: 12.8, x: 38, y: 455, w: 130, h: 46 }], [0, 17.2])
  s.pointer([[0, s.on(300, 330)], [1.6, w.point(236, 449), 0.9], [4.1, w.point(224, 485), 0.8], [5.7, w.point(300, 306), 0.9], [8.2, w.point(180, 421), 1], [10, w.point(347, 142), 1], [14.2, w.point(103, 478), 1.1]], [1.7, 4.2, 8.4, 14.6])
  return { length: 17.4, steps: [0, 4.4, 8.7, 12.8], still: [3.6, 7.4, 12, 14.2] }
}

function stash(s) {
  const tab = s.by([452, 262, 1.42], [330, 268, 1.45], [212, 290, 1.66]), a = s.by([330, 188, 2], [330, 188, 2], [126, 172, 2.8]), b = s.by([305, 181, 2.1], [305, 181, 2.1], [126, 175, 2.6]), c = s.by([452, 262, 1.42], [330, 268, 1.45], [212, 290, 1.66])
  s.shot('stash-gear', [[14.2, 99]]); const u = s.image(s.pic, 'stash-uniques', 'layer', 544, 540); s.each((t) => { u.style.opacity = during(t, 14.2, 99, 0.35) })
  s.look([[0, ...tab], [6.200, ...a, 1.8], [10.4, ...b, 1.3], [14.9, ...c, 1.1]])
  prices(s, 2.300, 14.3)
  const at = 16.2; for (const [x, y, n, d, i] of [[59, 188, '96', 1, 0], [146, 232, '3.4', 1, 1], [44, 232, '5.1', 1, 2], [410, 582, '2.2', 1, 3], [497, 538, '14', 0, 4]]) s.label(x * 0.8, y * 0.8, 'under', `~${cost(n, d)}`, at + i * 0.14)
  s.label(20, 20, 'note', `<span class="sum">Uniques ~${cost('107', 1)}</span>`, at + 0.9)
  s.keys(['Your key'], 1.9, s.by([850, 560], [660, 560], [276, 760])); s.keys(['Your key'], 15.9, s.by([850, 560], [660, 560], [276, 760]))
  return { length: 20.4, steps: [0, 5, 9.6, 14.2], still: [4.6, 8, 13, 19] }
}

function loot(s) {
  s.look([[0, ...s.by([547, 313, 1.15], [547, 313, 1.15], [330, 268, 1.5])]])
  // [x, y, name, price below the limit]
  const drops = s.by(0, 0, 1) ? [[330, 72, 'Scroll of Wisdom', 1], [208, 98, 'Transmutation Shard', 1], [404, 126, 'Orb of Augmentation', 1], [300, 160, 'Divine Orb', 0], [470, 172, 'Regal Shard', 1], [176, 196, 'Exalted Orb', 0], [398, 210, 'Scroll of Wisdom', 1], [262, 246, 'Orb of Transmutation', 1]]
    : [[286, 46, 'Scroll of Wisdom', 1], [420, 74, 'Orb of Augmentation', 1], [264, 104, 'Transmutation Shard', 1], [408, 140, 'Regal Shard', 1], [246, 172, 'Orb of Transmutation', 1], [330, 226, 'Divine Orb', 0], [232, 282, 'Scroll of Wisdom', 1], [420, 298, 'Exalted Orb', 0], [300, 340, 'Orb of Transmutation', 1], [214, 392, 'Regal Shard', 1], [396, 402, 'Scroll of Wisdom', 1], [290, 452, 'Chaos Orb', 0]]
  const beam = add(s.pic, 'beam'), bx = drops.find((d) => d[2] === 'Divine Orb'); beam.style.left = `${bx[0]}px`; beam.style.top = `${bx[1]}px`
  s.each((t) => { const p = part(t, 9.6, 10.3); beam.style.opacity = p; beam.style.transform = `translate(-50%,-100%) scaleY(${out(p).toFixed(3)})` })
  const waves = [0, 1, 2].map(() => { const e = add(s.pic, 'wave'); e.style.left = `${bx[0]}px`; e.style.top = `${bx[1]}px`; return e })
  s.each((t) => waves.forEach((e, i) => { const p = t < 13.6 ? 0 : ((t - 13.6 + i * 0.5) % 1.5) / 1.5; e.style.opacity = p ? 0.8 * (1 - p) : 0; e.style.transform = `translate(-50%,-50%) scale(${(0.35 + 1.5 * p).toFixed(3)})` }))
  drops.forEach(([x, y, name, cheap], i) => {
    const e = add(s.pic, 'drop', name); e.style.left = `${x}px`; e.style.top = `${y}px`; const at = 0.25 + i * 0.09, gone = 5.7 + i * 0.07, big = name === 'Divine Orb'
    s.each((t) => {
      const p = out(part(t, at, at + 0.3)), g = cheap ? inOut(part(t, gone, gone + 0.4)) : 0, h = big ? out(part(t, 9.4, 9.9)) : 0
      e.style.opacity = Math.min(p, 1 - g); e.style.transform = `translate(-50%,-50%) translateY(${(-16 * (1 - p) - 14 * g).toFixed(1)}px) scale(${(1 + 0.42 * h).toFixed(3)})`; e.classList.toggle('hot', h > 0.05)
    })
  })
  const w = s.app(box[s.shape], 'head-loot', 56, [{ src: 'app-loot-1', h: 578, to: 9 }, { src: 'app-loot-2', h: 554, from: 8.8 }],
    [{ at: 3.4, y: 0, h: 300, mark: false }, { at: 4.8, y: 204, h: 38 }, { at: 8.8, x: 20, y: 385, w: 428, h: 153 }, { at: 12.9, x: 20, y: 233, w: 428, h: 80 }], [3.4, 17])
  s.pointer([[0, s.on(...s.by([150, 470], [170, 500], [160, 250]))], [5.2, w.point(268, 223), 1], [9.2, w.point(170, 407), 0.8], [13.3, w.point(422, 254), 0.8]], [5.4, 9.4, 13.500])
  return { length: 17.2, steps: [0, 3.4, 8.700, 12.9], still: [2.4, 7.8, 12, 15.3] }
}

/** Places on the battlefield: the corners, where the label stands, how many go there and their card. */
const Z = 1280 / 1035
const PLACES = [
  { c: 1, n: 10, card: 3, at: [264, 253], p: [[231, 193], [323, 247], [350, 274], [305, 317], [183, 230]] },
  { c: 2, n: 27, card: 1, at: [425, 372], p: [[388, 306], [508, 401], [463, 437], [343, 349]] },
  { c: 3, n: 40, card: 0, at: [585, 470], p: [[545, 429], [667, 505], [620, 553], [499, 464]] },
  { c: 4, n: 18, card: 2, at: [183, 318], p: [[146, 255], [268, 347], [218, 379], [100, 291]] },
]
const CARD = (i) => ({ x: 1.6 + 66.4 * i, y: 663, w: 63.500, h: 54 })
const face = (i, w = 44) => { const c = CARD(i), k = w / c.w; return `<span class="look" style="width:${w}px;height:${(w * 0.62).toFixed(1)}px;background:url(img/battlefield.webp) ${(-c.x * k).toFixed(1)}px ${(-(c.y + 2) * k).toFixed(1)}px / ${(1280 * k).toFixed(1)}px auto"></span>` }
/** The four cards in the order they are placed: when each is picked up and put down, its troops in the picture, and their power. */
const MOVES = [
  { i: 2, from: 5.7, to: 6.350, power: 505, src: 'troops-40', x: 489, y: 398, w: 311, h: 244 },
  { i: 1, from: 6.900, to: 7.500, power: 341, src: 'troops-27', x: 333, y: 296, w: 286, h: 232 },
  { i: 3, from: 8.050, to: 8.650, power: 227, src: 'troops-18', x: 92, y: 242, w: 297, h: 229 },
  { i: 0, from: 9.200, to: 9.800, power: 127, src: 'troops-10', x: 168, y: 180, w: 315, h: 232 },
]
const COLOR = ['', '#f0c24b', '#62c3ee', '#97d86a', '#f7935a']

function army(s) {
  s.look(s.shape === 'tall' ? [[0, 300, 360, 1.25], [6.4, 500, 360, 1.25, 0.7], [7.450, 330, 360, 1.25, 0.9], [12.200, 800, 360, 1.25, 1.3]] : s.shape === 'mid' ? [[0, 480, 360, 1], [11.400, 584, 360, 1, 1.3]] : [[0, 640, 360, 1]])
  const troops = MOVES.map(({ i, to, src, x, y, w, h }) => { const e = s.image(s.pic, src, 'troops', w, h); Object.assign(e.style, { left: `${x * Z}px`, top: `${y * Z}px`, width: `${w * 0.8}px`, height: `${h * 0.8}px` }); return { e, i, at: to } })
  const svg = add(s.pic, 'field', `<svg viewBox="0 0 1035 582">${PLACES.map((q) => `<polygon points="${q.p.join(' ')}" class="empty"/><polygon points="${q.p.join(' ')}" class="mine" fill="${COLOR[q.c]}" stroke="${COLOR[q.c]}"/>`).join('')}</svg>`), shapes = [...svg.querySelectorAll('.mine')]
  const when = (i) => 2.35 + i * 0.16, put = (i) => MOVES.find((m) => m.i === i).to
  PLACES.forEach((q, i) => {
    const c = CARD(q.card), a = s.label(q.at[0] * Z, q.at[1] * Z, `spot c${q.c}`, `<i>${q.c}</i>${face(q.card)}<span><b>×${q.n}</b></span>`, when(i), put(i) + 0.2), b = s.label(c.x, c.y, `slot c${q.c}`, `<i>${q.c}</i>`, when(i) + 0.08)
    a.style.fontSize = '13px'; b.style.fontSize = '12px'; b.style.width = `${c.w}px`; b.style.height = `${c.h}px`
    s.each((t) => { const p = part(t, when(i), when(i) + 0.3), d = part(t, put(i), put(i) + 0.3), glow = during(t, 4.500 + i * 0.32, 5.2 + i * 0.32, 0.25); shapes[i].style.opacity = (p * (1 - 0.65 * d)).toFixed(2); shapes[i].style.fillOpacity = (0.2 + 0.4 * glow) * (1 - d); b.style.filter = d ? `opacity(${1 - 0.5 * d})` : ''; b.style.boxShadow = glow ? `0 0 ${22 * glow}px ${4 * glow}px ${COLOR[q.c]}` : '' })
  })
  s.each((t) => { for (const { e, at } of troops) { const p = part(t, at, at + 0.35); e.style.opacity = p; e.style.filter = p && t < at + 1.1 ? `brightness(${(1 + 1.8 * (1 - part(t, at, at + 1.1))).toFixed(2)})` : '' } })
  // The power of both sides, as the game shows it
  const mine = add(s.pic, 'power', '0'), foe = add(s.pic, 'power', '1,109'), bar = add(s.pic, 'might'); mine.style.left = `${468 * Z}px`; foe.style.left = `${567 * Z}px`
  s.each((t) => { const v = Math.round(MOVES.reduce((sum, m) => sum + m.power * inOut(part(t, m.to, m.to + 0.45)), 0)); mine.textContent = v.toLocaleString('en'); bar.style.transform = `scaleX(${(v / (v + 1109)).toFixed(4)})` })
  // The card that is carried to its place
  for (const { i, from: a, to: b } of MOVES) { const q = PLACES[i], c = CARD(q.card), e = add(s.pic, 'carry', face(q.card, 63.500)); s.each((t) => { const p = inOut(part(t, a, b)); e.style.opacity = t > a && t < b ? 1 : 0; e.style.transform = `translate(${mix(c.x, q.at[0] * Z - 32, p).toFixed(1)}px,${mix(c.y, q.at[1] * Z - 20, p).toFixed(1)}px)` }) }
  const rates = s.label(s.by(22, 126, 62), s.by(22, 22, 40), 'army', `<div class="rates"><div class="powers"><span>You <b>1,200</b></span><small>Power</small><span><b>1,109</b> Enemy</span></div><div class="bar"><i style="width:75%"></i></div><div class="three"><span class="win"><b>~75%</b>win</span><span><b>~45%</b>troops lost</span><span class="lose"><b>~25%</b>lose</span></div></div><small class="proto">Prototype, it can be wrong · estimated</small>`, 10.5); rates.style.width = '262px'; rates.style.fontSize = '14px'
  const kill = s.label(740 * Z, 392 * Z, 'spot kill', '<span>Kill these first: win <b>~95%</b></span>', 11.500), ring = add(s.pic, 'field', '<svg viewBox="0 0 1035 582"><polygon points="700,300 842,396 800,440 652,338" fill="#d0604f" fill-opacity=".16" stroke="#ff8a75" stroke-width="2.200" stroke-linejoin="round"/></svg>')
  kill.style.fontSize = '14px'; s.each((t) => { ring.style.opacity = part(t, 11.500, 11.800) })
  s.keys(['Your key'], 1.9, s.by([560, 560], [76, 536], [276, 90]))
  const card = (i) => { const c = CARD(PLACES[i].card); return s.on(c.x + 32, c.y + 26) }, spot = (i) => s.on(PLACES[i].at[0] * Z, PLACES[i].at[1] * Z)
  s.pointer([[0, s.on(...s.by([760, 600], [760, 600], [420, 610]))], ...MOVES.flatMap(({ i, from, to }, n) => [[from - 0.08, card(i), n ? 0.45 : 0.9], [to, spot(i), to - from]]), [10.900, s.on(...s.by([820, 560], [820, 560], [520, 590])), 0.9]], MOVES.flatMap(({ from, to }) => [from, to]))
  return { length: 15.8, steps: [0, 4.400, 10.300], still: [3.800, 5.500, 13.600] }
}

function guide(s) {
  s.look([[0, ...s.by([640, 360, 1.1], [560, 380, 1.05], [520, 360, 1.3])], [16, ...s.by([700, 340, 1.25], [660, 350, 1.2], [600, 350, 1.4]), 16]])
  const dark = add(s.pic, 'night'); s.each((t) => { dark.style.opacity = 0.93 * during(t, 12.5, 16.4, 0.5) })
  const at = s.by({ x: 760, y: 40, w: 470, h: 621 }, { x: 440, y: 36, w: 486, h: 643 }, { x: 90, y: 90, w: 540, h: 714 }), small = { ...at, h: Math.round((at.w / 300) * 286) }
  s.app(at, '', 0, [{ src: 'guide-1', h: 396.5 }], [{ at: 0.7, x: 4, y: 94, w: 292, h: 172, d: 0.6 }, { at: 4.400, x: 4, y: 41, w: 292, h: 50, d: 0.4 }, { at: 8.400, x: 4, y: 298, w: 292, h: 95, d: 0.4 }], [0.6, 12.500], 300)
  s.app(small, '', 0, [{ src: 'guide-2', h: 286 }], [{ at: 12.800, x: 4, y: 40, w: 292, h: 33, d: 0.6 }], [12.700, 16.500], 300)
  return { length: 16.6, steps: [0, 4.300, 8.300, 12.4], still: [3.4, 7.2, 11.4, 15.2] }
}

export const scenes = { hero, price, craft, make, stash, loot, army, guide }
