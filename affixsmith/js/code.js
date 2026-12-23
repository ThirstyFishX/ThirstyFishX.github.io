// Lines of Affixsmith's own source code, version 0.30.3 (MIT), exactly as they are there.
export const VERSION = 'v0.30.3'
export const LINES = [
 "export function sameUnit(ex: number, among: number[], divine: number | null): string {",
 "return live.length >= max ? { why: 'long', until: live[live.length - max]! + sec * 1000 } : null",
 "const range = arr(m?.mods?.[0]?.magnitudes).flatMap((g: Any) => span(String(g?.min ?? ''), String(g?.max ?? '')))",
 "const drop = (a: After) => { if (a === 'gone') hide(); else if (a) { old ||= a.old; d.onTaken(a.gone) } }",
 "const CATALYST_TAG: Record<string, string> = { 'Armour, Evasion and Energy Shield': 'defences' }",
 "const hits = affixes(item).filter((m) => !m.fractured && m.def?.g.some((g) => from.some((f) => RES[f] === g)))",
 "const more = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0",
 "if (item.quality && !props.some((p) => p.startsWith('Quality'))) props.unshift(`Quality: +${item.quality.value}%`)",
 "export const groupsOf = (mods: ItemMod[]): Set<string> => new Set(mods.flatMap((m) => m.def?.g ?? []))",
 "for (let j = i + 1; h && j < rest.length && rest[j] && !SEP.test(rest[j]!) && !/^[{(]/.test(rest[j]!); j++) block.push(rest[j]!)",
 "if (gem) return gem.level === null ? null : 'gem' // a support gem has no level, and none of this works on it",
 "const sure = !mine && !guess && (known || !!((s.b || s.p) && taken(g, s, all))), done = sure || mine || guess",
 "export function swap(g: Guide, b: Book, id: string, start: string): Book {",
 "const other = swapped(keys, action), worse = other && why(other), alt = other && !worse && about(other)",
 "type Ops = Map<number, { word?: 'Show' | 'Hide'; drop?: true; add?: string[] }>",
 "export interface Line { kind: string; text: string; league?: boolean; def?: ModDef | null }",
 "export const NON_GEAR: Record<string, string> = { Map: 'Waystone', TowerAugmentation: 'Tablet', Relic: 'Relic' }",
 "export interface Rect { x: number; y: number; width: number; height: number }",
 "function boneOdds(ds: Dataset, item: Item, name: string, omens: ReadonlySet<string>, o: Outcome): Map<ModDef, number> {",
 "if (recipe.id === 'theme' && locked) return [{ recipe, blocked: `item ${locked}`, actions: list.map((x) => x.a) }]",
 "const bases = base === null ? 0 : 1 / Math.max(1e-12, 1 - b[0]!), runs = base === null ? 1 : bases",
 "const n = Math.round((from + way * step) / o.unit) * o.unit, low = o.min ?? (from < 0 ? -Infinity : 0)",
 "const taken = groupsOf(affixes(item).filter((m) => m !== mod)), free = (m: ModDef) => !m.g.some((g) => taken.has(g))",
 "for (const [n, i] of pool.guaranteed) if (fits(n)) via.set(def(i), [...(via.get(def(i)) ?? []), n])",
 "add(en[0]!.toUpperCase() + en.slice(1), make(/ /.test(en) ? capital : title))",
 "export interface GuideArea { id: string; n: string; act: number; l: number; town?: 1; skip?: 1; x?: 1; s: GuideStep[] }",
 "const memo = <V>(all: WeakMap<Dataset, Map<string, V>>, ds: Dataset, key: string, make: () => V): V => {",
 "for (let i = 0; i < g.length; i++) g[i] = Math.max(0, (g[i]! - ground) / (white - ground))",
 "function ready(a: Army, other: Army, rules: Rules, enemy: boolean): Side {",
 "export const isPlanKind = (k: unknown): k is PlanKind => k === 'mission' || k === 'army' || k === 'field'",
 "const used = (p: readonly (number | null)[]) => new Set(p.filter((i) => i !== null))",
 "return { placed: gold >= CHECK.least, card: { x: best.x / H, y: best.y / H, w: CARD.w / H, h: CARD.h / H } }",
 "function snap(a: number, len: number, lattice: number[], step: number, size: number): number | null {",
 "if (Math.abs(g.y0 - run[0]!.y0) < Math.abs(run[run.length - 1]!.y0 - run[0]!.y0)) run[run.length - 1] = g",
 "const found = findGear(pic, { ...grid, x, y }, icons, (cx, cy) => full.has(`${cx},${cy}`)).filter((m) => m.names.length)",
 "if (lut && isItemBg(lut[img.data[o]!]!, lut[img.data[o + 1]!]!, lut[b]!)) counts[b]!++",
 "export function distance(a: Uint8Array, b: Uint8Array, mask?: boolean[]): number {",
 "const found = tab.items.length ? readGrid(sameColors(cal, picture, grid), icons) : readAlone(picture, icons, grid)",
 "function background(icons: IconGroup[], seen: IconGroup[]): Uint8Array | null {",
 "const sameRow = Math.abs(b.y0 - bars[i]!.y0) <= 2 && Math.abs(b.y1 - bars[i]!.y1) <= 2"
]
export const PIECES = [
 {
  "file": "src/main/wire.ts",
  "from": 3,
  "note": "",
  "lines": [
   "/**",
   " * The only door of the app to the internet: it only goes to the addresses below, and each one has a ceiling that can't be passed.",
   " * Even if every rule above this one (guard.ts, limits.ts, prices.ts, scout.ts) breaks, a bug can't send a flood of requests.",
   " * No request carries cookies, and redirects aren't followed. The script that builds the data has its own brake in src/data/source.ts.",
   " */",
   "const HOSTS: Record<string, readonly (readonly [max: number, seconds: number])[]> = {",
   "  'www.pathofexile.com': [[10, 10], [30, 60], [62, 300], [560, 3600], [1450, 21_600]],",
   "  'web.poecdn.com': [[20, 60], [40, 600], [80, 3600]],",
   "  'api.poe2scout.com': [[12, 60], [40, 600], [120, 3600]],",
   "  // The first press of the stash key loads the pictures of everything that has a price, about 1300 of them; after that they are on the disk",
   "  'repoe-fork.github.io': [[1800, 60], [3000, 3600]],",
   "  'raw.githubusercontent.com': [[6, 60], [20, 3600]],",
   "  // New versions of the app: a request is the whole setup or the rest of it",
   "  'github.com': [[4, 600], [8, 3600], [20, 86_400]],",
   "  'release-assets.githubusercontent.com': [[4, 600], [8, 3600], [20, 86_400]],",
   "}",
   "/** Of github.com only the files of this project's releases. */",
   "const ONLY: Record<string, string> = { 'github.com': `/${REPO}/releases/download/` }"
  ],
  "mark": [
   [
    9,
    17
   ]
  ]
 },
 {
  "file": "src/main/game-keys.ts",
  "from": 7,
  "note": "",
  "lines": [
   "/**",
   " * The only place where the app sends something to the game. There are two such things, each once per press of the player:",
   " *  - what is missing of the game's copy key, Ctrl+Alt+C, right after the price key: Alt+C if the player holds Ctrl, Ctrl+C if they hold Alt.",
   " *    It can be switched off.",
   " *  - \"/hideout\" in the chat, for the hideout key. That key is empty until the player picks one.",
   " * Ctrl+click buys and moves items. So the app presses Ctrl only for a price key with Alt that the player has picked in the settings, only while",
   " * they hold that Alt and no mouse button, and lets go of it as soon as the game has copied (copy-presses.ts, copy-listener.ts).",
   " * GGG's rule for that (pathofexile.com/developer/docs, \"macros\"): started by hand, one function, one action in the game, and a chat command",
   " * counts as one. So there is no timer, no repeat, no second command and no mouse click (copy-listener.ts calls both).",
   " */"
  ],
  "then": {
   "from": 46,
   "lines": [
    "function sendCopy(make: typeof tap, holds: Holds, shortcutUsesC: boolean): Sent {",
    "  if (foregroundTitle() !== GAME_TITLE) return null",
    "  if (!down(holds === 'ctrl' ? VK.ctrl : VK.alt)) return holds",
    "  if (holds === 'alt' && BUTTONS.some(down)) return 'click'",
    "  const held = new Set(Object.values(VK).filter(down))",
    "  if (shortcutUsesC) held.add(VK.c)",
    "  const list = make(held, holds), sent = list.length && send(list), added = list.find((p) => !p.up && p.vk !== VK.c)",
    "  if (sent && added) ours = added.vk",
    "  if (sent === list.length) return list.filter((p) => p.vk === VK.c).map((p) => (p.up ? 'up' : 'down'))",
    "  letGo()",
    "  return null",
    "}"
   ]
  },
  "mark": [
   [
    47,
    49
   ]
  ]
 },
 {
  "file": "src/main/wire.ts",
  "from": 28,
  "note": "",
  "lines": [
   "export function createWire(d: { fetch: Send; hop?: (url: string, headers: Record<string, string>) => Promise<string>; now: () => number; log: (s: string) => void }): Wire {",
   "  const sent = new Map<string, number[]>(), blown = new Set<string>()",
   "  const pass = (url: string) => {",
   "    const u = new URL(url), rules = HOSTS[u.hostname]",
   "    if (u.protocol !== 'https:' || u.port || u.username || !rules || !u.pathname.startsWith(ONLY[u.hostname] ?? '/')) throw new Error('address not allowed')",
   "    const now = d.now(), list = (sent.get(u.hostname) ?? []).filter((t) => t > now - 86_400_000)",
   "    if (rules.some(([max, s]) => list.filter((t) => t > now - s * 1000).length >= max)) {",
   "      if (!blown.has(u.hostname)) d.log(`request fuse blown: ${u.hostname}`)",
   "      blown.add(u.hostname)",
   "      throw new Error('request fuse')",
   "    }",
   "    blown.delete(u.hostname)",
   "    sent.set(u.hostname, [...list, now])",
   "  }",
   "  const send: Send = async (url, init) => { pass(url); return d.fetch(url, { ...init, credentials: 'omit', redirect: 'error' }) }",
   "  return Object.assign(send, { where: async (url: string, headers: Record<string, string> = {}) => { pass(url); if (!d.hop) throw new Error('address not allowed'); return d.hop(url, headers) } })",
   "}"
  ],
  "mark": [
   [
    42,
    42
   ]
  ]
 }
]
