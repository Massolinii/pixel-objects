import { BASE, CROSS, Element, define, draw, lit, modelOf, outline, paint, picture, shaded } from './pixels'

const COLORS = {
  K: 'var(--px-line)', M: 'var(--main)', L: lit('var(--main)'), D: shaded('var(--main)'), E: 'var(--px-ink)', W: 'var(--px-paper)', O: 'var(--px-coat)', G: 'var(--px-leaf)', Y: 'var(--px-yellow)', B: 'var(--px-blue)',
}
/** Who brings the news. They all look at the words, on their right. */
export const BIRDS = {
  pigeon: {
    color: 'color-mix(in oklab, var(--px-blue) 35%, var(--px-paper-shade))',
    rows: ['......MMMM.....', '.....LMMMMM....', '.....MMMEMMOO..', '.....MMMMMMOOO.', '.....GGGGGM....', '....MGGGGMM....', '..LMMMMMMMMM...', '.LMMMMMMMMMM...', 'DDDDDDMMMMMM...', 'DD.DDDDMMMMM...', '....DDDMMMM....', '......MMMM.....', '.......O.O.....', '......OO.OO....'],
  },
  owl: {
    color: 'var(--px-wood)',
    rows: ['.MM.......MM...', '.MMMMMMMMMMM...', '.MWWWMMMWWWM...', '.MWEEWMWEEWM...', '.MWEEWOWEEWM...', '.MMWWMOMWWMM...', '.DMLLLLLLLMD...', '.DDLDLLDLLDD...', '.DDLLLLLLLDD...', '.DDLDLLDLLDD...', '.DDDLLLLLDDD...', '..DDDDDDDDD....', '...OO...OO.....', '..OOO..OOO.....'],
  },
  parrot: {
    color: 'var(--px-accent)',
    rows: ['.....MMMMM.....', '....LMMMMMM....', '....MMWWMMOO...', '....MMWEMMOOO..', '....MMMWMMOOO..', '....MMMMMM.O...', '...BMMMMMMM....', '..BBBMMYYYM....', '..BBBBMYYYM....', '.YBBBBMYYYM....', '.YYBBBMMYM.....', 'DD.YBB.MM......', 'DD....O.O......', 'D....OO.OO.....'],
  },
}

const STYLE = `${BASE}
  :host { display: block; max-width: 460px; }
  .news { display: flex; align-items: flex-end; gap: calc(4*var(--px, 4px)); }
  .art { flex: none; animation: hop 3.2s steps(1) infinite; }
  .note {
    position: relative; flex: 1; display: flex; align-items: center; gap: calc(2*var(--px, 4px)); min-width: 0; min-height: calc(14*var(--px, 4px)); box-sizing: border-box; margin: var(--px, 4px); padding: calc(2*var(--px, 4px)) calc(4*var(--px, 4px)); background: var(--px-paper);
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow);
  }
  .tail { position: absolute; right: 100%; bottom: calc(5*var(--px, 4px)); }
  .words { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .close { flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin: -6px -12px -6px 0; }
  .close[hidden] { display: none; }
  .close:hover svg { scale: 1.15; }
  .close:focus-visible { outline-offset: calc(-1*var(--px, 4px)); }
  @keyframes hop { 0%, 8%, 16%, 100% { translate: none; } 4%, 12% { translate: 0 calc(-1*var(--px, 4px)); } }
  @media (prefers-reduced-motion: reduce) { .art { animation: none; } }
`
const TAIL = picture(4, 5, '<path fill="var(--px-line)" d="M3 0h1v5H3zM2 1h1v3H2zM0 2h2v1H0z"/><path fill="var(--px-paper)" d="M3 1h1v3H3zM2 2h1v1H2z"/>')
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * <px-bird closable>Your order is on its way.</px-bird>
 * It brings some news, and screen readers say it at once. `closable` adds a button that sends it away; with `seconds` it leaves by itself, but waits while someone is on it.
 * When it leaves it sends a `close` event and then it is gone from the page. `urgent` is for bad news, that cannot wait.
 * `model` is pigeon, owl or parrot, `color` is for its feathers and `close-label` names the button for screen readers.
 * From a script, `notify('Saved!')` makes one fly into the corner of the window.
 */
