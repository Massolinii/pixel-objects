import { ICONS, type IconName } from './icon'
import { BASE, Element, define, disc, draw, modelOf, picture } from './pixels'

const INK = { '#': 'var(--px-line)' }
const TURN = picture(12, 12, `<path fill="var(--px-line)" d="M0 0h12v12H0z"/><path fill="var(--px-yellow)" d="M1 1h10v10H1z"/>${draw(['.####..', '#....#.', '#...###', '#....#.', '#......', '.####..'], INK, 3, 3)}`)

const scene = (content: string) => `<svg viewBox="0 0 66 44" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">${content}</svg>`
/** A mountain, or a tree: rows that get wider going down. */
const slope = (x: number, top: number, rows: number, step = 1) => Array.from({ length: rows }, (_, row) => `M${x - 1 - row * step} ${top + row}h${2 + row * 2 * step}v1h-${2 + row * 2 * step}z`).join('')
const tower = (x: number, width: number, height: number, color: string) => `<path fill="${color}" d="M${x} ${44 - height}h${width}v${height}h-${width}z"/><path fill="var(--px-yellow)" d="${
  Array.from({ length: Math.floor((height - 4) / 5) }, (_, floor) => [2, width - 4].filter((_, side) => (x + floor * 3 + side * 5) % 4 !== 0).map(side => `M${x + side} ${47 - height + floor * 5}h2v2h-2z`).join('')).join('')}"/>`

/** The pictures of a card that has none of its own. */
export const POSTCARDS = {
  sunset: scene(`
  <path fill="var(--px-accent-light)" d="M0 0h66v44H0z"/><path fill="var(--px-shine)" d="M30 6h14v2H30zM36 4h10v2H36zM52 13h12v2H52z"/>
  <path fill="var(--px-yellow)" d="${disc(42, 28, 11)}"/>
  <path fill="var(--px-blue)" d="M0 28h66v16H0z"/><path fill="var(--px-yellow)" d="M33 29h18v1H33zM36 32h13v1H36zM38 35h8v1h-8z"/><path fill="var(--px-shine)" d="M54 31h7v1h-7zM24 38h9v1h-9zM50 40h9v1h-9z"/>
  <path fill="var(--px-wood-shade)" d="M0 25h6v-2h14v2h4v3h4v3H0z"/>
  <path fill="var(--px-line)" d="M9 5h6v2h1v4h-1v12H9V11H8V7h1z"/><path fill="var(--px-yellow)" d="M9 7h6v4H9z"/><path fill="var(--px-paper)" d="M10 12h4v11h-4z"/><path fill="var(--px-accent)" d="M10 6h4v1h-4zM10 14h4v3h-4zM10 20h4v3h-4z"/>
  <g transform="translate(-22)"><path fill="var(--px-line)" d="M55 19h1v15h-1zM50 34h12v1h-1v2h-1v1h-8v-1h-1v-2h-1z"/><path fill="var(--px-paper)" d="M54 20v12h-5v-3h1v-3h1v-3h2v-3zM57 23h1v3h1v3h1v3h-3z"/></g>`),
  mountains: scene(`<path fill="var(--px-blue)" d="M0 0h66v44H0z"/><path fill="var(--px-shine)" d="M6 7h12v2H6zM10 5h7v2h-7zM46 12h13v2H46z"/><path fill="var(--px-yellow)" d="${disc(53, 8, 4)}"/>
    <path fill="var(--px-wood-shade)" d="${slope(20, 10, 24)}"/><path fill="var(--px-paper)" d="${slope(20, 10, 6)}M14 16h3v2h-3zM19 16h3v3h-3zM24 16h2v2h-2z"/>
    <path fill="var(--px-wood)" d="${slope(46, 17, 18)}"/><path fill="var(--px-paper)" d="${slope(46, 17, 4)}M42 21h3v2h-3zM47 21h3v1h-3z"/>
    <path fill="var(--px-leaf)" d="M0 32h66v12H0z"/><path fill="var(--px-leaf-shade)" d="${slope(6, 24, 9)}${slope(32, 27, 8)}${slope(39, 24, 10)}${slope(61, 26, 9)}M5 33h2v3H5zM31 35h2v3h-2zM38 34h2v4h-2zM60 35h2v3h-2z"/>`),
  city: scene(`<path fill="color-mix(in oklab, var(--px-ink) 72%, var(--px-blue))" d="M0 0h66v44H0z"/><path fill="var(--px-yellow)" d="${disc(50, 10, 6)}"/><path fill="var(--px-shine)" d="M8 6h1v1H8zM20 11h1v1h-1zM31 5h1v1h-1zM39 13h1v1h-1zM61 20h1v1h-1zM14 17h1v1h-1z"/>
    ${tower(0, 12, 20, 'var(--px-blue)')}${tower(12, 9, 30, 'var(--px-accent)')}${tower(21, 13, 16, 'var(--px-coat-shade)')}${tower(34, 9, 27, 'var(--px-blue)')}${tower(43, 13, 21, 'var(--px-accent)')}${tower(56, 10, 12, 'var(--px-coat-shade)')}<path fill="var(--px-line)" d="M16 9h1v5h-1zM0 43h66v1H0z"/>`),
}
const STAMP = { K: 'var(--px-ink)', W: 'var(--px-paper)', I: 'var(--px-paper-shade)', Y: 'var(--px-yellow)', O: 'var(--px-wood)', C: 'var(--px-accent-light)', R: 'var(--px-accent)', M: 'var(--px-leaf)', L: 'var(--px-ink)' }
const CAT = ['#......#', '##....##', '########', '#.####.#', '########', '###..###', '.######.']
const stamp = (icon: string | null) => picture(16, 18, `<path fill="var(--px-line)" d="M0 0h16v18H0z"/><path fill="var(--px-paper)" d="M1 1h14v16H1z"/><path fill="var(--px-blue)" d="M2 2h12v14H2z"/>${
  icon && Object.hasOwn(ICONS, icon) ? draw(ICONS[icon as IconName].split('/'), STAMP, 8 - Math.ceil(ICONS[icon as IconName].indexOf('/') / 2), 4) : draw(CAT, { '#': 'var(--px-paper)' }, 4, 5)}`)

