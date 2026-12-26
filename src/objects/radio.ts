import { BASE, Element, define, disc, draw, modelOf, paint, picture } from './pixels'

const INK = { '#': 'var(--px-line)' }
const icon = (name: string, rows: string[]) => picture(rows[0]!.length, rows.length, draw(rows, INK), `class="${name}"`)
const PLAY = icon('play-icon', ['#....', '###..', '#####', '###..', '#....'])
const PAUSE = icon('pause-icon', ['##.##', '##.##', '##.##', '##.##', '##.##'])
const NEXT = icon('next-icon', ['#....#', '###..#', '######', '###..#', '#....#'])
const NOTE = '<path d="M2 0h4v2H3v5H2v1H0V6h2z"/>'

const speaker = (x: number, y: number, radius: number) => `<path fill="var(--px-line)" d="${disc(x, y, radius)}"/><path fill="var(--px-paper-shade)" d="${disc(x, y, radius - 1)}"/>
  <path fill="var(--px-line)" d="${disc(x, y, radius - 4)}"/><path class="loud" fill="var(--px-line)" d="${disc(x, y, radius - 3)}"/><path fill="var(--px-paper)" d="${disc(x, y, radius - 6)}"/><path fill="var(--px-line)" d="${disc(x, y, Math.max(1, radius - 9))}"/>`
const notes = (left: number, right: number) => `<g class="notes"><g transform="translate(${left} -4)">${NOTE}</g><g transform="translate(${right} -4)">${NOTE}</g></g>`

/** The models: how wide they are, where their controls start, and the drawing. */
export const RADIOS = {
  classic: { width: 68, panel: 30, art: `
    <path fill="var(--px-line)" d="M16 0h36v7h-3V3H19v4h-3zM1 6h66v1h1v36h-1v1H1v-1H0V7h1zM6 44h8v2H6zM54 44h8v2h-8z"/><path fill="var(--px-wood-shade)" d="M17 1h34v1H17z"/>
    <path fill="var(--case, var(--px-accent))" d="M1 7h66v36H1z"/><path fill="var(--px-shine)" d="M1 7h66v1H2v35H1z"/>${speaker(15, 25, 11)}${notes(6, 56)}` },
  retro: { width: 68, panel: 30, art: `
    <path fill="var(--px-line)" d="M58 -8h1V7h-1zM57 -10h3v3h-3zM4 5h60v1h2v1h1v2h1v31h-1v2h-1v1h-2v1H4v-1H2v-1H1v-2H0V9h1V7h1V6h2zM8 44h4v2H8zM56 44h4v2h-4z"/>
    <path fill="var(--case, var(--px-wood))" d="M4 6h60v1h2v2h1v31h-1v2h-2v1H4v-1H2v-2H1V9h1V7h2z"/><path fill="var(--px-shine)" d="M4 6h60v1H4zM2 7h2v2H2zM1 9h1v31H1z"/>
    <path fill="var(--px-line)" d="M5 10h21v31H5z"/><path fill="var(--px-paper-shade)" d="M6 11h19v29H6z"/><path fill="var(--px-line)" d="M8 13h2v25H8zM12 13h2v25h-2zM17 13h2v25h-2zM21 13h2v25h-2z"/><path class="loud" fill="var(--px-yellow)" d="M8 20h2v11H8zM12 16h2v19h-2zM17 18h2v15h-2zM21 22h2v7h-2z"/>${notes(8, 44)}` },
  boombox: { width: 78, panel: 22, art: `
    <path fill="var(--px-line)" d="M6 0h66v7h-3V3H9v4H6zM1 6h76v1h1v36h-1v1H1v-1H0V7h1zM6 44h8v2H6zM64 44h8v2h-8z"/><path fill="var(--px-paper-shade)" d="M7 1h64v1H7z"/>
    <path fill="var(--case, var(--px-blue))" d="M1 7h76v36H1z"/><path fill="var(--px-shine)" d="M1 7h76v1H2v35H1z"/>${speaker(11, 31, 9)}${speaker(67, 31, 9)}
    <path fill="var(--px-line)" d="M4 11h14v9H4zM60 11h14v9H60z"/><path fill="var(--px-yellow)" d="M6 13h2v5H6zM10 15h2v3h-2zM14 12h2v6h-2z"/><path fill="var(--px-accent)" d="M62 13h2v2h-2zM66 13h2v2h-2zM70 13h2v2h-2z"/><path fill="var(--px-paper)" d="M62 16h10v2H62z"/>${notes(4, 68)}` },
}

