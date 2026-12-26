import { BASE, Element, define, draw, modelOf, paint, picture, pixelOf, shaded } from './pixels'

const COLORS = {
  K: 'var(--px-line)', W: 'var(--px-paper)', I: 'var(--px-paper-shade)', M: 'var(--main)', S: shaded('var(--main)'), L: 'color-mix(in oklab, var(--main) 70%, var(--px-yellow))',
  C: 'var(--px-accent-light)', R: 'var(--px-accent)', Y: 'var(--px-yellow)', B: 'var(--px-blue)', G: 'var(--px-leaf)', F: 'color-mix(in oklab, var(--main) 45%, var(--px-paper))',
}
interface Fence { color: string; rows: string[]; /** How many columns of it close the end; without them it runs from side to side. */ end?: number; more?: string }
const POST = ['..KK..', '.KMMK.', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KMMMSK', 'KKKKKK']
const RAIL: Record<number, string> = { 3: 'KKKK', 4: 'MMMM', 5: 'SSSS', 6: 'KKKK', 8: 'KKKK', 9: 'MMMM', 10: 'SSSS', 11: 'KKKK' }
/** A little flag that gets narrow in steps, under the rope. */
const flag = (letter: string) => [0, 0, 1, 1, 2, 2, 3, 3, 4].map(cut => `${'.'.repeat(cut)}K${letter.repeat(Math.max(0, 8 - cut * 2))}K${'.'.repeat(cut)}`.slice(0, 10))
const flags = ['R', 'Y', 'B', 'G'].map(flag)
const bulb = (letter: string) => ['...KK...', '..K' + letter.repeat(2) + 'K..', '.KW' + letter.repeat(3) + 'K.', '.K' + letter.repeat(4) + 'K.', '..K' + letter.repeat(2) + 'K..', '...KK...']
const bulbs = ['R', 'Y', 'B', 'G'].map(bulb)

export const FENCES: Record<'fence' | 'hedge' | 'waves' | 'flags' | 'lights', Fence> = {
  fence: { color: 'var(--px-paper)', rows: POST.map((row, line) => row + (RAIL[line] ?? '....')), end: 6 },
  hedge: {
    color: 'var(--px-leaf)',
    rows: ['....KKKK.....KK.', '.KKKLLMMKKKKKLMK', 'KLLMMMMMLLMMMMMM', 'LMMMMMMMMMMMMCMM', 'MMMMMCMMMMSMMMML', 'MLLMMMMMMMMMLMMM', 'MMMMMMLMMMMMMMSM', 'MMSMMMMMMSMCMMMM', 'SMMSSMMSMMSSMMSS', 'SSSSSSSSSSSSSSSS', 'KKKKKKKKKKKKKKKK'],
  },
  waves: { color: 'var(--px-blue)', rows: ['.....KKKK.......', '...KKFFFFKK.....', '..KFFMMMMFFK....', 'KKFMMMMMMMMFKKKK', 'FFMMMMMMMMMMFFFF', 'MMMMMMMMMMMMMMMM', 'MMMSSSSMMMMMMMMM', 'SSSSSSSSSMMMSSSS', 'SSSSSSSSSSSSSSSS'] },
  flags: { color: 'var(--px-wood-shade)', rows: ['KKKKKKKKKKKK'.repeat(4), ...Array.from({ length: 9 }, (_, line) => flags.map(rows => `.${rows[line]}.`).join(''))] },
  lights: {
    color: 'var(--px-line)',
    rows: ['KK........KK'.repeat(4), '..KK....KK..'.repeat(4), '....KKKK....'.repeat(4), ...Array.from({ length: 6 }, (_, line) => bulbs.map(rows => `..${rows[line]}..`).join(''))],
    more: [0, 1, 2, 3].map(at => `<path class="glow air${at % 2 ? ' late' : ''}" fill="var(--px-yellow)" d="M${at * 12 + 4} 1h4v1h2v2h1v4h-1v2h-2v1h-4v-1h-2v-2h-1v-4h1v-2h2z"/>`).join(''),
  },
}

const STYLE = `${BASE}
  :host { display: block; min-width: 0; }
  div { display: flex; justify-content: center; overflow: hidden; }
  svg { flex: none; }
  .glow { opacity: calc(var(--px-night, 0)*.35); }
  .glow.late { animation: glow 2.4s steps(1) infinite; }
  .waves svg { animation: roll 6.4s steps(16) infinite; }
  @keyframes glow { 50% { opacity: 0; } }
  @keyframes roll { to { translate: calc(-16*var(--px, 4px)) 0; } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
`

/**
 * <px-fence></px-fence>
 * Something between one part of the page and the next. It fills the width it has, without cutting a pixel.
 * `model` is fence, hedge, waves, flags or lights: these are lit at night. `color` is for it.
 */
export class PxFence extends Element {
  static observedAttributes = ['model', 'color']
  private resized = new ResizeObserver(() => this.update())
  private drawn = ''

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${STYLE}</style><div role="separator"></div>`
  }

  connectedCallback() {
    this.update()
    this.resized.observe(this)
  }
  disconnectedCallback() { this.resized.disconnect() }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private update() {
    const line = this.shadowRoot!.querySelector('div')!, model = modelOf(this, FENCES), { color, rows, end, more = '' } = FENCES[model]
    paint(line, '--main', this.getAttribute('color') || color)
    const wide = rows[0]!.length, room = this.clientWidth / pixelOf(this)
    // One that has an end stays whole; the others go past the sides, and the waves need one more to roll.
    const count = Math.max(1, end ? Math.floor((room - end) / wide) : Math.ceil(room / wide) + (model === 'waves' ? 2 : 0))
    if (this.drawn === `${model} ${count}`) return
    this.drawn = `${model} ${count}`
    line.className = model
    const glow = Array.from({ length: more ? count : 0 }, (_, at) => `<g transform="translate(${at * wide} 0)">${more}</g>`).join('')
    line.innerHTML = picture(wide * count + (end ?? 0), rows.length, glow + draw(rows.map(row => row.repeat(count) + row.slice(0, end ?? 0)), COLORS))
  }
}
define('px-fence', PxFence)
