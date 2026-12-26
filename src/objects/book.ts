import { BASE, Element, define, modelOf, paint, picture } from './pixels'

const RING = picture(8, 9, '<path fill="var(--px-line)" d="M2 0h4v1h1v7H5V2H3v4H1V1h1zM1 6h2v3H1zM5 6h2v3H5z"/><path fill="var(--px-paper-shade)" d="M2 1h4v1H2z"/>')
const HORNS = picture(30, 12, '<path fill="var(--px-line)" d="M2 0h3v3H4v1h1v1h1v1h1v1h1v1h1v1h1v1h1v2H9v-1H8v-1H7V9H6V8H5V7H4V6H3V4H2zM25 0h3v4h-1v2h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-2h1V9h1V8h1V7h1V6h1V5h1V4h1V3h-1z"/><path fill="var(--px-line)" d="M10 10h10v2H10z"/>')
/** The models, with what stands on top of each one. */
export const BOOKS = { book: '', notebook: RING.repeat(24), tv: HORNS }
const arrow = (d: string) => picture(5, 7, `<path fill="currentColor" d="${d}"/>`)
const BACK = arrow('M3 0h2v7H3V6H2V5H1V4H0V3h1V2h1V1h1z'), NEXT = arrow('M0 0h2v1h1v1h1v1h1v1H4v1H3v1H2v1H0z')

const STYLE = `${BASE}
  :host { display: block; }
  section {
    --cover: var(--main, var(--px-accent)); position: relative; display: flex; flex-direction: column; margin: var(--px, 4px); padding: calc(2*var(--px, 4px)); background: var(--cover);
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), inset 0 var(--px, 4px) var(--px-shine), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow);
  }
  .pages { position: relative; display: grid; overflow: hidden; background: var(--px-paper); box-shadow: 0 0 0 var(--px, 4px) var(--px-line); touch-action: pan-y pinch-zoom; }
  ::slotted(*) { grid-area: 1 / 1; min-width: 0; box-sizing: border-box; margin: 0 !important; padding: calc(4*var(--px, 4px)); }
  ::slotted(:not([data-open])) { visibility: hidden; }
  ::slotted(:is(img, video, picture, iframe, canvas)) { display: block; width: 100%; height: 100%; padding: 0; object-fit: cover; }
  .leaf { position: absolute; inset: 0; visibility: hidden; background: var(--px-paper-shade); box-shadow: inset calc(-1*var(--px, 4px)) 0 var(--px-line); transform-origin: 0 0; }
  .foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .count { font-weight: 700; font-variant-numeric: lining-nums tabular-nums; }
  .foot button { display: grid; place-items: center; min-width: 52px; min-height: 44px; }
  .foot button:hover svg { scale: 1.15; }
  .foot button:active svg { translate: 0 var(--px, 4px); }
  .foot button:disabled { visibility: hidden; }
  .foot button:focus-visible { outline-offset: calc(-2*var(--px, 4px)); }
  .top { position: absolute; left: 0; right: 0; bottom: 100%; display: flex; justify-content: center; pointer-events: none; }
  .top svg { flex: none; }

  /* The spine is on the left, the other pages are on the right. */
  .book { padding: calc(2*var(--px, 4px)) calc(5*var(--px, 4px)) calc(2*var(--px, 4px)) calc(5*var(--px, 4px)); box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), inset calc(3*var(--px, 4px)) 0 var(--px-shadow), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow); }
  .book .sheets { background: var(--px-paper); box-shadow: 0 0 0 var(--px, 4px) var(--px-line), var(--px, 4px) var(--px, 4px) 0 var(--px, 4px) var(--px-paper-shade), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) 0 var(--px, 4px) var(--px-line); }
  .book .pages { box-shadow: none; }
  .book .foot { margin-top: calc(3*var(--px, 4px)); color: var(--on-main); }

  .notebook { margin-top: calc(6*var(--px, 4px)); padding: 0; background: var(--px-paper); box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 calc(3*var(--px, 4px)) var(--cover), 0 calc(4*var(--px, 4px)) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), calc(-1*var(--px, 4px)) calc(3*var(--px, 4px)) var(--px-line), var(--px, 4px) calc(3*var(--px, 4px)) var(--px-line); margin-bottom: calc(4*var(--px, 4px)); }
  .notebook .pages { padding-top: calc(4*var(--px, 4px)); box-shadow: none; }
  .notebook .top { bottom: calc(100% - 5*var(--px, 4px)); overflow: hidden; margin-inline: calc(3*var(--px, 4px)); height: calc(9*var(--px, 4px)); flex-wrap: wrap; justify-content: space-evenly; z-index: 1; }
  .notebook .leaf { transform-origin: 0 0; box-shadow: inset 0 calc(-1*var(--px, 4px)) var(--px-line); }

  .tv { margin-top: calc(12*var(--px, 4px)); padding: calc(4*var(--px, 4px)) calc(4*var(--px, 4px)) var(--px, 4px); color: var(--on-main); }
  .tv .pages { background: var(--px-ink); color: var(--px-paper); }
  .tv .foot { margin-top: calc(2*var(--px, 4px)); }
  .tv .leaf { background: conic-gradient(var(--px-paper) 25%, var(--px-ink) 0 50%, var(--px-paper-shade) 0 75%, var(--px-ink) 0) 0 0 / calc(3*var(--px, 4px)) calc(2*var(--px, 4px)); box-shadow: none; }
`

