import { BASE, Element, define, draw, lit, modelOf, paint, picture, shaded } from './pixels'
import { steps, STEPS } from './drawing'

const COLORS = { K: 'var(--px-line)', M: 'var(--main)', L: lit('var(--main)'), D: shaded('var(--main)'), V: 'var(--px-glass)', Y: 'var(--px-yellow)', W: 'var(--px-paper)' }
/** Twelve pixels wide, and as tall as the number asks. The first row is always the top of the value. */
const bar = (high: number, at: (row: number) => string) => Array.from({ length: high }, (_, row) => `K${at(row)}K`)

/** The models: the rows of something `high` pixels tall. `order` is its place in the line, so that they are not all the same. */
export const SKYLINES: Record<'city' | 'coins' | 'candles', { color: string; rows: (high: number, order: number) => string[]; above?: string[][] }> = {
  city: {
    color: 'var(--px-blue)',
    rows: (high, order) => bar(high, row => {
      if (!row) return 'L'.repeat(11) + 'D'
      const floor = Math.floor((row - 2) / 4), window = (row - 2) % 4 < 2 && row >= 2 && high - row > 2
      const panes = [0, 1, 2].map(pane => (floor * 5 + pane * 3 + order * 7) % 4 ? 'VV' : 'DD')
      return window ? `LM${panes.join('M')}MD`.padEnd(12, 'M').slice(0, 10) + 'MD' : `L${'M'.repeat(10)}D`
    }),
  },
  coins: {
    color: 'var(--px-yellow)',
    rows: (high, order) => bar(high, row => {
      const line = (high - 1 - row) % 4, coin = Math.floor((high - 1 - row) / 4), shine = (coin * 5 + order * 3) % 4 + 1
      return line === 0 ? 'K'.repeat(12) : line === 1 ? 'D'.repeat(12) : `${'M'.repeat(shine)}${line === 3 || !row ? 'LL' : 'WL'}${'M'.repeat(10 - shine)}`
    }),
  },
  candles: {
    color: 'var(--px-accent-light)',
    rows: (high, order) => bar(high, row => {
      const drop = row < 3 + order % 3 ? 'WWWWWWWWWWWW' : row < 5 + order * 2 % 5 ? 'WWWMMMWWMMMD' : 'LMMMMMMMMMMD'
      return high > 6 ? drop : row ? 'LMMMMMMMMMMD' : 'WWWWWWWWWWWW'
    }),
    above: [['......YY......', '.....YYYY.....', '.....YWWY.....', '......YY......', '......KK......'], ['.......Y......', '......YYY.....', '.....YYWY.....', '......YY......', '......KK......']],
  },
}
const WIDE = 14

const STYLE = `${BASE}${STEPS}
  :host { display: block; color: var(--px-text); }
  ul { display: flex; align-items: flex-end; overflow-x: auto; margin: 0; padding: 0; list-style: none; }
  li { flex: 1 1 0; display: grid; justify-items: center; min-width: max-content; }
  .value, .name { padding-inline: var(--px, 4px); white-space: nowrap; }
  .value { font-weight: 700; font-variant-numeric: lining-nums tabular-nums; line-height: 1.2; }
  /* All on the same ground, that goes from side to side. */
  .bar { justify-self: stretch; display: grid; justify-content: center; padding: var(--px, 4px) var(--px, 4px) 0; border-bottom: var(--px, 4px) solid var(--px-line); }
  .name { padding-top: 4px; line-height: 1.3; }
  .grow svg { animation: grow .5s steps(12); }
  @keyframes grow { from { clip-path: inset(100% 0 0); } to { clip-path: inset(0); } }
`

/**
 * <px-skyline label="Visitors"><px-tower value="12">Mon</px-tower><px-tower value="20">Tue</px-tower></px-skyline>
 * A bar chart: every tower is as tall as its `value`, from zero, with the number on top and its name below. `max` is the value of a full one: without it, the highest is.
 * `unit` is written after the numbers and `height` is how tall a full one is, in pixels of the set, 40 if you don't say.
 * `model` is city, coins or candles. They all have the same `color`, because they measure the same thing; give one to a single tower to point at it.
 * `label` says what it measures to screen readers.
 */
export class PxSkyline extends Element {
  static observedAttributes = ['max', 'unit', 'height', 'model', 'color', 'label']
  private changed = new MutationObserver(() => this.update())

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${STYLE}</style><ul role="list"></ul>`
  }

  connectedCallback() {
    this.update()
    this.changed.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['value', 'color'] })
  }
  disconnectedCallback() { this.changed.disconnect() }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private update() {
    const list = this.shadowRoot!.querySelector('ul')!, model = modelOf(this, SKYLINES), { rows, color, above } = SKYLINES[model], unit = this.getAttribute('unit') ?? ''
    const towers = [...this.querySelectorAll('px-tower')].map(tower => ({ words: tower.textContent!.trim(), written: tower.getAttribute('value') ?? '0', value: Math.max(0, Number(tower.getAttribute('value')) || 0), color: tower.getAttribute('color') }))
    const full = Number(this.getAttribute('max')) || Math.max(...towers.map(({ value }) => value)) || 1, tall = Math.max(8, Math.round(Number(this.getAttribute('height'))) || 40)
    list.ariaLabel = this.getAttribute('label')
    paint(list, '--main', this.getAttribute('color') || color)
    while (list.children.length > towers.length) list.lastElementChild!.remove()
    towers.forEach((tower, order) => {
      const item = list.children[order] as HTMLElement ?? list.appendChild(Object.assign(document.createElement('li'), { innerHTML: '<span class="value"></span><span class="bar"></span><span class="name"></span>' }))
      const [value, bar, name] = item.children as unknown as [HTMLElement, HTMLElement, HTMLElement]
      // Anything above zero shows, and what is more than full stops there.
      const high = Math.min(tall, tower.value && Math.max(2, Math.round(tower.value / full * tall))), kind = `${model} ${high} ${order}`
      value.textContent = tower.written + unit
      name.textContent = tower.words
      paint(bar, '--main', tower.color)
      if (bar.dataset.kind === kind) return
      bar.dataset.kind = kind
      const extra = high && above ? above[0]!.length : 0
      const body = high ? draw(['K'.repeat(WIDE), ...rows(high - 1, order)], COLORS, 0, extra) : ''
      bar.innerHTML = picture(WIDE, high + extra, (extra ? steps(...above!.map(flame => draw(flame, COLORS))) : '') + body)
      bar.classList.remove('grow')
      requestAnimationFrame(() => bar.classList.add('grow'))
    })
  }
}
define('px-skyline', PxSkyline)
