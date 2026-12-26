import { BASE, Element, define, draw, paint, picture } from './pixels'

const COLORS = { K: 'var(--px-line)', C: 'var(--px-coat)', D: 'var(--px-coat-shade)', P: 'var(--px-accent)', E: 'var(--ears, var(--px-coat))', F: 'var(--face, var(--px-coat))', L: 'var(--px-paper)' }
const FUR = 'CCCCCCCCCCCCCCCCK'
const BODY = [
  '...KKKKKKKKKK',
  '.KKCCDCCDCCDCKK',
  'KCCCCDCCDCCDCCCK',
  'CCCCCDCCDCCDCCCCK',
  FUR, FUR, FUR, FUR, FUR,
  'DDDDDDDDDDDDDDDDK',
  'KKKKKKKKKKKKKKKKK',
]
/** E is for the ears and F for the face: some coats have them in another colour. */
const HEAD = [
  '..KK............KK..',
  '.KEEK..........KEEK.',
  '.KEPEK........KEPEK.',
  '.KEPPCKKKKKKKKCPPEK.',
  '.KCCCCCDCDDCDCCCCCK.',
  'KCCCCCCDCDDCDCCCCCCK',
  'KCCCCCCCCCCCCCCCCCCK',
  'KCCCCCCCCCCCCCCCCCCK',
  'KCCCCCCCFFFFCCCCCCCK',
  'KCCCCCCFFPPFFCCCCCCK',
  'KDCCCCFLLLLLLFCCCCDK',
  'KDDCCCCFLLLLFCCCCDDK',
  '.KDDCCCCFFFFCCCCDDK.',
  '..KKKKKKKKKKKKKKKK..',
]
/** What it can wear, and where it goes on the head. */
export const CLOTHES = {
  bow: { rows: ['KK....KK', 'KRKKKKRK', 'KRRPPRRK', 'KRKKKKRK', 'KK....KK'], x: 12, y: 0 },
  glasses: { rows: ['KKKKKK..KKKKKK', 'K....K..K....K', 'K....KKKK....K', 'K....K..K....K', 'KKKKKK..KKKKKK'], x: 3, y: 5 },
  hat: { rows: ['...KK...', '..KYYK..', '...KK...', '..KRRK..', '..KYYK..', '.KRRRRK.', '.KYYYYK.', 'KRRRRRRK', 'KKKKKKKK'], x: 6, y: -5 },
  crown: { rows: ['KK..KK..KK', 'KYKKYYKKYK', 'KYYYYYYYYK', 'KYRYYBYYRK', 'KYYYYYYYYK', 'KKKKKKKKKK'], x: 5, y: -2 },
}
const CLOTH = { K: 'var(--px-line)', R: 'var(--px-accent)', P: 'var(--px-accent-light)', Y: 'var(--px-yellow)', B: 'var(--px-blue)' }
const TAIL = `<path fill="var(--px-line)" d="M20 11h20v1h1v3h-1v1H20z"/><path fill="var(--tail, var(--px-coat))" d="M20 12h20v3H20z"/><path fill="var(--px-coat-shade)" d="M24 12h2v3h-2zM29 12h2v3h-2zM20 14h20v1H20z"/>`
const bothEyes = (eye: string) => eye + `<g transform="translate(8)">${eye}</g>`
const CLOSED = bothEyes('<path fill="var(--px-line)" d="M4 7h1v1h2V7h1v1H7v1H5V8H4z"/>')
const OPEN = bothEyes('<path fill="var(--px-yellow)" d="M4 6h4v3H4z"/><path class="pupil" fill="var(--px-line)" d="M5 6h2v3H5z"/>')
const Z = '<path d="M0 0h4v1H3v1H2v1h2v1H0V3h1V2h1V1H0z"/>'

