import { CONTROL, Control, WORDS } from './control'
import { BASE, define, draw, modelOf, name, paint, picture, readableOn } from './pixels'

/** Figures of 6 by 9 pixels. */
const FIGURES: Record<string, string> = {
  0: '.####./##..##/##..##/##..##/##..##/##..##/##..##/##..##/.####.', 1: '..##../.###../..##../..##../..##../..##../..##../..##../.####.',
  2: '.####./##..##/....##/....##/...##./..##../.##.../##..../######', 3: '.####./##..##/....##/....##/..###./....##/....##/##..##/.####.',
  4: '....##/...###/..####/.##.##/##..##/######/....##/....##/....##', 5: '######/##..../##..../#####./....##/....##/....##/##..##/.####.',
  6: '.####./##..##/##..../##..../#####./##..##/##..##/##..##/.####.', 7: '######/....##/....##/...##./...##./..##../..##../..##../..##..',
  8: '.####./##..##/##..##/##..##/.####./##..##/##..##/##..##/.####.', 9: '.####./##..##/##..##/##..##/.#####/....##/....##/##..##/.####.',
  '-': '....../....../....../....../######/....../....../....../......', '.': '../../../../../../../##/##',
}
const figure = (letter: string) => { const rows = (FIGURES[letter] ?? '......').split('/'); return picture(rows[0]!.length, 9, draw(rows, { '#': 'currentColor' })) }
const LESS = picture(5, 5, '<path fill="currentColor" d="M0 2h5v1H0z"/>'), MORE = picture(5, 5, '<path fill="currentColor" d="M0 2h2V0h1v2h2v1H3v2H2V3H0z"/>')

/** What is behind the figures, and their colour. */
export const COUNTERS = {
  tally: { cell: 'var(--px-paper)', figure: 'var(--px-ink)' },
  flip: { cell: 'var(--px-ink)', figure: 'var(--px-paper)' },
  score: { cell: 'var(--px-ink)', figure: 'var(--px-yellow)' },
}

const STYLE = `${BASE}${CONTROL}
  :host { vertical-align: top; }
  label { display: block; margin-bottom: 8px; }
  label:has(> [hidden]) { display: none; }
  .case {
    display: inline-flex; margin: var(--px, 4px); background: var(--main, var(--px-blue)); color: var(--on-main, ${readableOn('var(--px-blue)')});
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 calc(2*var(--px, 4px)) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), calc(-1*var(--px, 4px)) var(--px, 4px) var(--px-line), var(--px, 4px) var(--px, 4px) var(--px-line), inset 0 var(--px, 4px) var(--px-shine);
  }
  .step { display: grid; place-items: center; min-width: 44px; width: calc(11*var(--px, 4px)); touch-action: manipulation; user-select: none; }
  .step:hover svg { scale: 1.2; }
  .step:active svg { translate: 0 var(--px, 4px); }
  .step:disabled { cursor: not-allowed; }
  .step:disabled svg { opacity: .35; scale: 1; }
  .window { position: relative; display: flex; gap: var(--px, 4px); margin: calc(3*var(--px, 4px)) 0; padding: var(--px, 4px); background: var(--px-line); color: var(--figure); }
  .plain .window { margin-inline: calc(3*var(--px, 4px)); }
  .plain .step { display: none; }
  .cell { position: relative; overflow: hidden; padding: calc(2*var(--px, 4px)); background: var(--cell); }
  .cell svg { overflow: visible; }
  .up svg { animation: up .18s steps(5); }
  .down svg { animation: down .18s steps(5); }
  .tally .cell { box-shadow: inset 0 var(--px, 4px) var(--px-paper-shade); }
  .flip .cell::after { content: ''; position: absolute; inset: calc(6*var(--px, 4px)) 0 auto; height: var(--px, 4px); background: var(--px-line); }
  .flip .cell { background: color-mix(in oklab, var(--px-ink) 82%, var(--px-paper)); }
  .score .window { gap: 0; }
  /* The real field lies over the figures: a tap opens the keyboard with the numbers. */
  input { position: absolute; z-index: 1; inset: 0; width: 100%; margin: 0; padding: 0; border: 0; opacity: 0; font-size: 16px; cursor: text; }
  .window:has(input:focus-visible) { outline: var(--px, 4px) solid var(--px-focus); outline-offset: calc(4*var(--px, 4px)); }
  .window:has(input:focus-visible) .cell { background: color-mix(in oklab, var(--cell) 82%, var(--figure)); }
  @keyframes up { from { translate: 0 calc(11*var(--px, 4px)); } }
  @keyframes down { from { translate: 0 calc(-11*var(--px, 4px)); } }
  @media (prefers-reduced-motion: reduce) { svg { animation: none !important; } }
`

/**
 * <px-counter value="2" min="0" max="9">Tickets</px-counter>
 * A number that goes up and down with its buttons, with the arrow keys, or by typing it. Hold a button to go faster. The words inside are its label; without them, use `label`.
 * It stays between `min` and `max` and moves by one `step`. `digits` keeps the figures always as many, with zeros in front.
 * With `readonly` it only shows a number, such as a score: change its `value` and the figures roll.
 * `model` is tally, flip or score, and `color` is for its case. Sends a `change` event. `less-label` and `more-label` name its buttons for screen readers.
 */
