import { ICONS, type IconName } from './icon'
import { BASE, Element, define, draw, modelOf, name, outline, paint, picture, readableOn, sheet } from './pixels'

/** What can be pressed in the wax, 12 pixels wide. */
export const LETTERS = {
  S: '.##########./############/############/####....####/####......../####......../###########./############/.###########/........####/........####/####....####/############/############/.##########.',
  A: '...######.../..########../..########../.####..####./.####..####./.####..####./####....####/####....####/############/############/############/####....####/####....####/####....####/####....####',
  B: '##########../###########./############/####....####/####....####/####....####/###########./##########../###########./####....####/####....####/####....####/############/###########./##########..',
  C: '.##########./############/############/####....####/####......../####......../####......../####......../####......../####......../####......../####....####/############/############/.##########.',
  D: '#########.../###########./###########./####....####/####....####/####....####/####....####/####....####/####....####/####....####/####....####/####....####/###########./###########./#########...',
  E: '############/############/############/####......../####......../####......../##########../##########../##########../####......../####......../####......../############/############/############',
  F: '############/############/############/####......../####......../####......../##########../##########../##########../####......../####......../####......../####......../####......../####........',
  1: '....#####.../...######.../..#######../..#######../....#####.../....#####.../....#####.../....#####.../....#####.../....#####.../....#####.../....#####.../..#########./..#########./..#########.',
  2: '.##########./############/############/####....####/........####/.......#####/.....######./...#######../..######..../.#####....../#####......./####......../############/############/############',
  3: '.##########./############/############/####....####/........####/........####/...########./...#######../...########./........####/........####/####....####/############/############/.##########.',
}
/** Its own colour, from the best to the worst. */
const WAX: Record<string, string> = { S: 'yellow', A: 'leaf', B: 'leaf', C: 'blue', D: 'blue', E: 'fire', F: 'accent-light', 1: 'yellow', 2: 'paper-shade', 3: 'fire' }

const SIZE = 37, MIDDLE = (SIZE - 1) / 2
/** The edge: petals, a coin or a star. */
export const SEALS = {
  wax: (angle: number) => 15.6 + 2.6 * Math.sqrt(Math.abs(Math.cos(angle * 6))),
  coin: () => 17.4,
  star: (angle: number) => 14.6 + 3.8 * Math.abs(Math.cos(angle * 8)),
}
const COLORS = {
  K: 'var(--px-line)', B: 'var(--wax)', W: 'color-mix(in oklab, var(--wax) 48%, white)', D: 'color-mix(in oklab, var(--wax) 68%, var(--px-ink))', L: readableOn('var(--wax)'), O: 'var(--px-text)',
}

function seal(model: keyof typeof SEALS, art: string[], leans: boolean) {
  const { put, rows } = sheet(SIZE, SIZE), wide = art[0]!.length, high = art.length
  const inside = (x: number, y: number) => Math.hypot(x, y) < SEALS[model](Math.atan2(y, x)), disc = (x: number, y: number) => Math.hypot(x, y) < 13.4
  // A letter leans to the left in whole pixels: every few rows and columns move by one.
  const pressed = (x: number, y: number) => {
    const letter = art[y + Math.floor(high / 2) + (leans ? Math.round(x / 5) : 0)]?.[x + Math.floor(wide / 2) - (leans ? Math.round(y / 5) : 0)]
    return letter !== undefined && letter !== '.'
  }
  const at = (x: number, y: number) => {
    if (!inside(x, y)) return '.'
    if (pressed(x, y)) return 'L'
    if (pressed(x - 1, y - 1) || !inside(x + 1, y + 1)) return 'D'
    if (!inside(x - 1, y - 1)) return 'W'
    // The middle is pressed in: dark above, light below.
    if (x + y < -9 && disc(x, y) && !disc(x - 1, y - 1)) return 'D'
    return x + y > 9 && disc(x, y) && !disc(x + 1, y + 1) ? 'W' : 'B'
  }
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) put(at(x - MIDDLE, y - MIDDLE), x, y)
  return outline(rows())
}
/** The place where it will land: a dashed line. */
function empty() {
  const { put, rows } = sheet(SIZE, SIZE)
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const far = Math.hypot(x - MIDDLE, y - MIDDLE), dash = Math.floor((Math.atan2(y - MIDDLE, x - MIDDLE) / Math.PI + 1) * 14) % 2 === 0
    if (far > 15.6 && far < 17 && dash) put('O', x, y)
  }
  // As big as the seal with its outline.
  return ['', ...rows().map(row => `.${row}`)]
}

const STYLE = `${BASE}
  .empty { opacity: .45; }
  .pressed svg { animation: press .4s steps(6); }
  @keyframes press { 0% { scale: 1.7; opacity: 0; } 60% { scale: .92; opacity: 1; } 100% { scale: 1; } }
  @media (prefers-reduced-motion: reduce) { svg { animation: none !important; } }
`

/**
 * <px-seal letter="A" label="Your grade: A"></px-seal>
 * A result, a grade or a badge, pressed in wax. `letter` is A to F, S, 1, 2 or 3; `icon` is the name of an icon instead.
 * `model` is wax, coin or star. The colour goes from good to bad with the letter, unless you give a `color`.
 * With `empty` there is only its place: take it away and the seal lands there. `label` says what it means to screen readers.
 */
export class PxSeal extends Element {
  static observedAttributes = ['letter', 'icon', 'model', 'color', 'empty', 'label']

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${STYLE}</style><span></span>`
  }

  get empty() { return this.hasAttribute('empty') }
  set empty(empty) { this.toggleAttribute('empty', Boolean(empty)) }

  connectedCallback() { this.update() }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private update() {
    const span = this.shadowRoot!.querySelector('span')!, icon = this.getAttribute('icon') ?? ''
    const asked = (this.getAttribute('letter') ?? 'A').toUpperCase(), letter = Object.hasOwn(LETTERS, asked) ? asked as unknown as keyof typeof LETTERS : 'A'
    const drawn = Object.hasOwn(ICONS, icon)
    name(span, this.empty ? null : this.getAttribute('label') || (drawn ? null : String(letter)))
    paint(span, '--wax', this.getAttribute('color') || `var(--px-${drawn ? 'yellow' : WAX[letter]})`)
    span.className = this.empty ? 'empty' : 'pressed'
    span.innerHTML = picture(SIZE + 2, SIZE + 2, draw(this.empty ? empty() : seal(modelOf(this, SEALS), (drawn ? ICONS[icon as IconName] : LETTERS[letter]).split('/'), !drawn), COLORS))
  }
}
define('px-seal', PxSeal)
