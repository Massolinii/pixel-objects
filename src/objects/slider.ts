import { CONTROL, Control, WORDS } from './control'
import { BASE, define, disc, draw, lit, modelOf, outline, paint, picture, shaded } from './pixels'

const COLORS = { K: 'var(--px-line)', M: 'var(--main)', L: lit('var(--main)'), D: shaded('var(--main)'), W: 'var(--px-paper)', I: 'var(--px-paper-shade)', B: 'var(--px-wood-light)', C: 'var(--px-wood-shade)' }
const KNOB = ['.LLLLLL.', 'LMMMMMMD', 'LMMMMMMD', 'LMMMMMMD', 'WWWWWWWW', 'LMMMMMMD', 'LMMMMMMD', 'LMMMMMMD', '.DDDDDD.']
const SNAIL = [
  '.............K.K',
  '...LLLL......B.B',
  '..LMMMMMM....B.B',
  '.LMMDDDMMM..BBBB',
  '.LMDMMMDMM.BBBBB',
  '.MMDMDMDMM.BBBBB',
  '.MMDMDDMMM.BBBB.',
  '.MMMDMMMMD.BBBB.',
  '..MMMMMMD.BBBBB.',
  '.BBBBBBBBBBBBB..',
  'CCCCCCCCCCCCC...',
]
const drawn = (rows: string[]) => { const all = outline(rows); return { width: all[0]!.length, height: all.length, art: draw(all, COLORS) } }
const DIAL = 32, TICKS = 11
/** Where the hand of the dial points: `at` goes from 0 to 1, for three quarters of a turn. */
const around = (at: number, far: number) => { const angle = (at * 1.5 - .75) * Math.PI; return [Math.round(DIAL / 2 + Math.sin(angle) * far - 1), Math.round(DIAL / 2 - Math.cos(angle) * far - 1)] as const }
const dial = (at: number) => `${Array.from({ length: TICKS }, (_, tick) => {
  const [x, y] = around(tick / (TICKS - 1), 14.5)
  return `<path fill="${at > 0 && tick / (TICKS - 1) <= at + .001 ? 'var(--main)' : 'var(--off)'}" d="M${x} ${y}h2v2h-2z"/>`
}).join('')}<path fill="var(--px-line)" d="${disc(16, 16, 11)}"/><path fill="${shaded('var(--main)')}" d="${disc(16, 16, 10)}"/><path fill="var(--main)" d="${disc(16, 15, 9)}"/><path fill="var(--px-shine)" d="M12 6h8v1h-8zM10 7h3v1h-3z"/>
  <path fill="var(--px-paper)" d="${[3, 4, 5, 6, 7, 8].map(far => { const [x, y] = around(at, far); return `M${x} ${y}h2v2h-2z` }).join('')}"/>`

/** The models: what moves, with its place from the ground up, or a drawing that turns. */
export const SLIDERS = {
  fader: { ...drawn(KNOB), color: 'var(--px-accent)', ground: 4 },
  snail: { ...drawn(SNAIL), color: 'var(--px-coat)', ground: 0 },
  dial: { width: DIAL, height: DIAL, art: '', color: 'var(--px-blue)', ground: 0 },
}

