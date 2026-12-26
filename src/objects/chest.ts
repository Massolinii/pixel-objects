import { BASE, Element, define, draw, lit, modelOf, outline, paint, picture, shaded } from './pixels'

const COLORS = {
  K: 'var(--px-line)', M: 'var(--main)', L: lit('var(--main)'), D: shaded('var(--main)'), Y: 'var(--px-yellow)', O: 'var(--px-wood-shade)',
  W: 'var(--px-paper)', I: 'var(--px-paper-shade)', R: 'var(--px-accent)', C: 'var(--px-accent-light)', X: 'color-mix(in oklab, var(--main) 35%, var(--px-ink))',
}
const times = (count: number, row: string) => Array<string>(count).fill(row)

/** The models, closed and open. Both stand on the same ground. */
export const CHESTS = {
  chest: {
    color: 'var(--px-wood)',
    closed: [
      '..LLLLLLLLLLLLLLLL..', '.LMMMMMMMMMMMMMMMMD.', ...times(3, 'LMMMMMMMMMMMMMMMMMMD'), 'YYYYYYYYYYYYYYYYYYYY', 'KKKKKKKKYYYYKKKKKKKK', 'LMMMMMMMYKKYMMMMMMMD', 'LMMMMMMMYYYYMMMMMMMD',
      ...times(3, 'LMMMMMMMMMMMMMMMMMMD'), 'YYYYYYYYYYYYYYYYYYYY', 'DDDDDDDDDDDDDDDDDDDD',
    ],
    open: [
      '..MMMMMMMMMMMMMMMM..', '.MXXXXXXXXXXXXXXXXM.', ...times(3, 'MXXXXXXXXXXXXXXXXXXM'), 'YYYYYYYYYYYYYYYYYYYY', 'KKKKKKYYKKKKKYYKKKKK', 'KKKYYYYWYYYYYYYYYKKK', 'KYYYWYYYYYYWYYYYWYYK', 'YYYYYYYYYYYYYYYYYYYY', 'LMMMMMMMYKKYMMMMMMMD', 'LMMMMMMMYYYYMMMMMMMD',
      ...times(3, 'LMMMMMMMMMMMMMMMMMMD'), 'YYYYYYYYYYYYYYYYYYYY', 'DDDDDDDDDDDDDDDDDDDD',
    ],
  },
  parcel: {
    color: 'color-mix(in oklab, var(--px-wood-light) 75%, var(--px-yellow))',
    closed: [
      '.LLLLLLLLRRLLLLLLLL.', ...times(3, 'LMMMMMMMMRRMMMMMMMMD'), 'DDDDDDDDDRRDDDDDDDDD', 'LMMMMMMMMRRMMMMMMMMD', 'LMMMMMMMMRRMMMMMMMMD', ...times(2, 'LMMMMMMMMMMMMMMMMMMD'), 'LMMMMMMMMMMWWWWWWMMD', 'LMMMMMMMMMMWIIIWWMMD', 'LMMMMMMMMMMWWWWWWMMD', 'LMMMMMMMMMMMMMMMMMMD', 'DDDDDDDDDDDDDDDDDDDD',
    ],
    open: [
      '.....CC......CC.....', '....CCCC....CCCC....', '....CWCCCCCCCCCR....', 'LL..CCCCCCCCCCCR..MM', 'LMLL.CCCCCCCCCR.MMMD', '.LMMLLCCCCCCCRMMMMD.', '..LMMMXCCCCCRXMMMD..', '...XXXXXCCCRXXXXX...', 'LLLLLLLLLLLLLLLLLLLL', ...times(2, 'LMMMMMMMMMMMMMMMMMMD'), 'LMMMMMMMMMMWWWWWWMMD', 'LMMMMMMMMMMWIIIWWMMD', 'LMMMMMMMMMMWWWWWWMMD', 'LMMMMMMMMMMMMMMMMMMD', 'DDDDDDDDDDDDDDDDDDDD',
    ],
  },
  letter: {
    color: 'var(--px-accent)',
    closed: [
      'WWWWWWWWWWWWWWWWWWWW', 'WIWWWWWWWWWWWWWWWWIW', 'WWIIWWWWWWWWWWWWIIWW', 'WWWWIIWWWWWWWWIIWWWW', 'WWWWWWIIWWWWIIWWWWWW', 'WWWWWWWWMMMMWWWWWWWW', 'WWWWWWWMMLMMMWWWWWWW', 'WWWWWWWMLMMMDWWWWWWW', 'WWWWWWWMMMMDDWWWWWWW', 'WWWWWWIIMMDDIIWWWWWW', 'WWWWIIWWWWWWWWIIWWWW', 'WWIIWWWWWWWWWWWWIIWW', 'IIIIIIIIIIIIIIIIIIII',
    ],
    open: [
      '........IIII........', '......IIIIIIII......', '....IIIIIIIIIIII....', '..WWWWWWWWWWWWWWWW..', 'IIWIIIIIIIIIIIIIIWII', 'IIWWWWWWWWWWWWWWWWII', 'WIWIIIIIIIIIIIWWWWIW', 'WWIWWWWWWWWWWWWWWIWW', 'WWWIIIIIIIIIIWWWIWWW', 'WWWWIIWWWWWWWWIIWWWW', 'WWWWWWIIWWWWIIWWWWWW', 'WWWWWWWWIIIIWWWWWWWW', 'WWWWWWIIWWWWIIWWWWWW', 'WWWWIIWWWWWWWWIIWWWW', 'WWIIWWWWWWWWWWWWIIWW', 'IIIIIIIIIIIIIIIIIIII',
    ],
  },
}
const TALL = 19
const drawn = (rows: string[]) => { const all = outline(rows); return draw(all, COLORS, 0, TALL - all.length) }
const MARK = picture(7, 7, '<path fill="currentColor" d="M0 3h7v1H0z"/><path class="up" fill="currentColor" d="M3 0h1v7H3z"/>')

