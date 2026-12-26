import { BASE, CROSS, Element, define, draw, modelOf, paint, picture, pixelOf, readableOn } from './pixels'

const COLORS = { K: 'var(--px-line)', L: 'var(--px-paper)', S: 'var(--px-paper-shade)', R: 'var(--px-accent)', W: 'var(--px-shine)' }
const drawing = (rows: string[]) => picture(rows[0]!.length, rows.length, draw(rows, COLORS))
/** The models, with the piece that each one adds: a pin, a stand, a tail. */
export const WINDOWS = {
  window: '',
  note: drawing(['..KKKK..', '.KRRRRK.', 'KRWWRRRK', 'KRWRRRRK', 'KRRRRRRK', '.KRRRRK.', '..KKKK..']),
  screen: drawing(['......KSSSSSSSSK......', '......KSSSSSSSSK......', '......KSSSSSSSSK......', '.KKKKKKSSSSSSSSKKKKKK.', 'KSSSSSSSSSSSSSSSSSSSSK', 'KKKKKKKKKKKKKKKKKKKKKK']),
  speech: drawing(['KLLLLLLK', 'KLLLLLK.', 'KLLLLK..', 'KLLLK...', 'KLLK....', 'KLK.....', 'KK......']),
}

const STYLE = `${BASE}
  :host { display: block; translate: var(--x, 0) var(--y, 0); }
  :host([popover]) { position: fixed; inset: 0; width: fit-content; height: fit-content; margin: auto; padding: 0; border: 0; overflow: visible; background: none; }
  :host([popover]:not(:popover-open)) { display: none; }
  section {
    margin: var(--px, 4px); background: var(--px-paper);
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line),
      calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow);
  }
  header {
    display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: calc(9*var(--px, 4px)); padding-left: calc(3*var(--px, 4px));
    background: var(--bar, var(--px-accent)); color: var(--on-bar, var(--px-on-accent)); cursor: grab; touch-action: none; user-select: none;
    box-shadow: inset 0 var(--px, 4px) var(--px-shine), 0 var(--px, 4px) var(--px-line);
  }
  header.moving { cursor: grabbing; }
  h2 { flex: 1; min-width: 0; margin: 0; font: 500 24px/1.1 var(--px-title-font); font-variant-ligatures: none; overflow-wrap: anywhere; }
  .grip { align-self: stretch; min-width: 44px; cursor: inherit; }
  .grip::before {
    content: ''; display: block; width: var(--px, 4px); height: var(--px, 4px); margin: auto; background: currentColor;
    box-shadow: calc(-2*var(--px, 4px)) 0, calc(2*var(--px, 4px)) 0, 0 calc(2*var(--px, 4px)), calc(-2*var(--px, 4px)) calc(2*var(--px, 4px)), calc(2*var(--px, 4px)) calc(2*var(--px, 4px));
    translate: 0 calc(-1*var(--px, 4px));
  }
  .grip:focus-visible { outline-color: currentColor; outline-offset: calc(-2*var(--px, 4px)); }
  .close { flex: none; display: grid; place-items: center; align-self: stretch; min-width: 44px; cursor: pointer; }
  .grip + .close { margin-left: -12px; }
  .close:hover svg { scale: 1.15; }
  .close:active svg { translate: 0 var(--px, 4px); }
  .close:focus-visible { outline-color: currentColor; outline-offset: calc(-2*var(--px, 4px)); }
  :host(:not([closable])) .close { display: none; }
  .body { padding: calc(5*var(--px, 4px)) calc(4*var(--px, 4px)) calc(4*var(--px, 4px)); }
  :host([fixed]) header { cursor: default; touch-action: auto; }
  :host([fixed]) .grip { display: none; }
  section { position: relative; }
  .extra { position: absolute; pointer-events: none; }

  .note { background: var(--bar, var(--px-yellow)); color: var(--on-bar, var(--px-ink)); }
  .note header { min-height: calc(13*var(--px, 4px)); padding-top: calc(4*var(--px, 4px)); background: none; color: inherit; box-shadow: none; }
  .note .extra { left: calc(50% - 4*var(--px, 4px)); top: calc(-3*var(--px, 4px)); }
  .note .body { padding-top: var(--px, 4px); }

  .screen { margin-bottom: calc(7*var(--px, 4px)); padding: 0 calc(3*var(--px, 4px)) calc(3*var(--px, 4px)); background: var(--bar, var(--px-paper-shade)); color: var(--on-bar, var(--px-ink)); }
  .screen header { padding-left: 0; background: none; color: inherit; box-shadow: none; }
  .screen .body { background: var(--px-ink); color: var(--px-paper); box-shadow: 0 0 0 var(--px, 4px) var(--px-line); }
  .screen .extra { left: calc(50% - 11*var(--px, 4px)); top: 100%; }

  .speech { margin-bottom: calc(8*var(--px, 4px)); }
  .speech header { background: none; color: inherit; box-shadow: none; }
  .speech .extra { left: calc(6*var(--px, 4px)); top: 100%; }
  .speech .body { padding-top: var(--px, 4px); }
`

/** The window that is over the others. */
let top = 0

