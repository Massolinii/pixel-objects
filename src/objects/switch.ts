import { CONTROL, Control, WORDS } from './control'
import { BASE, define, modelOf, paint, picture } from './pixels'

const KNOB = '<path fill="var(--px-line)" d="M2 1h8v1h1v8h-1v1H2v-1H1V2h1z"/><path fill="var(--px-paper)" d="M2 2h8v8H2z"/><path fill="var(--px-shine)" d="M2 2h8v1H3v7H2z"/><path fill="var(--px-paper-shade)" d="M5 5h1v3H5zM7 5h1v3H7z"/>'

/** The models: size, and a drawing whose parts change with .on, .off and .moves. */
export const SWITCHES = {
  slide: { width: 24, height: 12, art: `<path fill="var(--px-line)" d="M2 0h20v1h1v1h1v8h-1v1h-1v1H2v-1H1v-1H0V2h1V1h1z"/><path class="fill" d="M2 1h20v1h1v8h-1v1H2v-1H1V2h1z"/><g class="moves" style="--by:12px 0">${KNOB}</g>` },
  lever: { width: 16, height: 26, art: `<path fill="var(--px-line)" d="M0 3h16v20H0z"/><path fill="var(--px-paper)" d="M1 4h14v18H1z"/><path fill="var(--px-paper-shade)" d="M1 20h14v2H1z"/><path fill="var(--px-line)" d="M6 7h4v12H6zM2 5h1v1H2zM13 5h1v1h-1z"/><path class="fill" d="M7 8h2v10H7z"/>
    <g class="off"><path fill="var(--px-paper-shade)" d="M7 13h2v7H7z"/><path fill="var(--px-line)" d="M5 19h6v1h1v5h-1v1H5v-1H4v-5h1z"/><path fill="var(--px-paper-shade)" d="M5 20h6v5H5z"/></g>
    <g class="on"><path fill="var(--px-paper-shade)" d="M7 6h2v7H7z"/><path fill="var(--px-line)" d="M5 0h6v1h1v5h-1v1H5V6H4V1h1z"/><path fill="var(--px-accent)" d="M5 1h6v5H5z"/><path fill="var(--px-shine)" d="M5 1h2v2H5z"/></g>` },
  box: { width: 15, height: 14, art: `<path fill="var(--px-line)" d="M0 1h13v13H0z"/><path fill="var(--px-paper)" d="M1 2h11v11H1z"/><path fill="var(--px-paper-shade)" d="M1 2h11v1H2v10H1z"/>
    <g class="on"><path fill="var(--px-line)" d="M12 0h3v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3V9H2V6h3v1h1v1h1V7h1V6h1V5h1V4h1V3h1V2h0z"/><path class="fill" d="M12 1h2v2h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H5V9H4V8H3V7h1v1h1v1h2V8h1V7h1V6h1V5h1V4h1z"/></g>` },
}

const STYLE = `${BASE}${CONTROL}
  label { display: inline-flex; align-items: center; gap: 12px; min-height: 44px; cursor: pointer; }
  .art { flex: none; }
  input:focus-visible + .art { outline: var(--px, 4px) solid var(--px-focus); outline-offset: var(--px, 4px); }
  .fill { fill: var(--px-paper-shade); }
  input:checked + .art .fill { fill: var(--on, var(--px-leaf)); }
  .on, input:checked + .art .off { display: none; }
  input:checked + .art .on { display: block; }
  .moves { transition: translate .12s steps(4); }
  input:checked + .art .moves { translate: var(--by); }
  @media (prefers-reduced-motion: reduce) { .moves { transition: none; } }
`

/**
 * <px-switch checked>Sound</px-switch>
 * On or off. The words inside are its label; without them, use `label`. In a form it counts as a checkbox, with its `name` and `value`. Sends a `change` event.
 * `model` is slide, lever or box, and `color` is for when it is on. With `required` the form waits until it is on.
 */
export class PxSwitch extends Control {
  static observedAttributes = ['checked', 'model', 'color', 'value', 'label', 'required']
  protected get kept() { return 'checked' }

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true })
    root.innerHTML = `<style>${STYLE}</style><label><input type="checkbox" role="switch" class="hidden"><span class="art"></span>${WORDS}</label>`
    const input = root.querySelector('input')!
    input.addEventListener('input', () => { this.checked = input.checked })
    input.addEventListener('change', () => this.tell())
    this.listen(root)
  }

  get checked() { return this.hasAttribute('checked') }
  set checked(checked) { this.toggleAttribute('checked', Boolean(checked)) }
  get value() { return this.getAttribute('value') ?? 'on' }
  set value(value) { this.setAttribute('value', value) }

  formStateRestoreCallback(state: unknown) { this.checked = state === 'on' }

  protected update() {
    const art = this.shadowRoot!.querySelector<HTMLElement>('.art')!
    const model = modelOf(this, SWITCHES)
    if (art.dataset.model !== model) {
      const { width, height, art: drawing } = SWITCHES[model]
      art.dataset.model = model
      art.innerHTML = picture(width, height, drawing)
    }
    paint(art, '--on', this.getAttribute('color'))
    const input = this.shadowRoot!.querySelector('input')!
    input.checked = this.checked
    this.follow(input)
    this.internals.setFormValue(this.checked ? this.value : null, this.checked ? 'on' : 'off')
    this.judge(input)
  }
}
define('px-switch', PxSwitch)