const STYLE = `${BASE}
  :host { display: block; }
  section {
    margin: var(--px, 4px); background: var(--px-paper);
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow);
  }
  .title { margin: 0; font: inherit; }
  button { display: flex; align-items: center; gap: calc(3*var(--px, 4px)); box-sizing: border-box; width: 100%; padding: calc(2*var(--px, 4px)) calc(4*var(--px, 4px)) calc(2*var(--px, 4px)) calc(3*var(--px, 4px)); text-align: start; }
  .art { flex: none; }
  .heading { flex: 1; min-width: 0; font: 500 24px/1.15 var(--px-title-font); font-variant-ligatures: none; overflow-wrap: anywhere; }
  .open, :host([open]) .closed, :host([open]) .up { display: none; }
  :host([open]) .open { display: block; }
  button:hover .art svg { translate: 0 calc(-1*var(--px, 4px)); }
  button:active .art svg { translate: none; }
  button:focus-visible { outline-offset: calc(-2*var(--px, 4px)); }
  .jump svg { animation: jump .24s steps(4); }
  .body { padding: calc(4*var(--px, 4px)); border-top: var(--px, 4px) solid var(--px-paper-shade); }
  @keyframes jump { 40% { translate: 0 calc(-3*var(--px, 4px)); } }
  @media (prefers-reduced-motion: reduce) { svg { animation: none !important; } }
`

/**
 * <px-chest heading="What is inside?">Your words</px-chest>
 * Something to open when it is needed: an answer, the details, a surprise. `open` starts it that way, and it sends a `change` event.
 * Chests with the same `name` open one at a time. What is inside is found by the search of the browser too, that opens it.
 * `model` is chest, parcel or letter, and `color` is for it, or for the seal of the letter. `level` is the level of its heading, 3 if you don't say.
 */
export class PxChest extends Element {
  static observedAttributes = ['open', 'heading', 'level', 'model', 'color']

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true })
    root.innerHTML = `<style>${STYLE}</style><section><div class="title" role="heading"><button type="button" aria-controls="inside"><span class="art"></span><span class="heading"></span>${MARK}</button></div>
      <div id="inside"><div class="body"><slot></slot></div></div></section>`
    const turn = (open: boolean) => {
      this.open = open
      this.dispatchEvent(new Event('change', { bubbles: true }))
    }
    root.querySelector('button')!.addEventListener('click', () => turn(!this.open))
    root.querySelector('#inside')!.addEventListener('beforematch', () => turn(true))
  }

  get open() { return this.hasAttribute('open') }
  set open(open) { this.toggleAttribute('open', Boolean(open)) }

  private ready = false

  connectedCallback() {
    this.update()
    this.ready = true
  }
  attributeChangedCallback(attribute: string, before: string | null, now: string | null) {
    // How it starts is not a change.
    if (!this.ready) return
    this.update()
    if (attribute !== 'open' || (before === null) === (now === null)) return
    const art = this.shadowRoot!.querySelector('.art')!, name = this.getAttribute('name')
    art.classList.remove('jump')
    requestAnimationFrame(() => art.classList.add('jump'))
    if (this.open && name) (this.getRootNode() as Document).querySelectorAll<PxChest>(this.localName).forEach(other => { if (other !== this && other.getAttribute('name') === name) other.open = false })
  }

  private update() {
    const root = this.shadowRoot!, art = root.querySelector<HTMLElement>('.art')!, model = modelOf(this, CHESTS), { color, closed, open } = CHESTS[model]
    if (art.dataset.model !== model) art.innerHTML = picture(22, TALL, `<g class="closed">${drawn(closed)}</g><g class="open">${drawn(open)}</g>`)
    art.dataset.model = model
    paint(art, '--main', this.getAttribute('color') || color)
    root.querySelector('.heading')!.textContent = this.getAttribute('heading')
    root.querySelector('.title')!.ariaLevel = this.getAttribute('level') ?? '3'
    root.querySelector('button')!.ariaExpanded = String(this.open)
    const inside = root.querySelector('#inside')!
    if (this.open) inside.removeAttribute('hidden')
    else inside.setAttribute('hidden', 'until-found')
  }
}
define('px-chest', PxChest)