export class PxBird extends Element {
  static observedAttributes = ['model', 'color', 'closable', 'seconds', 'urgent', 'close-label']
  private timer = 0
  private gone = false

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${STYLE}</style><div class="news"><span class="art"></span><div class="note"><span class="tail">${TAIL}</span><div class="words"><slot></slot></div><button type="button" class="close">${CROSS}</button></div></div>`
    root.querySelector('.close')!.addEventListener('click', () => this.close())
    for (const name of ['pointerenter', 'focusin']) this.addEventListener(name, () => clearTimeout(this.timer))
    for (const name of ['pointerleave', 'focusout']) this.addEventListener(name, () => this.wait())
  }

  get closable() { return this.hasAttribute('closable') }
  set closable(closable) { this.toggleAttribute('closable', Boolean(closable)) }
  get urgent() { return this.hasAttribute('urgent') }
  set urgent(urgent) { this.toggleAttribute('urgent', Boolean(urgent)) }

  connectedCallback() {
    this.gone = false
    this.update()
    this.wait()
  }
  disconnectedCallback() { clearTimeout(this.timer) }
  attributeChangedCallback(name: string) {
    if (!this.isConnected) return
    this.update()
    if (name === 'seconds') this.wait()
  }

  /** Off it goes. */
  async close() {
    if (this.gone) return
    this.gone = true
    clearTimeout(this.timer)
    this.dispatchEvent(new Event('close'))
    if (!still()) await this.animate({ translate: ['0 0', '24px -32px'], opacity: [1, 0] }, { duration: 260, easing: 'steps(6)', fill: 'forwards' }).finished.catch(() => {})
    this.remove()
  }

  private wait() {
    clearTimeout(this.timer)
    const seconds = Number(this.getAttribute('seconds'))
    if (seconds > 0) this.timer = window.setTimeout(() => this.close(), seconds * 1000)
  }
  private update() {
    const root = this.shadowRoot!, art = root.querySelector<HTMLElement>('.art')!, { rows, color } = BIRDS[modelOf(this, BIRDS)], close = root.querySelector<HTMLElement>('.close')!, all = outline(rows)
    art.innerHTML = picture(all[0]!.length, all.length, draw(all, COLORS))
    paint(art, '--main', this.getAttribute('color') || color)
    close.hidden = !this.closable
    close.ariaLabel = this.getAttribute('close-label') ?? 'Close'
    // In the corner of the window it is the corner that speaks.
    root.querySelector('.words')!.role = this.urgent ? 'alert' : this.closest('.px-birds') ? null : 'status'
  }
}
define('px-bird', PxBird)

export interface News { model?: keyof typeof BIRDS; color?: string; seconds?: number; urgent?: boolean; closeLabel?: string }
let corner: HTMLElement | null = null

/**
 * A bird flies into the corner of the window with some news, over everything else, and leaves after a while: `notify('Saved!')`.
 * `seconds` is how long it stays, 5 if you don't say, and 0 to wait for its button. The other options are the attributes of `<px-bird>`. It returns the bird, so that you can `close()` it.
 */
export function notify(words: string, { model, color, seconds = 5, urgent, closeLabel }: News = {}) {
  if (!corner?.isConnected) {
    corner = document.createElement('div')
    corner.className = 'px-birds'
    corner.role = 'status'
    corner.popover = 'manual'
    document.body.append(corner)
  }
  // Shown again, it goes over whatever opened in the meantime.
  if (corner.matches(':popover-open')) corner.hidePopover()
  corner.showPopover()
  const bird = document.createElement('px-bird') as PxBird
  bird.textContent = words
  for (const [name, value] of Object.entries({ model, color, seconds, 'close-label': closeLabel })) if (value !== undefined) bird.setAttribute(name, String(value))
  bird.closable = true
  bird.urgent = Boolean(urgent)
  corner.append(bird)
  if (!still()) bird.animate({ translate: ['60px -40px', '0 0'], opacity: [0, 1] }, { duration: 320, easing: 'steps(7)' })
  bird.addEventListener('close', () => { if (corner!.childElementCount < 2) setTimeout(() => { if (!corner!.childElementCount) corner!.hidePopover() }, 400) })
  return bird
}