const thumb = 'appearance: none; width: calc(var(--wide)*var(--px, 4px)); height: calc(var(--high)*var(--px, 4px)); border: 0; border-radius: 0; background: none;'
const STYLE = `${BASE}${CONTROL}
  :host { width: calc(64*var(--px, 4px)); max-width: 100%; vertical-align: top; }
  :host([model='dial']) { width: max-content; }
  label { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 8px; }
  label:not(:has(> :not([hidden]))) { display: none; }
  output { margin-left: auto; font-weight: 700; font-variant-numeric: lining-nums tabular-nums; white-space: nowrap; }
  .track { --half: calc(var(--wide)*var(--px, 4px)/2); position: relative; height: calc((var(--high) + var(--ground) + 1)*var(--px, 4px)); min-height: 44px; }
  .way {
    position: absolute; inset: auto var(--px, 4px) calc((1 + var(--ground))*var(--px, 4px)); height: calc(3*var(--px, 4px));
    background: linear-gradient(90deg, var(--main) calc(var(--half) + var(--at)*(100% - 2*var(--half))), var(--px-paper-shade) 0);
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line);
  }
  .knob { position: absolute; bottom: 0; left: calc(var(--at)*(100% - var(--wide)*var(--px, 4px))); left: round(down, calc(var(--at)*(100% - var(--wide)*var(--px, 4px))), var(--px, 4px)); pointer-events: none; }
  .snail .way { height: var(--px, 4px); }
  .snail .knob { bottom: calc(1*var(--px, 4px)); }
  .snail :active ~ .knob svg { animation: crawl .4s steps(1) infinite; }
  .dial { --off: color-mix(in oklab, var(--px-text) 35%, var(--px-wall)); width: calc(var(--wide)*var(--px, 4px)); }
  .dial .way { display: none; }
  .dial .knob { left: 0; }
  input { position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; margin: 0; appearance: none; background: none; opacity: 0; cursor: pointer; touch-action: pan-y; }
  input::-webkit-slider-thumb { ${thumb} }
  input::-moz-range-thumb { ${thumb} }
  input:focus-visible ~ .knob { outline: var(--px, 4px) solid var(--px-focus); outline-offset: var(--px, 4px); }
  @keyframes crawl { 50% { scale: 1.06 .94; } }
  @media (prefers-reduced-motion: reduce) { svg { animation: none !important; } }
`

/**
 * <px-slider value="40">Volume</px-slider>
 * A number between `min` and `max` (0 and 100 if you don't say), by drag or with the arrow keys, one `step` at a time. The words inside are its label; without them, use `label`.
 * `show` writes the number too, and `unit` what comes after it. Sends `input` while it moves and `change` when it stops.
 * `model` is fader, snail or dial, and `color` is for what moves. It is as wide as you want.
 */
export class PxSlider extends Control {
  static observedAttributes = ['value', 'min', 'max', 'step', 'show', 'unit', 'model', 'color', 'label']

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true })
    root.innerHTML = `<style>${STYLE}</style><label for="number">${WORDS}<output for="number" hidden></output></label><div class="track"><input type="range" id="number"><span class="way"></span><span class="knob"></span></div>`
    const input = root.querySelector('input')!
    input.addEventListener('input', () => { this.value = input.valueAsNumber })
    input.addEventListener('change', () => this.tell())
    this.listen(root)
  }

  get value() { return this.shadowRoot!.querySelector('input')!.valueAsNumber }
  set value(value) { this.setAttribute('value', String(value)) }

  protected update() {
    const root = this.shadowRoot!, input = root.querySelector('input')!, track = root.querySelector<HTMLElement>('.track')!, output = root.querySelector('output')!
    const read = (attribute: string, otherwise: string) => this.getAttribute(attribute) ?? otherwise
    input.min = read('min', '0')
    input.max = read('max', '100')
    input.step = read('step', '1')
    // The field puts the number in its place: between the ends, and on a step.
    input.value = read('value', '')
    if (!this.hasAttribute('value')) input.value = input.min
    const words = `${input.value}${read('unit', '')}`, low = Number(input.min), at = (input.valueAsNumber - low) / (Number(input.max) - low) || 0

    const model = modelOf(this, SLIDERS), { width, height, art, color, ground } = SLIDERS[model]
    track.className = `track ${model}`
    paint(track, '--main', this.getAttribute('color') || color)
    paint(track, '--wide', String(width))
    paint(track, '--high', String(height))
    paint(track, '--ground', String(ground))
    paint(track, '--at', at.toFixed(4))
    const knob = track.querySelector<HTMLElement>('.knob')!
    if (model === 'dial' || knob.dataset.model !== model) knob.innerHTML = picture(width, height, art || dial(at))
    knob.dataset.model = model

    this.follow(input)
    if (this.hasAttribute('unit')) input.setAttribute('aria-valuetext', words)
    else input.removeAttribute('aria-valuetext')
    output.hidden = !this.hasAttribute('show')
    output.textContent = words
    this.internals.setFormValue(input.value)
  }
}
define('px-slider', PxSlider)