/**
 * <px-book label="Photos"><img src="…" alt="…"><p>Your words</p></px-book>
 * Everything you put in it is a page, seen one at a time: pictures, words or whole pieces of a site. It turns with its buttons, with the arrow keys or with a finger.
 * `page` is the one that is open, from 1, and a `change` event tells when it turns. With `loop` the first comes after the last.
 * `model` is book, notebook or tv, and `color` is for the cover or the case. `label` says what it is to screen readers, `back-label` and `next-label` name its buttons.
 */
export class PxBook extends Element {
  static observedAttributes = ['page', 'loop', 'model', 'color', 'label', 'back-label', 'next-label']
  private changed = new MutationObserver(() => this.update())

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${STYLE}</style><section role="group" aria-roledescription="carousel"><span class="top" aria-hidden="true"></span><div class="sheets"><div class="pages" aria-live="polite"><slot></slot><span class="leaf"></span></div></div>
      <div class="foot"><button type="button" class="back">${BACK}</button><span class="count"></span><button type="button" class="next">${NEXT}</button></div></section>`
    root.querySelector('.back')!.addEventListener('click', () => this.turn(-1))
    root.querySelector('.next')!.addEventListener('click', () => this.turn(1))
    root.querySelector('.foot')!.addEventListener('keydown', event => {
      const way = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, -1 | 1>)[(event as KeyboardEvent).key]
      if (!way) return
      event.preventDefault()
      this.turn(way)
    })
    // A finger that goes sideways turns the page; up and down it scrolls, as always.
    const pages = root.querySelector<HTMLElement>('.pages')!
    let from: number | null = null
    pages.addEventListener('pointerdown', event => { from = event.pointerType === 'mouse' ? null : event.clientX })
    pages.addEventListener('pointercancel', () => { from = null })
    pages.addEventListener('pointerup', event => {
      if (from !== null && Math.abs(event.clientX - from) > 40) this.turn(event.clientX < from ? 1 : -1)
      from = null
    })
  }

  /** How many pages there are. */
  get pages() { return this.children.length }
  get page() { return Math.min(Math.max(1, this.pages), Math.max(1, Math.round(Number(this.getAttribute('page'))) || 1)) }
  set page(page) { this.setAttribute('page', String(page)) }
  get loop() { return this.hasAttribute('loop') }
  set loop(loop) { this.toggleAttribute('loop', Boolean(loop)) }

  connectedCallback() {
    this.update()
    this.changed.observe(this, { childList: true })
  }
  disconnectedCallback() { this.changed.disconnect() }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private turn(way: 1 | -1) {
    const next = this.page + way, { pages } = this
    if (pages < 2 || !this.loop && (next < 1 || next > pages)) return
    const root = this.shadowRoot!, focused = root.activeElement as HTMLButtonElement | null
    this.page = (next - 1 + pages) % pages + 1
    // At the end the button goes away: the keyboard moves to the other one.
    if (focused?.disabled) root.querySelector<HTMLElement>(way > 0 ? '.back' : '.next')!.focus({ preventScroll: true })
    this.dispatchEvent(new Event('change', { bubbles: true }))
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const model = modelOf(this, BOOKS), closed = model === 'notebook' ? '1 0' : '0 1', leaf = root.querySelector('.leaf')!
    leaf.animate(model === 'tv' ? [{ visibility: 'visible', backgroundPosition: '0 0' }, { visibility: 'visible', backgroundPosition: '20px 28px' }] : [{ visibility: 'visible', scale: '1 1' }, { visibility: 'visible', scale: closed }], { duration: model === 'tv' ? 200 : 280, easing: 'steps(6)', direction: way > 0 ? 'normal' : 'reverse' })
  }

  private update() {
    const root = this.shadowRoot!, section = root.querySelector('section')!, { page, pages, loop } = this, model = modelOf(this, BOOKS), color = this.getAttribute('color')
    ;[...this.children].forEach((child, index) => child.toggleAttribute('data-open', index === page - 1))
    if (section.className !== model) root.querySelector('.top')!.innerHTML = BOOKS[model]
    section.className = model
    paint(section, '--main', color)
    paint(section, '--on-main', `oklch(from ${color || 'var(--px-accent)'} clamp(.2, (.62 - l) * 1000, .99) .03 h)`)
    section.ariaLabel = this.getAttribute('label')
    root.querySelector('.count')!.textContent = `${page} / ${pages}`
    root.querySelector<HTMLElement>('.foot')!.hidden = pages < 2
    for (const [selector, end, attribute, otherwise] of [['.back', 1, 'back-label', 'Page before'], ['.next', pages, 'next-label', 'Next page']] as const) {
      const button = root.querySelector<HTMLButtonElement>(selector)!
      button.ariaLabel = this.getAttribute(attribute) ?? otherwise
      button.disabled = !loop && page === end
    }
  }
}
define('px-book', PxBook)