const STYLE = `${BASE}
  :host { width: calc(72*var(--px, 4px)); max-width: calc(100% - 2*var(--px, 4px)); margin: var(--px, 4px); }
  .card { display: grid; min-height: calc(50*var(--px, 4px)); }
  .side {
    grid-area: 1 / 1; position: relative; min-width: 0; box-sizing: border-box; background: var(--px-paper); text-align: start;
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow);
  }
  [data-side='front'] .back, [data-side='back'] .front { visibility: hidden; }
  .picture { position: absolute; inset: calc(3*var(--px, 4px)); overflow: hidden; }
  .picture > slot > svg { width: 100%; height: 100%; }
  ::slotted([slot='picture']) { display: block; width: 100%; height: 100%; object-fit: cover; }
  .heading { position: absolute; left: calc(6*var(--px, 4px)); bottom: calc(6*var(--px, 4px)); max-width: calc(100% - 26*var(--px, 4px)); box-sizing: border-box; padding: 1px 10px 3px; background: var(--px-paper); box-shadow: 0 0 0 var(--px, 4px) var(--px-line); font: 500 calc(6*var(--px, 4px))/1.1 var(--px-title-font); font-variant-ligatures: none; }
  .heading:empty { display: none; }
  .turn { position: absolute; right: calc(4*var(--px, 4px)); bottom: calc(4*var(--px, 4px)); }
  .front:hover .turn, .turn:hover { translate: 0 calc(-1*var(--px, 4px)); }
  .back { padding: calc(4*var(--px, 4px)) calc(4*var(--px, 4px)) calc(18*var(--px, 4px)); }
  .stamp { float: right; margin: 0 0 calc(2*var(--px, 4px)) calc(3*var(--px, 4px)); }
`

/**
 * <px-postcard heading="Hello!"><p>Your words, on the back.</p></px-postcard>
 * A card that turns over. For your own picture add <img slot="picture" src="…" alt="…">.
 * `model` is sunset, mountains or city, and `stamp` is the name of an icon.
 * Sends a `change` event; `turned` shows the back first. `turn-label` and `back-label` name its buttons for screen readers.
 */
export class PxPostcard extends Element {
  static observedAttributes = ['turned', 'heading', 'turn-label', 'back-label', 'model', 'stamp']

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${STYLE}</style><div class="card">
      <button type="button" class="side front"><span class="picture"><slot name="picture"></slot></span><span class="heading"></span><span class="turn">${TURN}</span><span class="hidden label"></span></button>
      <div class="side back"><span class="stamp"></span><slot></slot><button type="button" class="turn">${TURN}</button></div></div>`
    root.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      this.turned = !this.turned
      this.dispatchEvent(new Event('change', { bubbles: true }))
    }))
  }

  get turned() { return this.hasAttribute('turned') }
  set turned(turned) { this.toggleAttribute('turned', Boolean(turned)) }

  connectedCallback() {
    this.show()
    this.name()
  }
  attributeChangedCallback(name: string) {
    // Before its first side is shown there is nothing to turn.
    if (!this.shadowRoot!.querySelector<HTMLElement>('.card')!.dataset.side) return
    if (name === 'turned') this.turn()
    else this.name()
  }

  private name() {
    const root = this.shadowRoot!
    root.querySelector('.picture slot')!.innerHTML = POSTCARDS[modelOf(this, POSTCARDS)]
    root.querySelector('.stamp')!.innerHTML = stamp(this.getAttribute('stamp'))
    root.querySelector('.heading')!.textContent = this.getAttribute('heading')
    root.querySelector('.label')!.textContent = this.getAttribute('turn-label') ?? 'Turn the card over'
    root.querySelector('.back button')!.setAttribute('aria-label', this.getAttribute('back-label') ?? 'Back to the picture')
  }
  /** Shows the right side. The keyboard stays on the card, on the button of the new side. */
  private show = () => {
    const root = this.shadowRoot!
    const focused = root.activeElement?.localName === 'button'
    root.querySelector<HTMLElement>('.card')!.dataset.side = this.turned ? 'back' : 'front'
    if (focused) root.querySelector<HTMLElement>(this.turned ? '.back button' : '.front')!.focus({ preventScroll: true })
  }
  private turn() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return this.show()
    this.shadowRoot!.querySelector('.card')!.animate({ scale: ['1 1', '.05 1', '1 1'] }, { duration: 320, easing: 'steps(8)' })
    setTimeout(this.show, 160)
  }
}
define('px-postcard', PxPostcard)
