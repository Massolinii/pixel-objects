import { ICONS } from './icon'
import { BASE, Element, define, draw, modelOf, outline, paint, picture } from './pixels'

const COLORS = {
  K: 'var(--px-line)', D: 'var(--px-line)', W: 'var(--px-paper)', I: 'var(--px-paper-shade)', Y: 'var(--px-yellow)', O: 'var(--px-wood-shade)', L: 'var(--px-blue)', V: 'var(--px-glass)',
  C: 'var(--px-accent-light)', R: 'var(--px-accent)', M: 'var(--px-leaf)', B: 'var(--main)', S: 'color-mix(in oklab, var(--main) 68%, var(--px-ink))',
}
/** Seen from the side, and going to the right. */
export const RIDES = {
  car: {
    rows: [
      '.....BBBBBBBB.......',
      '....BBVVVBVVVB......',
      '...BBVVVVBVVVVB.....',
      '.BBBBBBBBBBBBBBBBBB.',
      'BBBBBBBBBBBBBBBBBBBY',
      'BBBBBBWBBBBBBWBBBBBY',
      'SSSDDDSSSSSSSDDDSSSS',
      '.SDDIDDSSSSSDDIDDSS.',
      '..DDIDD.....DDIDD...',
      '...DDD.......DDD....',
    ],
    color: 'var(--px-yellow)',
  },
  train: {
    rows: [
      'BBBBBBBBBBBBBBBBBBB...', 'BBBBBBBBBBBBBBBBBBBB..', 'BVVVBVVVBVVVBVVVBVVVB.', 'BVVVBVVVBVVVBVVVBVVVBB', 'BBBBBBBBBBBBBBBBBBBBBB', 'WWWWWWWWWWWWWWWWWWWWWY', 'BBBBBBBBBBBBBBBBBBBBBB', 'SSSSSSSSSSSSSSSSSSSSS.', '..DD..DD......DD..DD..',
    ],
    color: 'var(--px-accent)',
  },
  ship: {
    rows: [
      '.........RR....RR.........',
      '.........II....II.........',
      '.........II....II.........',
      '......WWWWWWWWWWWWW.......',
      '......WVWWVWWVWWVWW.......',
      '....WWWWWWWWWWWWWWWWW.....',
      '....WVWWVWWVWWVWWVWWW.....',
      'BBBBBBBBBBBBBBBBBBBBBBBBBB',
      '.BBYBBBYBBBYBBBYBBBBBBBBB.',
      '..BBBBBBBBBBBBBBBBBBBBBB..',
      '..SSSSSSSSSSSSSSSSSSSSS...',
    ],
    color: 'var(--px-accent)',
  },
  plane: {
    rows: [
      'BB........................',
      'BBB.......................',
      'BBBB......................',
      'WBBBWWWWWWWWWWWWWWWWW.....',
      'WWWWWWWWWWWWWWWWWWWWVVW...',
      'WWWWVWVWVWVWVWVWVWWWVVVWW.',
      '.WWWWWWWWWWWWWWWWWWWWWWWWW',
      '..IIIIIIIBBBBBIIIIIIIIIII.',
      '........BBBBB.............',
      '.......BBBB...............',
      '......SSS.................',
    ],
    color: 'var(--px-accent)',
  },
}
const drawn = (rows: string[]) => {
  const all = outline(rows)
  return picture(all[0]!.length, all.length, draw(all, COLORS))
}
const PIN = ICONS.pin.split('/')
const BARRIER = ['RRWWRRWWRR', 'WRRWWRRWWR', '.O......O.', '.O......O.', '.O......O.']

