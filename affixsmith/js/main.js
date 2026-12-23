import { LINES, PIECES, VERSION } from './code.js'
import { flow } from './flow.js'
import { scenes } from './scenes.js'
import { start } from './stage.js'

const $ = (q, of = document) => of.querySelector(q), $$ = (q, of = document) => [...of.querySelectorAll(q)]
const REPO = 'https://github.com/ThirstyFishX/affixsmith'
const safe = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// The question on the plate of the first stage
const hero = $('[data-scene="hero"]'), plate = $('.plate span'), ASK = ["What's it worth?", 'How do I make one?', "What's in this tab?", 'Which Unique is this?']
hero.addEventListener('step', (e) => { plate.classList.add('off'); setTimeout(() => { plate.textContent = ASK[e.detail]; plate.classList.remove('off') }, 180) })

start(scenes)
document.fonts.load('500 25px "JetBrains Mono"').catch(() => {}).finally(() => flow($('#flow'), hero))

// Other downloads
const more = $('.more'), files = $('#files')
const show = (on) => { files.hidden = !on; more.setAttribute('aria-expanded', on) }
more.addEventListener('click', () => show(files.hidden))
addEventListener('click', (e) => { if (!files.hidden && !e.target.closest('.split')) show(false) })
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !files.hidden) { show(false); more.focus() } })

// On a phone or a tablet: the link goes to the PC, with the phone's own share menu
const ua = navigator.userAgent
if (/Android|iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)) {
  document.documentElement.classList.add('phone')
  $('.last a.ingot').classList.replace('ingot', 'iron')
  for (const b of $$('.send')) b.addEventListener('click', async () => {
    const url = document.querySelector('link[rel="canonical"]').href, say = (t) => { b.lastElementChild.textContent = t; setTimeout(() => { b.lastElementChild.textContent = 'Send it to your PC' }, 2500) }
    try { if (navigator.share) await navigator.share({ title: 'Affixsmith', url }); else { await navigator.clipboard.writeText(url); say('Link copied') } } catch (e) { if (e.name !== 'AbortError') say('Open this page on your PC') }
  })
}

// A line of code between two parts of the page
for (const s of $$('.seam')) { const line = safe(LINES.slice(2, 14).join('      ')); s.innerHTML = `<div>${line}      ${line}      </div>` }

// Pieces of the source, to read here
const paint = (line) => {
  if (/^\s*(\/\*\*|\*|\/\/)/.test(line)) return `<span class="tc">${safe(line)}</span>`
  return safe(line).replace(/('(?:[^'\\]|\\.)*'|`[^`]*`)|\b(const|let|export|type|interface|function|return|new|if|throw|async|await|for|of|import|from|true|false|null)\b|\b(\d[\d_]*|0x[\da-f]+)\b/g, (m, str, word, num) => `<span class="${str ? 'ts' : word ? 'tk' : 'tn'}">${str || word || num}</span>`)
}
const NOTE = ['Every request goes through this list. Anything else is refused.', 'The only file that can press something in the game.', 'No request carries cookies, and no redirect is followed on its own.']
const tabs = $$('.tabs button'), code = $('#code'), link = $('#code-link'), note = $('#code-note')
function read(i) {
  const { file, from, then, mark } = PIECES[i], lit = (n) => mark.some(([a, b]) => n >= a && n <= b), end = (p) => p.from + p.lines.length - 1
  const rows = (p) => p.lines.map((l, k) => `<span class="row${lit(p.from + k) ? ' hit' : ''}"><span class="ln">${p.from + k}</span><span>${paint(l) || ' '}</span></span>`).join('')
  tabs.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1 })
  code.innerHTML = rows(PIECES[i]) + (then ? `<span class="row"><span class="ln">…</span><span></span></span>${rows(then)}` : '')
  code.parentElement.scrollTo(0, 0); link.textContent = file; link.href = `${REPO}/blob/${VERSION}/${file}#L${from}-L${end(then ?? PIECES[i])}`; note.textContent = NOTE[i]
}
tabs.forEach((b, i) => {
  b.addEventListener('click', () => read(i))
  b.addEventListener('keydown', (e) => { const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1; if (tabs[to]) { read(to); tabs[to].focus() } })
})
read(0)

const copy = $('.copy')
copy.addEventListener('click', async () => {
  const pre = $('.shell pre')
  try { await navigator.clipboard.writeText(pre.innerText.trim()); copy.textContent = 'Copied' } catch { getSelection().selectAllChildren(pre); copy.textContent = 'Press Ctrl+C' }
  setTimeout(() => { copy.textContent = 'Copy' }, 2000)
})
