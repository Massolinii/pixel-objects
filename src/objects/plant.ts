import { BASE, Element, define, draw, modelOf, outline, paint, picture } from './pixels'

const COLORS = { K: 'var(--px-line)', G: 'var(--px-leaf)', S: 'var(--px-leaf-shade)', P: 'var(--px-accent-light)', Y: 'var(--px-yellow)', T: 'var(--px-wood-shade)', B: 'var(--pot, var(--px-blue))', L: 'var(--px-paper)', H: 'var(--px-shine)' }
const POT = [
  'KKKKKKKKKKKKKKKKKK',
  'KBBBBBBBBBBBBBBBBK',
  'KBBBBBBBBBBBBBBBBK',
  'KKKKKKKKKKKKKKKKKK',
  '.KBBBBBBBBBBBBBBK.',
  '.KBLBBLLBBLLBBLBK.',
  '.KLLLLLLLLLLLLLLK.',
  '.KBBLLBBLLBBLLBBK.',
  '..KBBBBBBBBBBBBK..',
  '..KBBBBBBBBBBBBK..',
  '..KKKKKKKKKKKKKK..',
]
const POT_LIGHT = ['', 'HH', 'HH', '', '.H', '', '', '', '..H', '..H']
const FLOWER = ['.PP..PP.', 'PPPPPPPP', 'PPPYYPPP', '.PYYYYP.', '.PYYYYP.', 'PPPYYPPP', 'PPPPPPPP', '.PP..PP.']
const BUD = ['.PP.', 'PPPP', 'PPPP', '.SS.']
const LEAF = ['..GGGG.', '.GGGGGG', 'GGGSSS.', 'SSS....']
const SPROUT = ['.GG', 'GG.']

/** How tall the stem can get, and the height at which each leaf starts, one on each side in turn. */
const TALL = 26
const LEAVES = [5, 11, 17, 22]
const SWAY = [0, 0, 1, 1, 0, 0]
const GROUND = 32

type Put = (rows: string[], x: number, y: number, mirror?: boolean) => void
/** How each model looks at a height, from 0 to TALL. Only at TALL is it in bloom. */
export const PLANTS: Record<'flower' | 'cactus' | 'tree', (height: number, put: Put) => void> = {
  flower(height, put) {
    const stem = (step: number) => 9 + SWAY[Math.floor(step / 5)]!
    for (let step = 0; step < height; step++) put(['GS'], stem(step), GROUND - 1 - step)
    LEAVES.forEach((from, index) => {
      if (height < from + 2) return
      const leaf = height < from + 5 ? SPROUT : LEAF
      const left = index % 2 === 1
      put(leaf, left ? stem(from) - 1 : stem(from) + 2, GROUND - from - leaf.length, left)
    })
    const top = GROUND - height
    if (height === TALL) put(FLOWER, stem(height - 1) - 3, top - 5)
    else if (height > TALL - 5) put(BUD, stem(height - 1) - 1, top - 3)
  },
  cactus(height, put) {
    for (let step = 0; step < height; step++) put([step === height - 1 ? '.GGGS.' : 'GHGGSS'], 7, GROUND - 1 - step)
    const arm = (from: number, left: boolean) => {
      const long = Math.min(7, height - from - 3)
      if (long < 1) return
      put(['GGGS', 'GGSS'], left ? 6 : 13, GROUND - from - 2, left)
      put([...Array(long - 1).fill('GS'), 'GS'], left ? 4 : 15, GROUND - from - 1 - long)
    }
    arm(6, true)
    arm(11, false)
    if (height === TALL) put(['.P.PP.P.', 'PPPYYPPP', '.PPYYPP.'], 6, GROUND - TALL - 2)
  },
  tree(height, put) {
    for (let step = 0; step < height; step++) put(['TT'], 9, GROUND - 1 - step)
    const radius = Math.min(8, Math.round((height + 1) / 3.2))
    const middle = GROUND - height + Math.floor(radius / 2)
    for (let row = -radius; row < radius; row++) {
      const half = Math.round(Math.sqrt(radius ** 2 - (row + .5) ** 2))
      const shade = Math.max(0, Math.floor((row + radius) / 3) - 1)
      put(['G'.repeat(half * 2 - Math.min(half, shade)) + 'S'.repeat(Math.min(half, shade))], 10 - half, middle + row)
    }
    if (height === TALL) for (const [x, y] of [[5, -3], [11, -5], [8, 1], [13, 0], [5, 4], [11, 4]] as const) put(['YY', 'YY'], x, middle + y)
  },
}

/** Draws a plant in its pot, with a dark pixel around everything. */
function plant(model: keyof typeof PLANTS, height: number) {
  const pixels = new Map<string, string>()
  PLANTS[model](height, (rows, x, y, mirror = false) => rows.forEach((row, line) => [...row].forEach((letter, column) => {
    if (letter !== '.') pixels.set(`${mirror ? x - column : x + column},${y + line}`, letter)
  })))
  const rows = Array.from({ length: GROUND }, (_, y) => Array.from({ length: 20 }, (_, x) => pixels.get(`${x},${y}`) ?? '.').join(''))
  return draw(outline(rows), COLORS, -1, -1) + draw(POT, COLORS, 1, GROUND) + draw(POT_LIGHT, COLORS, 2, GROUND)
}

/**
 * <px-plant value="40" label="Downloaded"></px-plant>
 * A progress bar that grows, and blooms when `value` reaches `max` (100 if you don't say).
 * `model` is flower, cactus or tree, and `pot` is the colour of the pot.
 */
export class PxPlant extends Element {
  static observedAttributes = ['value', 'max', 'label', 'model', 'pot']
  private height = -1
  private timer = 0

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${BASE}</style><div role="progressbar" aria-valuemin="0">${picture(20, 43, '')}</div>`
  }

  get max() { return Number(this.getAttribute('max')) || 100 }
  set max(max) { this.setAttribute('max', String(max)) }
  get value() { return Math.min(this.max, Math.max(0, Number(this.getAttribute('value')) || 0)) }
  set value(value) { this.setAttribute('value', String(value)) }

  connectedCallback() { this.update() }
  disconnectedCallback() { clearInterval(this.timer) }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private update() {
    const { value, max } = this
    const bar = this.shadowRoot!.querySelector('div')!
    bar.setAttribute('aria-label', this.getAttribute('label') ?? 'Progress')
    bar.setAttribute('aria-valuemax', String(max))
    bar.setAttribute('aria-valuenow', String(value))

    // Only a finished plant flowers, and anything above zero shows.
    const goal = value === max ? TALL : value && Math.min(TALL - 1, Math.max(1, Math.round(value / max * TALL)))
    clearInterval(this.timer)
    paint(bar, '--pot', this.getAttribute('pot'))
    if (this.height >= 0) this.show(this.height)
    if (this.height < 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return this.show(goal)
    this.timer = window.setInterval(() => {
      if (this.height === goal) return clearInterval(this.timer)
      this.show(this.height + Math.sign(goal - this.height))
    }, 45)
  }
  private show(height: number) {
    this.height = height
    this.shadowRoot!.querySelector('svg')!.innerHTML = plant(modelOf(this, PLANTS), height)
  }
}
define('px-plant', PxPlant)