const STYLE = `${BASE}
  :host { width: calc(72*var(--unit)); max-width: 100%; --unit: var(--px, 4px); --end: ${PIN[0]!.length + 3}; }
  .trip { position: relative; height: calc(20*var(--unit)); }
  .way { position: absolute; inset: auto 0 0; height: calc(4*var(--unit)); background: repeating-linear-gradient(90deg, var(--px-paper) 0 calc(4*var(--unit)), transparent 0 calc(8*var(--unit))) 0 calc(2*var(--unit)) / 100% var(--unit) no-repeat, linear-gradient(var(--px-line) var(--unit), var(--px-wood-shade) 0); }
  [data-model='train'] .way { height: calc(3*var(--unit)); background: linear-gradient(var(--px-line) var(--unit), transparent 0), repeating-linear-gradient(90deg, var(--px-wood-shade) 0 calc(3*var(--unit)), transparent 0 calc(6*var(--unit))); }
  [data-model='ship'] .way { height: calc(5*var(--unit)); background: repeating-linear-gradient(90deg, var(--px-paper) 0 calc(3*var(--unit)), transparent 0 calc(10*var(--unit))) 0 0 / 100% var(--unit) no-repeat, repeating-linear-gradient(90deg, transparent 0 calc(5*var(--unit)), var(--px-shine) 0 calc(8*var(--unit)), transparent 0 calc(10*var(--unit))) 0 calc(3*var(--unit)) / 100% var(--unit) no-repeat, var(--px-blue); }
  [data-model='plane'] .way { height: var(--unit); bottom: calc(4*var(--unit)); background: repeating-linear-gradient(90deg, var(--px-text) 0 calc(2*var(--unit)), transparent 0 calc(5*var(--unit))); opacity: .5; }
  .end { position: absolute; right: 0; bottom: calc(4*var(--unit)); }
  .ride { position: absolute; z-index: 1; bottom: calc(3*var(--unit)); left: calc((100% - var(--wide)*var(--unit) - var(--end)*var(--unit))*var(--at, 0)); transition: left .8s steps(16); }
  [data-model='train'] .ride { bottom: calc(2*var(--unit)); }
  [data-model='plane'] .ride { bottom: calc(6*var(--unit)); }
  /* The water covers the bottom of the ship. */
  [data-model='ship'] .ride { bottom: calc(2*var(--unit)); }
  [data-model='ship'] .way { z-index: 2; opacity: .92; }
  .moving svg { animation: bob .5s steps(1) infinite; }
  [data-model='ship'] .moving svg, [data-model='plane'] .moving svg { animation-duration: 1.4s; }
  .trail { position: absolute; right: 100%; bottom: calc(3*var(--unit)); display: none; gap: calc(2*var(--unit)); padding-right: var(--unit); }
  .moving .trail { display: flex; }
  .trail i { width: calc(2*var(--unit)); height: calc(2*var(--unit)); background: var(--px-paper); opacity: .8; animation: puff .9s steps(3) infinite; }
  .trail i:nth-child(2) { animation-delay: -.3s; } .trail i:nth-child(1) { animation-delay: -.6s; }
  .endless { animation: go 4.5s linear infinite; }
  .barrier { position: absolute; left: calc(100% + var(--unit)); bottom: 0; }
  @keyframes bob { 50% { translate: 0 calc(-1*var(--unit)); } }
  @keyframes puff { to { opacity: 0; translate: calc(-2*var(--unit)) calc(-1*var(--unit)); } }
  @keyframes go { from { left: 0; } to { left: calc(100% - var(--wide)*var(--unit) - var(--end)*var(--unit)); } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
`

/**
 * <px-ride model="plane" value="40" label="Uploading"></px-ride>
 * A progress bar that travels, and arrives when `value` reaches `max` (100 if you don't say). Without a `value` it keeps going, for when nobody knows how long.
 * `model` is car, train, ship or plane, and `color` is for it. `stopped` puts a barrier in front, when something went wrong.
 * It is as wide as you want. `label` and `stopped-label` are for screen readers.
 */
export class PxRide extends Element {
  static observedAttributes = ['model', 'color', 'value', 'max', 'stopped', 'label', 'stopped-label']

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${STYLE}</style><div class="trip" role="progressbar" aria-valuemin="0"><span class="ride"><span class="trail"><i></i><i></i><i></i></span><span class="art"></span><span class="barrier" hidden>${drawn(BARRIER)}</span></span><span class="way"></span><span class="end">${drawn(PIN)}</span></div>`
  }

  get max() { return Number(this.getAttribute('max')) || 100 }
  set max(max) { this.setAttribute('max', String(max)) }
  /** Nothing when nobody knows how long it takes. */
  get value() { return this.hasAttribute('value') ? Math.min(this.max, Math.max(0, Number(this.getAttribute('value')) || 0)) : null }
  set value(value) {
    if (value === null) this.removeAttribute('value')
    else this.setAttribute('value', String(value))
  }
  get stopped() { return this.hasAttribute('stopped') }
  set stopped(stopped) { this.toggleAttribute('stopped', Boolean(stopped)) }

  connectedCallback() { this.update() }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private update() {
    const { value, max, stopped } = this, model = modelOf(this, RIDES), { rows, color } = RIDES[model]
    const trip = this.shadowRoot!.querySelector<HTMLElement>('.trip')!, ride = trip.querySelector<HTMLElement>('.ride')!
    trip.setAttribute('aria-label', this.getAttribute('label') ?? 'Progress')
    trip.setAttribute('aria-valuemax', String(max))
    if (value === null) trip.removeAttribute('aria-valuenow')
    else trip.setAttribute('aria-valuenow', String(value))
    if (stopped) trip.setAttribute('aria-valuetext', this.getAttribute('stopped-label') ?? 'Stopped')
    else trip.removeAttribute('aria-valuetext')
    if (trip.dataset.model !== model) ride.querySelector('.art')!.innerHTML = drawn(rows)
    trip.dataset.model = model
    paint(trip, '--main', this.getAttribute('color') || color)
    paint(trip, '--wide', String(rows[0]!.length + 2))
    paint(ride, '--at', String(value === null ? stopped ? .4 : 0 : value / max))
    ride.classList.toggle('endless', value === null && !stopped)
    ride.classList.toggle('moving', !stopped && value !== max && value !== 0)
    ride.querySelector<HTMLElement>('.barrier')!.hidden = !stopped
  }
}
define('px-ride', PxRide)
