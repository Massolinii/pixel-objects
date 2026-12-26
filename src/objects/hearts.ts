import { CONTROL, Control } from './control'
import { ICONS, colorsOf } from './icon'
import { BASE, define, draw, modelOf, name, outline, paint, picture } from './pixels'

/** What is counted, and its colour. The drawings are three of the icons. */
export const HEARTS = {
  heart: { art: ICONS.heart, color: 'var(--px-accent-light)' },
  star: { art: ICONS.star, color: 'var(--px-yellow)' },
  paw: { art: ICONS.paw, color: 'var(--px-coat)' },
}
/** One of them: its empty place, all of it, and the first half. */
function one({ art }: { art: string }) {
  const rows = outline(art.split('/')), wide = rows[0]!.length, full = colorsOf(art, 'var(--main)')
  const inside = rows.map(row => row.replace(/K/g, '.')), half = inside.map(row => row.slice(0, Math.floor(wide / 2)))
  return picture(wide, rows.length, `${draw(rows.map(row => row.replace(/[^K.]/g, 'I')), full)}<g class="full">${draw(inside, full)}</g><g class="half">${draw(half, full)}</g>`)
}

const STYLE = `${BASE}${CONTROL}
  fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
  legend { margin-bottom: 4px; padding: 0; }
  .row { display: flex; flex-wrap: wrap; margin-inline: calc(-1*var(--px, 4px)); }
  .one { display: grid; place-items: center; min-height: 44px; padding: var(--px, 4px); }
  label.one { cursor: pointer; }
  .plain .one { min-height: 0; }
  .full, .half { display: none; }
  /* Pointing at one shows how it would be. */
  .one.whole .full, .one.part .half { display: block; }
  @media (hover: hover) {
    fieldset:enabled .row:not(.plain):hover .full { display: block; }
    fieldset:enabled .row:not(.plain):hover .half, fieldset:enabled .row:not(.plain) .one:hover ~ .one .full { display: none; }
  }
  label.one:active svg { translate: 0 var(--px, 4px); }
  .one:has(:focus-visible) svg { outline: var(--px, 4px) solid var(--px-focus); outline-offset: var(--px, 4px); }
  .pop svg { animation: pop .3s steps(5); }
  @keyframes pop { 40% { scale: 1.3; } }
  @media (prefers-reduced-motion: reduce) { svg { animation: none !important; } }
`

/**
 * <px-hearts value="3">How was it?</px-hearts>
 * A rating, from 0 to `max` (5 if you don't say). The words inside are its label; without them, use `label`. Choosing the same again takes it back to none.
 * With `readonly` it only shows a value, halves too: a review, or the lives of a game.
 * `model` is heart, star or paw, and `color` is for the full ones. Works like radio buttons, in a form too, and sends a `change` event.
 */
export class PxHearts extends Control {
  static observedAttributes = ['value', 'max', 'readonly', 'required', 'model', 'color', 'label']
  private drawn = ''

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true })
    root.innerHTML = `<style>${STYLE}</style><fieldset><legend class="words"><slot></slot></legend><div class="row"></div></fieldset>`
    root.addEventListener('input', event => { this.choose(Number((event.target as HTMLInputElement).value)) })
    root.addEventListener('change', () => this.tell())
    root.addEventListener('click', event => {
      // A radio button that is already on says nothing when it is chosen again.
      const input = event.target as HTMLInputElement
      if (input.localName !== 'input' || this.required || !(event as MouseEvent).detail || Number(input.value) !== this.held) return
      this.choose(0)
      this.tell('input')
    })
    root.addEventListener('pointerdown', () => { this.held = this.value })
    this.listen(root)
  }
  /** The value when the pointer went down. */
  private held = 0

  get max() { return Math.max(1, Math.round(Number(this.getAttribute('max')) || 5)) }
  set max(max) { this.setAttribute('max', String(max)) }
  get value() { return Math.min(this.max, Math.max(0, Number(this.getAttribute('value')) || 0)) }
  set value(value) { this.setAttribute('value', String(value)) }

  private choose(value: number) {
    this.value = value
    this.shadowRoot!.querySelectorAll('.one').forEach((one, index) => {
      one.classList.remove('pop')
      if (index === value - 1) requestAnimationFrame(() => one.classList.add('pop'))
    })
  }

  protected update() {
    const root = this.shadowRoot!, row = root.querySelector<HTMLElement>('.row')!, fieldset = root.querySelector('fieldset')!
    const { value, max } = this, model = modelOf(this, HEARTS), plain = this.hasAttribute('readonly'), kind = `${model} ${max} ${plain}`
    if (this.drawn !== kind) {
      const art = one(HEARTS[model])
      row.innerHTML = Array.from({ length: max }, (_, index) => plain ? `<span class="one">${art}</span>` : `<label class="one"><input class="hidden" type="radio" name="one" value="${index + 1}" aria-label="${index + 1} / ${max}">${art}</label>`).join('')
      row.classList.toggle('plain', plain)
      this.drawn = kind
    }
    paint(row, '--main', this.getAttribute('color') || HEARTS[model].color)
    fieldset.disabled = this.matches(':disabled')
    fieldset.ariaLabel = this.getAttribute('label')
    name(row, plain ? `${value} / ${max}` : null)
    ;[...row.children].forEach((one, index) => {
      one.classList.toggle('whole', value >= index + .75)
      one.classList.toggle('part', value >= index + .25 && value < index + .75)
      const input = one.querySelector('input')
      if (!input) return
      input.checked = index + 1 === Math.round(value)
      input.required = this.required
    })
    this.internals.setFormValue(value ? String(value) : null, String(value))
    const first = row.querySelector('input')
    if (first) this.judge(first)
    else this.internals.setValidity({})
  }
}
define('px-hearts', PxHearts)