/**
 * <px-window heading="Hello">content</px-window>
 * Moves by the bar or with the arrow keys, and never leaves its parent. `fixed` keeps it still. Where there are more, the one you touch comes to the front.
 * `closable` adds a button that hides it and sends a `close` event; stop that with `preventDefault()` to keep it open.
 * Inside a `<dialog class="px-dialog">` it is a dialog, and with the `popover` attribute it opens from a button: the same button closes those too.
 * `model` is window, note, screen or speech; `color` is for the bar, or for the whole note.
 * `move-label` and `close-label` are what screen readers say for the handle and the button.
 */
export class PxWindow extends Element {
  static observedAttributes = ['heading', 'move-label', 'close-label', 'model', 'color']
  private x = 0
  private y = 0
  private resized = new ResizeObserver(() => this.move(this.x, this.y))

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${STYLE}</style><section aria-labelledby="title"><header><h2 id="title"></h2>
      <button type="button" class="grip"></button><button type="button" class="close">${CROSS}</button></header><div class="body"><slot></slot></div><span class="extra"></span></section>`
    const bar = root.querySelector('header')!, cross = root.querySelector('.close')!
    let start: { x: number; y: number } | null = null
    bar.addEventListener('pointerdown', event => {
      if (event.button || this.fixed || event.composedPath().includes(cross)) return
      start = { x: event.clientX - this.x, y: event.clientY - this.y }
      bar.setPointerCapture(event.pointerId)
      bar.classList.add('moving')
    })
    bar.addEventListener('pointermove', event => { if (start) this.move(event.clientX - start.x, event.clientY - start.y) })
    bar.addEventListener('lostpointercapture', () => { start = null; bar.classList.remove('moving') })
    root.querySelector('.grip')!.addEventListener('keydown', event => {
      const { key } = event as KeyboardEvent
      const step = 4 * pixelOf(this)
      const way = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, [number, number]>)[key]
      if (!way && key !== 'Home') return
      event.preventDefault()
      if (way) this.move(this.x + way[0], this.y + way[1])
      else this.move(0, 0)
    })
    cross.addEventListener('click', () => this.close())
    this.addEventListener('pointerdown', this.raise)
    this.addEventListener('focusin', this.raise)
  }

  get fixed() { return this.hasAttribute('fixed') }
  set fixed(fixed) { this.toggleAttribute('fixed', Boolean(fixed)) }
  get closable() { return this.hasAttribute('closable') }
  set closable(closable) { this.toggleAttribute('closable', Boolean(closable)) }

  connectedCallback() {
    this.update()
    if (this.parentElement) this.resized.observe(this.parentElement)
  }
  disconnectedCallback() { this.resized.disconnect() }
  attributeChangedCallback() { this.update() }

  /** Closes the dialog or the popover it is in, or else hides it. */
  close() {
    if (!this.dispatchEvent(new Event('close', { cancelable: true }))) return
    const parent = this.parentElement
    if (parent instanceof HTMLDialogElement) parent.close()
    else if (this.matches(':popover-open')) this.hidePopover()
    else if (parent?.matches(':popover-open')) parent.hidePopover()
    else this.hidden = true
  }

  private raise = () => {
    if (this.fixed || top && Number(this.style.zIndex) === top) return
    const others = [...this.parentElement?.children ?? []].filter(child => child instanceof PxWindow && !child.fixed)
    if (others.length > 1) this.style.zIndex = String(++top)
  }

  private update() {
    const model = modelOf(this, WINDOWS), color = this.getAttribute('color'), heading = this.getAttribute('heading')
    const section = this.shadowRoot!.querySelector('section')!, parent = this.parentElement
    section.className = model
    section.querySelector('.extra')!.innerHTML = WINDOWS[model]
    paint(section, '--bar', color)
    paint(section, '--on-bar', color && readableOn(color))
    this.shadowRoot!.querySelector('h2')!.textContent = heading
    this.shadowRoot!.querySelector('.grip')!.setAttribute('aria-label', this.getAttribute('move-label') ?? 'Move this window with the arrow keys')
    this.shadowRoot!.querySelector('.close')!.setAttribute('aria-label', this.getAttribute('close-label') ?? 'Close')
    // The dialog has the same name as its window.
    if (parent instanceof HTMLDialogElement && !parent.hasAttribute('aria-labelledby')) parent.ariaLabel = heading
  }

  /** Distance from the starting place, in css pixels. It snaps to the pixel grid. */
  move(x: number, y: number) {
    const box = this.getBoundingClientRect(), parent = this.parentElement!
    if (!box.width) return
    // A dialog is as big as its window: there it can go all over the screen.
    const area = this.matches('[popover]') || parent.matches('dialog, [popover]') ? new DOMRect(0, 0, innerWidth, innerHeight) : parent.getBoundingClientRect()
    const pixel = pixelOf(this)
    const keep = (value: number, now: number, from: number, to: number, areaFrom: number, areaTo: number) => {
      const low = Math.min(0, areaFrom - (from - now)), high = Math.max(0, areaTo - (to - now))
      return Math.trunc(Math.max(low, Math.min(high, value)) / pixel) * pixel
    }
    this.x = keep(x, this.x, box.left, box.right, area.left, area.right)
    this.y = keep(y, this.y, box.top, box.bottom, area.top, area.bottom)
    this.style.setProperty('--x', `${this.x}px`)
    this.style.setProperty('--y', `${this.y}px`)
  }
}
define('px-window', PxWindow)
