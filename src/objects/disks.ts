import { CONTROL, Control } from './control'
import { BASE, define, disc, draw, modelOf, picture } from './pixels'

const STYLE = `${BASE}${CONTROL}
  fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
  .row { display: flex; padding: calc(7*var(--px, 4px)) calc(3*var(--px, 4px)) 0; }
  label { position: relative; height: calc(15*var(--px, 4px)); margin-right: calc(-1*var(--px, 4px)); cursor: pointer; transition: translate .15s steps(3); }
  fieldset:enabled label:hover { translate: 0 calc(-2*var(--px, 4px)); }
  fieldset label:has(:checked) { translate: 0 calc(-6*var(--px, 4px)); }
  label:has(:focus-visible) svg { outline: var(--px, 4px) solid var(--px-focus); outline-offset: var(--px, 4px); }
  .front {
    position: relative; display: grid; place-items: center; height: calc(13*var(--px, 4px)); margin: 0 var(--px, 4px) var(--px, 4px); background: var(--px-paper); color: var(--px-ink);
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), inset 0 calc(-2*var(--px, 4px)) var(--px-paper-shade);
  }
  .name:empty { visibility: hidden; }
  .name { min-width: 56%; padding: 1px 10px 3px; background: var(--px-yellow); box-shadow: 0 0 0 var(--px, 4px) var(--px-line); font: 500 max(20px, calc(5*var(--px, 4px)))/1.1 var(--px-title-font); font-variant-ligatures: none; text-align: center; }
  @media (prefers-reduced-motion: reduce) { label { transition: none; } }
`
/** What stands in the box, and how far down its icon goes. */
export const DISKS: Record<'disk' | 'record' | 'book', { top: number; shell: (color: string) => string }> = {
  disk: { top: 4, shell: color => `<path fill="var(--px-line)" d="M0 0h15v1h1v20H0z"/><path fill="${color}" d="M1 1h13v1h1v19H1z"/><path fill="var(--px-shine)" d="M1 1h13v1H2v19H1z"/><path fill="var(--px-paper)" d="M3 3h10v9H3z"/>` },
  record: { top: 7, shell: color => `<path fill="var(--px-ink)" d="${disc(8, 7, 7)}"/><path fill="var(--px-shine)" d="M6 1h4v1H6zM5 3h6v1H5z"/><path fill="var(--px-line)" d="M0 4h16v17H0z"/><path fill="${color}" d="M1 5h14v16H1z"/><path fill="var(--px-shine)" d="M1 5h14v1H2v15H1z"/><path fill="var(--px-paper)" d="M3 6h10v9H3z"/>` },
  book: { top: 4, shell: color => `<path fill="var(--px-line)" d="M1 0h14v1h1v20H0V1h1z"/><path fill="${color}" d="M1 1h14v20H1z"/><path fill="var(--px-shadow)" d="M1 1h1v20H1z"/><path fill="var(--px-yellow)" d="M2 2h1v19H2zM13 2h1v19h-1zM3 2h10v1H3zM3 12h10v1H3z"/><path fill="var(--px-paper)" d="M3 3h10v9H3z"/>` },
}
/** What a disk says when it has no icon: a few written lines. */
const LINES = ['', '#######', '', '######', '', '####']
const text = (value: string) => value.replace(/[&<>"]/g, letter => `&#${letter.charCodeAt(0)};`)

/**
 * <px-disks label="Choose a record" value="a"><px-disk value="a" color="tomato" icon="##/##">Side A</px-disk></px-disks>
 * Pick one of a few. Works like radio buttons, in a form too with a `name`, and sends a `change` event.
 * With `panel="some-id"` on every disk they are tabs: the element with that id shows with its disk, and the others hide.
 * `model` is disk, record or book.
 * An icon is drawn with # for every pixel and / for every new row, up to 8 by 7.
 */
export class PxDisks extends Control {
  static observedAttributes = ['value', 'label', 'model', 'required']
  private changed = new MutationObserver(() => this.render())

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true })
    root.addEventListener('input', event => { this.value = (event.target as HTMLInputElement).value })
    root.addEventListener('change', () => this.tell())
  }

  get value() { return this.getAttribute('value') ?? '' }
  set value(value) { this.setAttribute('value', value) }

  connectedCallback() {
    this.render()
    super.connectedCallback()
    this.changed.observe(this, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['color', 'icon', 'panel'] })
  }
  disconnectedCallback() { this.changed.disconnect() }
  attributeChangedCallback(name?: string) {
    if (!this.shadowRoot!.childElementCount) return
    if (name !== 'value') this.render()
    else this.update()
  }

  protected update() {
    const root = this.shadowRoot!, inputs = [...root.querySelectorAll('input')]
    root.querySelector('fieldset')!.disabled = this.matches(':disabled')
    for (const input of inputs) {
      input.checked = input.value === this.value
      input.required = this.required
    }
    let words = ''
    for (const disk of this.querySelectorAll('px-disk')) {
      const chosen = disk.getAttribute('value') === this.value, panel = disk.getAttribute('panel')
      if (chosen) words = disk.textContent!.trim()
      const shown = panel && (this.getRootNode() as Document).getElementById(panel)
      if (shown) shown.hidden = !chosen
    }
    root.querySelector('.name')!.textContent = words
    this.internals.setFormValue(inputs.some(input => input.checked) ? this.value : null, this.value)
    if (inputs[0]) this.judge(inputs[0])
  }

  private render() {
    const { top, shell } = DISKS[modelOf(this, DISKS)]
    const disks = [...this.querySelectorAll('px-disk')].map(disk => {
      const own = disk.getAttribute('icon')
      const icon = own ? draw(own.split('/'), { '#': 'var(--px-ink)' }, 4, top) : draw(LINES, { '#': 'var(--px-paper-shade)' }, 4, top)
      return `<label><input class="hidden" type="radio" name="disk" value="${text(disk.getAttribute('value') ?? '')}">${picture(16, 21, shell(text(disk.getAttribute('color') ?? 'var(--px-blue)')) + icon)}<span class="hidden">${text(disk.textContent!.trim())}</span></label>`
    })
    this.shadowRoot!.innerHTML = `<style>${STYLE}</style><fieldset><legend class="hidden">${text(this.getAttribute('label') ?? 'Disks')}</legend>
      <div class="row">${disks.join('')}</div><div class="front" aria-hidden="true"><span class="name"></span></div></fieldset>`
    this.update()
  }
}
define('px-disks', PxDisks)