const STYLE = `${BASE}
  .panel { position: absolute; left: calc(var(--panel)*var(--px, 4px)); top: calc(11*var(--px, 4px)); width: calc(34*var(--px, 4px)); }
  .title { overflow: hidden; height: calc(9*var(--px, 4px)); padding: 0 calc(2*var(--px, 4px)); background: var(--px-yellow); box-shadow: 0 0 0 var(--px, 4px) var(--px-line); font: 500 calc(5*var(--px, 4px))/calc(8*var(--px, 4px)) var(--px-title-font); font-variant-ligatures: none; text-overflow: ellipsis; white-space: nowrap; }
  input { appearance: none; display: block; width: 100%; height: calc(6*var(--px, 4px)); margin: calc(2*var(--px, 4px)) 0; background: linear-gradient(var(--px-line) 0 0) center / 100% calc(2*var(--px, 4px)) no-repeat; cursor: pointer; }
  input:disabled { cursor: default; }
  input::-webkit-slider-thumb { appearance: none; box-sizing: border-box; width: calc(4*var(--px, 4px)); height: calc(6*var(--px, 4px)); border: var(--px, 4px) solid var(--px-line); border-radius: 0; background: var(--px-paper); }
  input::-moz-range-thumb { box-sizing: border-box; width: calc(4*var(--px, 4px)); height: calc(6*var(--px, 4px)); border: var(--px, 4px) solid var(--px-line); border-radius: 0; background: var(--px-paper); }
  .buttons { display: flex; gap: calc(3*var(--px, 4px)); }
  button { flex: 1; display: grid; place-items: center; height: calc(9*var(--px, 4px)); background: var(--px-paper); box-shadow: 0 0 0 var(--px, 4px) var(--px-line), inset 0 calc(-2*var(--px, 4px)) var(--px-paper-shade); }
  button svg { translate: 0 calc(-1*var(--px, 4px)); }
  button:active, .playing .play { box-shadow: 0 0 0 var(--px, 4px) var(--px-line), inset 0 var(--px, 4px) var(--px-paper-shade); }
  button:active svg, .playing .play svg { translate: none; }
  button[hidden], .pause-icon, .playing .play-icon, .loud, .notes { display: none; }
  .playing .pause-icon, .playing .notes { display: block; }
  :focus-visible { outline-color: var(--px-on-accent); }
  .playing .loud { display: block; animation: beat .5s steps(1) infinite; }
  .notes { fill: var(--px-text); }
  .notes > g > path { animation: float 2.4s steps(8) infinite both; }
  .notes g:last-child path { animation-delay: 1.2s; }
  @keyframes beat { 50% { opacity: 0; } }
  @keyframes float { from { opacity: 0; translate: 0 4px; } 40% { opacity: 1; } to { opacity: 0; translate: 2px -8px; } }
  @media (prefers-reduced-motion: reduce) { .playing .loud, .notes > g > path { animation: none; } }
`
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/**
 * <px-radio label="Radio"><px-track src="song.mp3">Song</px-track></px-radio>
 * Plays one track after the other. Nothing is downloaded until someone presses play, and only one radio plays at a time.
 * `model` is classic, retro or boombox, and `color` is for its case. `volume` goes from 0 to 1.
 * The keys of the keyboard, the headphones and the lock screen of a phone work too, and show the name of the track.
 * Sends a `change` event when it starts, stops or changes track; `playing` and `track` say what is on; set `track` to choose another one.
 * `play-label`, `pause-label`, `next-label` and `seek-label` name its controls for screen readers; `error-label` is shown when a track can't play.
 */