export class PxCounter extends Control {
  static observedAttributes = ['value', 'min', 'max', 'step', 'digits', 'readonly', 'required', 'model', 'color', 'label', 'less-label', 'more-label']
  private hold = 0
  private shown = ''

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true })
    root.innerHTML = `<style>${STYLE}</style><label for="number">${WORDS}</label><div class="case"><button type="button" class="step less" tabindex="-1">${LESS}</button>
      <div class="window"><input type="number" id="number" inputmode="decimal"><span class="cells" aria-hidden="true" style="display:contents"></span></div><button type="button" class="step more" tabindex="-1">${MORE}</button></div>`
    const input = root.querySelector('input')!
    input.addEventListener('input', () => { this.setAttribute('value', input.value) })
    // What was typed goes between the ends, and never stays empty.
    input.addEventListener('change', () => {
      this.value = this.fit(input.valueAsNumber || 0)
      this.tell()
    })
    input.addEventListener('focus', () => input.select())
    for (const [selector, way] of [['.less', -1], ['.more', 1]] as const) {
      const button = root.querySelector<HTMLButtonElement>(selector)!
      let held = false
      const stop = () => { clearTimeout(this.hold) }
      button.addEventListener('pointerdown', event => {
        if (event.button) return
        held = false
        const again = () => {
          held = true
          if (!this.go(way)) return
          this.hold = window.setTimeout(again, 70)
        }
        stop()
        this.hold = window.setTimeout(again, 420)
      })
      for (const end of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(end, stop)
      button.addEventListener('contextmenu', event => { if (held) event.preventDefault() })
      button.addEventListener('click', () => {
        if (!held) this.go(way)
        held = false
      })
    }
    this.listen(root)
  }

  get value() { return this.hasAttribute('value') ? Number(this.getAttribute('value')) || 0 : this.fit(0) }
  set value(value) { this.setAttribute('value', String(value)) }
  disconnectedCallback() { clearTimeout(this.hold) }

  private number(attribute: string, otherwise: number) {
    const words = this.getAttribute(attribute)
    return words === null || words === '' || Number.isNaN(Number(words)) ? otherwise : Number(words)
  }
  /** Between the ends, on a step, and without the crumbs of a sum such as 0.1 + 0.2. */
  private fit(value: number) {
    const step = this.number('step', 1) || 1, low = this.number('min', -Infinity), from = Number.isFinite(low) ? low : 0
    const places = Math.max(...[step, from].map(number => String(number).split('.')[1]?.length ?? 0))
    const round = Math.round((value - from) / step) * step + from
    return Number(Math.min(this.number('max', Infinity), Math.max(low, round)).toFixed(places))
  }
  /** One step up or down. Says no when there is nowhere to go. */
  private go(way: 1 | -1) {
    const next = this.fit(this.value + way * (this.number('step', 1) || 1))
    if (next === this.value) return false
    this.value = next
    this.tell('input')
    return true
  }

  protected update() {
    const root = this.shadowRoot!, input = root.querySelector('input')!, words = this.getAttribute('value') ?? String(this.fit(0))
    const box = root.querySelector<HTMLElement>('.case')!, model = modelOf(this, COUNTERS), { cell, figure: ink } = COUNTERS[model], color = this.getAttribute('color')
    const plain = this.hasAttribute('readonly'), value = Number(words) || 0
    box.className = `case ${model}${plain ? ' plain' : ''}`
    paint(box, '--main', color)
    paint(box, '--on-main', color && readableOn(color))
    paint(box, '--cell', cell)
    paint(box, '--figure', ink)

    for (const attribute of ['min', 'max', 'step']) {
      const rule = this.getAttribute(attribute)
      if (rule === null) input.removeAttribute(attribute)
      else input.setAttribute(attribute, rule)
    }
    if (input.value !== words) input.value = words
    input.hidden = plain
    this.follow(input)
    // Only shown, it is a picture of a number.
    name(box, plain ? [this.getAttribute('label') ?? this.textContent!.trim(), words].filter(Boolean).join(': ') : null)
    for (const [selector, way, attribute, otherwise] of [['.less', -1, 'less-label', 'One less'], ['.more', 1, 'more-label', 'One more']] as const) {
      const button = root.querySelector<HTMLButtonElement>(selector)!
      button.disabled = input.disabled || this.fit(value + way * (this.number('step', 1) || 1)) === value
      button.ariaLabel = this.getAttribute(attribute) ?? otherwise
    }
    this.draw(words, value)
    this.internals.setFormValue(words)
    this.judge(input)
  }

  /** Draws only the figures that change, and rolls them the right way. */
  private draw(words: string, value: number) {
    const minus = words.startsWith('-') ? '-' : '', letters = minus + words.slice(minus.length).padStart(Math.max(1, Number(this.getAttribute('digits')) || 1), minus || words ? '0' : ' ')
    if (letters === this.shown) return
    const cells = this.shadowRoot!.querySelector('.cells')!, way = value > (Number(this.shown) || 0) ? 'up' : 'down', before = this.shown.padStart(letters.length)
    const fresh = !this.shown
    while (cells.children.length > letters.length) cells.firstElementChild!.remove()
    while (cells.children.length < letters.length) cells.prepend(Object.assign(document.createElement('span'), { className: 'cell' }))
    ;[...letters].forEach((letter, index) => {
      const cell = cells.children[index]!
      if (letter === before.at(index - letters.length) && cell.childElementCount) return
      cell.className = 'cell'
      cell.innerHTML = figure(letter)
      if (!fresh) cell.classList.add(way)
    })
    this.shown = letters
  }
}
define('px-counter', PxCounter)
