import { BASE, Element, define, disc, draw, modelOf, name, paint, picture } from './pixels'

/** Figures of 3 by 5 pixels. */
const FIGURES: Record<string, string> = {
  0: '###/#.#/#.#/#.#/###', 1: '.#./##./.#./.#./###', 2: '###/..#/###/#../###', 3: '###/..#/###/..#/###', 4: '#.#/#.#/###/..#/..#',
  5: '###/#../###/..#/###', 6: '###/#../###/#.#/###', 7: '###/..#/..#/..#/..#', 8: '###/#.#/###/#.#/###', 9: '###/#.#/###/..#/###',
  ':': './#/./#/.', d: '..#/..#/###/#.#/###', h: '#../#../###/#.#/#.#',
}
/** Words in figures, centred on a point. */
function figures(words: string, center: number, y: number, color: string) {
  const drawings = [...words].map(letter => (FIGURES[letter] ?? '').split('/'))
  const width = drawings.reduce((sum, rows) => sum + rows[0]!.length + 1, -1)
  let x = center - Math.ceil(width / 2)
  return drawings.map(rows => {
    const drawn = draw(rows, { '#': color }, x, y)
    x += rows[0]!.length + 1
    return drawn
  }).join('')
}
/** A hand, from the middle of the face: `turn` goes from 0 to 1. */
const hand = (turn: number, length: number, thick: number) => `M${Array.from({ length }, (_, step) => {
  const angle = turn * 2 * Math.PI
  return `${Math.round(17 - thick / 2 + Math.sin(angle) * step)} ${Math.round(17 - thick / 2 - Math.cos(angle) * step)}h${thick}v${thick}h-${thick}z`
}).join('M')}`

const face = (hours: number, minutes: number) => `<path fill="var(--px-line)" d="${disc(17, 17, 17)}"/><path fill="var(--case, var(--px-accent))" d="${disc(17, 17, 16)}"/><path fill="var(--px-line)" d="${disc(17, 17, 14)}"/><path fill="var(--px-paper)" d="${disc(17, 17, 13)}"/>
  <path fill="var(--px-line)" d="M16 5h2v3h-2zM16 26h2v3h-2zM5 16h3v2H5zM26 16h3v2h-3z"/>
  <path fill="var(--px-ink)" d="${hand((hours % 12 + minutes / 60) / 12, 7, 2)}"/><path fill="var(--px-accent)" d="${hand(minutes / 60, 11, 1)}M16 16h2v2h-2z"/>`

/** The models: size, and the drawing for a time. The last two show figures too, so they can count down. */
export const CLOCKS = {
  wall: { width: 34, height: 34, art: (hours: number, minutes: number) => face(hours, minutes) },
  cat: { width: 34, height: 52, art: (hours: number, minutes: number) => `<g class="tail"><path fill="var(--px-line)" d="M15 39h4v7h1v2h1v4h-4v-3h-1v-2h-1z"/><path fill="var(--case, var(--px-coat))" d="M16 39h2v8h1v2h1v2h-2v-2h-1v-2h-1z"/></g>
    <path fill="var(--px-line)" d="M4 1h4v1h2v2h2v2h2v4H2V3h2zM26 1h4v2h2v7H20V6h2V4h2V2h2z"/><path fill="var(--case, var(--px-coat))" d="M4 2h3v2h2v2h2v4H3V4h1zM27 2h3v2h1v6h-8V6h2V4h2z"/><path fill="var(--px-accent-light)" d="M5 5h2v2h1v3H5zM27 5h2v5h-3V7h1z"/>
    <g transform="translate(0 6)" style="--case: var(--own-case, var(--px-coat))">${face(hours, minutes)}</g>` },
  alarm: { width: 38, height: 28, art: (_hours: number, _minutes: number, words: string) => `<path fill="var(--px-line)" d="M18 0h2v5h-2zM15 0h8v2h-8zM5 25h5v3H5zM28 25h5v3h-5zM1 5h36v1h1v19h-1v1H1v-1H0V6h1z"/><path fill="var(--case, var(--px-blue))" d="M1 6h36v19H1z"/><path fill="var(--px-shine)" d="M1 6h36v1H2v18H1z"/>
    <path fill="var(--px-line)" d="M4 9h30v13H4z"/><path fill="var(--px-ink)" d="M5 10h28v11H5z"/>${figures(words, 19, 13, 'var(--px-yellow)')}` },
}