export class PxRadio extends Element {
  static observedAttributes = ['model', 'color', 'volume', 'label', 'play-label', 'pause-label', 'next-label', 'seek-label', 'error-label']
  // The media keys belong to the last radio that actually started playing.
  private static owner: PxRadio | null = null
  private audio = new Audio()
  private index = 0
  private broken = false
  private drawn = ''
  private changed = new MutationObserver(() => this.update())

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${STYLE}</style><div class="radio" role="group"><span class="case"></span><div class="panel"><div class="title"></div>
      <input type="range" min="0" max="1" step="any" value="0"><div class="buttons"><button type="button" class="play">${PLAY}${PAUSE}</button><button type="button" class="next">${NEXT}</button></div></div></div>`
    root.querySelector('.play')!.addEventListener('click', () => { if (this.playing) this.pause(); else this.play() })
    root.querySelector('.next')!.addEventListener('click', () => this.next())
    const seek = root.querySelector('input')!
    seek.addEventListener('input', () => { this.audio.currentTime = Number(seek.value) })
    // The slider has its own `change`: keep it inside, or it would look like the radio's.
    seek.addEventListener('change', event => event.stopPropagation())

    this.audio.preload = 'none'
    for (const name of ['timeupdate', 'durationchange', 'emptied']) this.audio.addEventListener(name, () => this.update())
    for (const name of ['play', 'pause']) this.audio.addEventListener(name, () => this.tell())
    this.audio.addEventListener('error', () => {
      this.broken = true
      this.audio.pause()
      this.update()
    })
    this.audio.addEventListener('ended', () => {
      const last = this.index === this.tracks.length - 1
      this.go(last ? 0 : this.index + 1, !last)
    })
  }

  private get tracks() { return [...this.querySelectorAll('px-track')] }
  get playing() { return !this.audio.paused }
  /** The number of the track, from 0. */
  get track() { return this.index }
  set track(track) { if (track !== this.index && this.tracks[track]) this.go(track, this.playing) }
  /** From 0 to 1. */
  get volume() { return this.audio.volume }
  set volume(volume) { this.setAttribute('volume', String(volume)) }

  play() {
    document.querySelectorAll<PxRadio>(this.localName).forEach(radio => { if (radio !== this) radio.pause() })
    this.load()
    this.audio.play().catch(() => this.update())
  }
  pause() { this.audio.pause() }
  next() { this.go((this.index + 1) % (this.tracks.length || 1), this.playing) }
  /** Back to the start, or to the track before when it has just started. */
  previous() {
    if (this.audio.currentTime > 3) this.audio.currentTime = 0
    else this.go((this.index || this.tracks.length || 1) - 1, this.playing)
  }

  connectedCallback() {
    this.update()
    this.changed.observe(this, { childList: true, subtree: true, characterData: true, attributes: true })
  }
  disconnectedCallback() {
    this.changed.disconnect()
    this.pause()
    if (PxRadio.owner === this) {
      PxRadio.owner = null
      const session = navigator.mediaSession
      session.metadata = null
      for (const action of ['play', 'pause', 'previoustrack', 'nexttrack'] as const) {
        session.setActionHandler(action, null)
      }
    }
  }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private go(index: number, play: boolean) {
    this.index = index
    this.load()
    if (play) this.play()
    this.tell()
  }
  private load() {
    const src = this.tracks[this.index]?.getAttribute('src')
    if (!src) return
    const { href } = new URL(src, document.baseURI)
    if (this.audio.src === href && !this.broken) return
    this.broken = false
    this.audio.src = href
  }
  /** Tells the system what is on, so that its own controls work. */
  private share() {
    const session = navigator.mediaSession
    if (!session || !this.isConnected || !this.playing) return
    PxRadio.owner = this
    session.metadata = new MediaMetadata({ title: this.tracks[this.index]?.textContent?.trim() ?? '', artist: this.getAttribute('label') ?? '' })
    session.setActionHandler('play', () => this.play())
    session.setActionHandler('pause', () => this.pause())
    session.setActionHandler('previoustrack', () => this.previous())
    session.setActionHandler('nexttrack', this.tracks.length > 1 ? () => this.next() : null)
  }
  private tell() {
    this.update()
    this.share()
    this.dispatchEvent(new Event('change', { bubbles: true }))
  }
  private update() {
    const root = this.shadowRoot!
    const { audio, playing, tracks } = this
    const radio = root.querySelector<HTMLElement>('.radio')!
    const model = modelOf(this, RADIOS)
    if (this.drawn !== model) {
      const { width, panel, art } = RADIOS[this.drawn = model]
      root.querySelector('.case')!.innerHTML = picture(width, 46, art)
      radio.style.setProperty('--panel', String(panel))
    }
    paint(radio, '--case', this.getAttribute('color'))
    audio.volume = Math.min(1, Math.max(0, Number(this.getAttribute('volume') ?? 1) || 0))
    const name = (attribute: string, otherwise: string) => this.getAttribute(attribute) ?? otherwise
    const title = root.querySelector('.title')!
    const words = this.broken ? name('error-label', 'No signal') : tracks[this.index]?.textContent?.trim() ?? ''
    if (title.textContent !== words) title.textContent = words
    radio.classList.toggle('playing', playing)
    radio.setAttribute('aria-label', name('label', 'Radio'))
    root.querySelector('.play')!.setAttribute('aria-label', playing ? name('pause-label', 'Pause') : name('play-label', 'Play'))
    const next = root.querySelector<HTMLButtonElement>('.next')!
    next.hidden = tracks.length < 2
    next.setAttribute('aria-label', name('next-label', 'Next track'))

    const seek = root.querySelector('input')!
    const length = Number.isFinite(audio.duration) ? audio.duration : 0
    seek.disabled = !length
    seek.max = String(length || 1)
    seek.value = String(length && audio.currentTime)
    seek.setAttribute('aria-label', name('seek-label', 'Position'))
    seek.setAttribute('aria-valuetext', `${clock(audio.currentTime)} / ${clock(length)}`)
  }
}
define('px-radio', PxRadio)