const STYLE = `${BASE}
  :host([coat='black']) { --px-coat: #4b4660; --px-coat-shade: #353048; }
  :host([coat='cream']) { --px-coat: #f6dfbf; --px-coat-shade: #d9b48c; }
  :host([coat='grey']) { --px-coat: #9aa3b5; --px-coat-shade: #6d7689; }
  :host([coat='tuxedo']) { --px-coat: #4b4660; --px-coat-shade: #353048; --face: #fff6e6; }
  :host([coat='siamese']) { --px-coat: #f3e3cb; --px-coat-shade: #d3b795; --ears: #7a5648; --face: #7a5648; --tail: #7a5648; }
  .head { animation: breathe 3.6s steps(1) infinite; }
  .open, :host([awake]) .closed, :host([awake]) .sleep { display: none; }
  :host([awake]) .open { display: block; animation: blink 5s steps(1) infinite; }
  :host([awake]) .head { animation: none; translate: 0 -1px; }
  .pupil { translate: var(--look, 0) 0; }
  .sleep { fill: var(--px-text); }
  .sleep path { animation: float 4s steps(6) infinite both; }
  .sleep g:last-child path { animation-delay: 2s; }
  @keyframes breathe { 50% { translate: 0 1px; } }
  @keyframes blink { 96% { opacity: 0; } }
  @keyframes float { from { opacity: 0; translate: 0 4px; } 40% { opacity: 1; } to { opacity: 0; translate: 3px -5px; } }
  @media (prefers-reduced-motion: reduce) { .head, .sleep path, :host([awake]) .open { animation: none; } .sleep g:last-child { display: none; } }
`

/**
 * <px-cat></px-cat>
 * Sleeps until someone wakes it, then its eyes follow the pointer. Sends a `change` event; `awake` starts it with open eyes.
 * `coat` is black, cream, grey, tuxedo or siamese; without it the colour comes from the palette, or from `color`.
 * `wear` is bow, glasses, hat or crown.
 * `wake-label` and `sleep-label` are the names of its button for screen readers.
 */
export class PxCat extends Element {
  static observedAttributes = ['awake', 'wake-label', 'sleep-label', 'wear', 'color']

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${STYLE}</style><button type="button">${picture(41, 16,
      `${draw(BODY, COLORS, 16, 5)}<g class="head">${draw(HEAD, COLORS, 0, 2)}<g transform="translate(0 2)"><g class="closed">${CLOSED}</g><g class="open">${OPEN}</g><g class="cloth"></g></g></g>${TAIL}
      <g class="sleep"><g transform="translate(23 -3)">${Z}</g><g transform="translate(28 -9)">${Z}</g></g>`)}</button>`
    root.querySelector('button')!.addEventListener('click', () => {
      this.awake = !this.awake
      this.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }

  get awake() { return this.hasAttribute('awake') }
  set awake(awake) { this.toggleAttribute('awake', awake) }

  connectedCallback() { this.update() }
  disconnectedCallback() { removeEventListener('pointermove', this.watch) }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private watch = (event: PointerEvent) => {
    const box = this.getBoundingClientRect()
    const away = (event.clientX - box.left - box.width / 4) / box.width
    this.style.setProperty('--look', `${Math.abs(away) < .3 ? 0 : Math.sign(away)}px`)
  }
  private update() {
    const button = this.shadowRoot!.querySelector('button')!
    const wear = this.getAttribute('wear') ?? '', color = this.getAttribute('color')
    const cloth = Object.hasOwn(CLOTHES, wear) ? CLOTHES[wear as keyof typeof CLOTHES] : null
    button.querySelector('.cloth')!.innerHTML = cloth ? draw(cloth.rows, CLOTH, cloth.x, cloth.y) : ''
    paint(button, '--px-coat', color)
    paint(button, '--px-coat-shade', color && `color-mix(in oklab, ${color} 72%, var(--px-ink))`)
    button.setAttribute('aria-label', this.awake ? this.getAttribute('sleep-label') ?? 'Let the cat sleep' : this.getAttribute('wake-label') ?? 'Wake the cat')
    if (this.awake) addEventListener('pointermove', this.watch)
    else removeEventListener('pointermove', this.watch)
  }
}
define('px-cat', PxCat)