const STYLE = `${BASE}
  .tail { transform-origin: 17px 39px; animation: swing 2s steps(1) infinite; }
  @keyframes swing { 25%, 75% { translate: 1px 0; } 50% { translate: 2px 0; } 0%, 100% { translate: -1px 0; } }
  @media (prefers-reduced-motion: reduce) { .tail { animation: none; } }
`
const two = (number: number) => String(number).padStart(2, '0')

/**
 * <px-clock></px-clock>
 * The time where the visitor is, or in another place with `zone="Asia/Tokyo"`. With `until="2027-01-01"` it counts down to a day, with `timer="90"` it counts that many seconds:
 * `paused` stops it, and giving it a `timer` again starts it over. At the end it sends a `change` event.
 * `model` is wall, cat or alarm; a countdown always uses the alarm. `color` is for its case, `label` says what it is to screen readers.
 */
export class PxClock extends Element {
  static observedAttributes = ['model', 'color', 'zone', 'until', 'timer', 'paused', 'label']
  private beat = 0
  /** When the timer ends, and what is left of it, in milliseconds, while it is paused. */
  private end = 0
  private rest = 0
  private drawn = ''
  private left = 0

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${STYLE}</style><span></span>`
  }

  get paused() { return this.hasAttribute('paused') }
  set paused(paused) { this.toggleAttribute('paused', Boolean(paused)) }

  connectedCallback() {
    if (!this.end) this.start()
    this.update()
    this.wait()
  }
  disconnectedCallback() { clearTimeout(this.beat) }
  attributeChangedCallback(name: string, before: string | null, now: string | null) {
    if (!this.isConnected) return
    if (name === 'timer') this.start()
    if (name === 'paused' && (before === null) !== (now === null)) {
      if (this.paused) this.rest = Math.max(0, this.end - Date.now())
      else this.end = Date.now() + this.rest
    }
    this.update()
    this.wait()
  }

  private start() {
    this.rest = Math.max(0, Number(this.getAttribute('timer')) || 0) * 1000
    this.end = Date.now() + this.rest
  }
  /** Until the figures change: a timer keeps the second it was started on. */
  private wait() {
    clearTimeout(this.beat)
    const left = this.hasAttribute('timer') && !this.paused ? this.end - Date.now() : 0
    this.beat = window.setTimeout(() => { this.update(); this.wait() }, left > 0 ? left % 1000 + 5 : 1000)
  }

  private time() {
    const options = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } as const
    let words: string
    try {
      words = new Intl.DateTimeFormat('en', { ...options, timeZone: this.getAttribute('zone') || undefined }).format()
    } catch {
      // No such place: the time here.
      words = new Intl.DateTimeFormat('en', options).format()
    }
    return words
  }
  /** Days and hours while it is far, hours and minutes on the last day, then minutes and seconds. */
  private countdown(end: number) {
    const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000))
    if (!seconds && this.left) queueMicrotask(() => this.dispatchEvent(new Event('change', { bubbles: true })))
    this.left = seconds
    const days = Math.floor(seconds / 86400), hours = Math.floor(seconds / 3600) % 24, minutes = Math.floor(seconds / 60) % 60
    if (days > 99) return `${days}d`
    if (days) return `${days}d${two(hours)}h`
    return hours ? `${two(hours)}:${two(minutes)}` : `${two(minutes)}:${two(seconds % 60)}`
  }

  private update() {
    const timed = this.hasAttribute('timer')
    const end = timed ? this.paused ? Date.now() + this.rest : this.end : new Date(this.getAttribute('until') || NaN).getTime()
    const counting = !Number.isNaN(end)
    const model = counting ? 'alarm' : modelOf(this, CLOCKS)
    const words = counting ? this.countdown(end) : this.time()
    const span = this.shadowRoot!.querySelector('span')!
    const color = this.getAttribute('color')
    paint(span, '--case', color)
    paint(span, '--own-case', color)
    const label = this.getAttribute('label')
    name(span, `${label ? `${label}: ` : ''}${words}`)
    if (this.drawn === model + words) return
    this.drawn = model + words
    const { width, height, art } = CLOCKS[model]
    const [hours = 0, minutes = 0] = words.split(':').map(Number)
    span.innerHTML = picture(width, height, art(hours, minutes, words))
  }
}
define('px-clock', PxClock)
