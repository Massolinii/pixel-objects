import { BASE, Element, define, disc, modelOf, paint, picture } from './pixels'

const STYLE = `${BASE}
  button { position: relative; z-index: 1; }
  .wire { position: absolute; left: calc(12*var(--px, 4px)); bottom: 100%; width: calc(2*var(--px, 4px)); height: var(--px-wire, 0px); background: var(--px-line); }
  .light { position: absolute; top: calc(29*var(--px, 4px)); left: 50%; translate: -50% 0; pointer-events: none; }
  .light svg { opacity: .42; }
  .cord { transition: translate .12s steps(3); }
  button:hover .cord { translate: 0 1px; }
  button:active .cord { translate: 0 3px; }
  :host([off]) .light { display: none; }
  .bulb, .glow { fill: var(--px-yellow); }
  :host([off]) .bulb { fill: var(--px-paper-shade); }
  :host([off]) .glow { display: none; }
`
const cord = (x: number, y: number) => `<g class="cord"><path fill="var(--px-line)" d="M${x} ${y}h1v9h-1zM${x - 2} ${y + 9}h5v5h-5z"/><path fill="var(--px-accent)" d="M${x - 1} ${y + 10}h3v3h-3z"/></g>`
const BULB = '<path class="bulb" d="M9 26h8v2h-1v1h-6v-1H9z"/>'
/** A shade that opens two rows at a time: these are its widths. */
const CONE = [6, 10, 12, 16, 18, 22, 24]
const cone = (inside: number) => CONE.map((width, step) => `M${13 - width / 2 + inside} ${13 + step * 2}h${width - inside * 2}v2h-${width - inside * 2}z`).join('')

export const LAMPS = {
  dome: `<path fill="var(--px-line)" d="M12 0h2v13h-2zM8 12h10v2h3v3h2v4h2v5H1v-5h2v-4h2v-3h3z"/>
    <path fill="var(--shade, var(--px-blue))" d="M9 13h8v2h3v3h2v4h1v2H3v-2h1v-4h2v-3h3z"/><path fill="var(--px-shine)" d="M9 13h3v2h-2v3H8v4H6v-4h1v-3h2z"/>${BULB}${cord(21, 26)}`,
  cone: `<path fill="var(--px-line)" d="M12 0h2v13h-2zM10 12h6v1h-6z${cone(0)}M1 27h24v1H1z"/><path fill="var(--shade, var(--px-accent))" d="${cone(1)}"/>
    <path fill="var(--px-shine)" d="M11 13h1v2h-1zM9 15h2v2H9zM8 17h2v2H8zM6 19h2v2H6zM5 21h2v2H5zM3 23h2v2H3zM2 25h2v2H2z"/><path class="bulb" d="M9 28h8v1H9z"/>${cord(21, 27)}`,
  lantern: `<path fill="var(--px-line)" d="M12 0h2v4h-2zM9 3h8v2H9zM9 25h8v2H9z${disc(13, 15, 11)}"/><path fill="var(--shade, var(--px-accent))" d="${disc(13, 15, 10)}"/>
    <path class="glow" d="${disc(13, 15, 6)}"/><path fill="var(--px-shadow)" d="M5 10h16v1H5zM3 15h20v1H3zM5 20h16v1H5z"/><path class="bulb" d="M10 27h6v1h-6z"/>${cord(15, 26)}`,
  bulb: `<path fill="var(--px-line)" d="M12 0h2v9h-2zM10 8h6v7h-6zM16 11h6v1h-6z${disc(13, 21, 7)}"/><path fill="var(--shade, var(--px-wood-shade))" d="M11 9h4v5h-4z"/>
    <path class="bulb" d="${disc(13, 21, 6)}"/><path fill="var(--px-shine)" d="M10 17h2v1h-1v3h-1z"/>${cord(21, 12)}`,
}

/** Light that opens in steps, for as many pixels as it has to reach down. */
function beam(height: number) {
  const steps = Math.ceil(height / 7)
  const width = 20 + (steps - 1) * 4
  const rows = Array.from({ length: steps }, (_, step) => {
    const wide = 20 + step * 4
    return `M${(width - wide) / 2} ${step * 7}h${wide}v${Math.min(7, height - step * 7)}h-${wide}z`
  })
  return picture(width, height, `<path fill="var(--px-yellow)" d="${rows.join('')}"/>`)
}

/** Where the choice is kept, in the browser of whoever visits. */
const KEPT = 'px-light'
const kept = () => { try { return localStorage.getItem(KEPT) } catch { return null } }
const dark = globalThis.matchMedia?.('(prefers-color-scheme: dark)')

/**
 * <px-lamp beam="40"></px-lamp>
 * Pull the cord to turn it off and on. It sends a `change` event and sets data-light="on | off" on the whole page.
 * With `auto` it starts, and goes on, like the device: off when that is dark. With `remember` the choice is still there on the next visit, and on the other pages of the site.
 * `model` is dome, cone, lantern or bulb, and `color` is for its shade.
 * `label` is its name for screen readers.
 */
export class PxLamp extends Element {
  static observedAttributes = ['off', 'beam', 'label', 'model', 'color']

  private art = ''
  /** It knows how the light of the page is. */
  private ready = false

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${STYLE}</style><span class="wire"></span><span class="light"></span>
      <button type="button" role="switch"></button>`
    root.querySelector('button')!.addEventListener('click', () => {
      this.light(!this.on)
      if (this.hasAttribute('remember')) try { localStorage.setItem(KEPT, this.on ? 'on' : 'off') } catch { /* The browser keeps nothing: the choice is for this page only. */ }
      this.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }

  get on() { return !this.hasAttribute('off') }
  set on(on) { this.toggleAttribute('off', !on) }
  get off() { return !this.on }
  set off(off) { this.on = !off }

  connectedCallback() {
    const choice = this.hasAttribute('remember') ? kept() : null
    if (choice) this.light(choice === 'on')
    else if (this.hasAttribute('auto') && dark) this.light(!dark.matches)
    else if (document.documentElement.dataset.light === 'off') this.on = false
    if (this.hasAttribute('auto')) dark?.addEventListener('change', this.follow)
    this.ready = true
    this.update()
  }
  disconnectedCallback() { dark?.removeEventListener('change', this.follow) }
  /** The attributes it is born with get here first: until it has read the light of the page, it must not change it. */
  attributeChangedCallback() { if (this.ready && this.isConnected) this.update() }

  /** There is one light in the room, so every lamp follows. */
  private light(on: boolean) {
    this.on = on
    document.querySelectorAll(this.localName).forEach(lamp => lamp.toggleAttribute('off', !on))
  }
  /** The device went dark or light. A choice made by hand counts more. */
  private follow = () => {
    if (this.hasAttribute('remember') && kept()) return
    this.light(!dark!.matches)
    this.dispatchEvent(new Event('change', { bubbles: true }))
  }

  private update() {
    const button = this.shadowRoot!.querySelector('button')!
    const art = picture(26, 40, LAMPS[modelOf(this, LAMPS)])
    if (this.art !== art) button.innerHTML = this.art = art
    paint(button, '--shade', this.getAttribute('color'))
    button.setAttribute('aria-checked', String(this.on))
    button.setAttribute('aria-label', this.getAttribute('label') ?? 'Light')
    this.shadowRoot!.querySelector('.light')!.innerHTML = beam(Math.max(0, Number(this.getAttribute('beam') ?? 40) || 0))
    document.documentElement.dataset.light = this.on ? 'on' : 'off'
  }
}
define('px-lamp', PxLamp)
