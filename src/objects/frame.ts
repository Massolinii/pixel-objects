import { BASE, Element, define, draw, modelOf, paint, picture, pixelOf, readableOn } from './pixels'

const NAIL = picture(25, 11, '<path fill="var(--px-line)" d="M12 0h1v1h1v2h-1v1h-1V3h-1V1h1zM10 4h2v1h-2zM13 4h2v1h-2zM8 5h2v1H8zM15 5h2v1h-2zM6 6h2v1H6zM17 6h2v1h-2zM4 7h2v1H4zM19 7h2v1h-2zM2 8h2v1H2zM21 8h2v1h-2zM0 9h2v2H0zM23 9h2v2h-2z"/>')
const PIN = picture(8, 7, draw(['..KKKK..', '.KRRRRK.', 'KRWWRRRK', 'KRWRRRRK', 'KRRRRRRK', '.KRRRRK.', '..KKKK..'], { K: 'var(--px-line)', R: 'var(--px-accent)', W: 'var(--px-shine)' }))
/** The models, with what holds each one to the wall. */
export const FRAMES = { wood: NAIL, polaroid: '', poster: PIN }

const STYLE = `${BASE}
  :host { width: calc(64*var(--px, 4px)); max-width: 100%; vertical-align: top; }
  figure { position: relative; margin: var(--px, 4px); }
  .picture { position: relative; overflow: hidden; background: var(--px-paper-shade); }
  ::slotted(:is(img, video, picture)) { display: block; width: 100%; height: auto; margin: 0; object-fit: cover; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none; }
  canvas[hidden], figcaption:empty { display: none; }
  .top { position: absolute; left: 50%; bottom: 100%; translate: -50% 0; pointer-events: none; }
  figcaption { font: 500 20px/1.2 var(--px-title-font); font-variant-ligatures: none; overflow-wrap: anywhere; }

  .wood {
    --wood: var(--main, var(--px-wood)); margin-top: calc(11*var(--px, 4px)); padding: calc(4*var(--px, 4px)); background: var(--wood);
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), inset var(--px, 4px) var(--px, 4px) var(--px-shine), inset calc(-1*var(--px, 4px)) calc(-1*var(--px, 4px)) var(--px-shadow), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow);
  }
  .wood .picture { box-shadow: 0 0 0 var(--px, 4px) var(--px-line); }
  /* A little brass plate, over the edge of the frame. */
  .wood figcaption { position: relative; width: fit-content; max-width: 90%; box-sizing: border-box; margin: calc(-1*var(--px, 4px)) auto calc(-4*var(--px, 4px)); padding: 2px 12px 4px; background: var(--px-yellow); box-shadow: 0 0 0 var(--px, 4px) var(--px-line); text-align: center; }

  .polaroid {
    padding: calc(3*var(--px, 4px)) calc(3*var(--px, 4px)) calc(10*var(--px, 4px)); background: var(--main, var(--px-paper)); color: var(--on-main, inherit);
    box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow);
  }
  .polaroid .picture { box-shadow: inset 0 0 0 var(--px, 4px) var(--px-shadow); }
  .polaroid:has(figcaption:not(:empty)) { padding-bottom: calc(3*var(--px, 4px)); }
  .polaroid figcaption { margin-top: calc(2*var(--px, 4px)); text-align: center; }

  .poster { margin-top: calc(4*var(--px, 4px)); background: var(--main, var(--px-paper)); color: var(--on-main, inherit); box-shadow: 0 calc(-1*var(--px, 4px)) var(--px-line), 0 var(--px, 4px) var(--px-line), calc(-1*var(--px, 4px)) 0 var(--px-line), var(--px, 4px) 0 var(--px-line), calc(2*var(--px, 4px)) calc(2*var(--px, 4px)) var(--px-shadow); }
  .poster .top { z-index: 1; bottom: calc(100% - 4*var(--px, 4px)); }
  .poster figcaption { padding: calc(2*var(--px, 4px)) calc(3*var(--px, 4px)) calc(3*var(--px, 4px)); border-top: var(--px, 4px) solid var(--px-line); font-size: 24px; }
`
/** Which dots of a small square get a little more light, so that a few colours look like more. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
type Dot = [red: number, green: number, blue: number]

/** The few colours that stand for all the others: the group that differs the most is cut in two, until there are enough. Small groups count too, or a red boat would get lost in the sea. */
function choose(dots: Dot[], count: number) {
  const measure = (group: Dot[]) => [0, 1, 2].map(part => {
    let low = 255, high = 0
    for (const dot of group) { low = Math.min(low, dot[part]!); high = Math.max(high, dot[part]!) }
    return { group, part, middle: (low + high) / 2, size: (high - low) * group.length ** .3 }
  }).sort((a, b) => b.size - a.size)[0]!
  const groups = [measure(dots)]
  while (groups.length < count) {
    const { group, part, middle, size } = groups.sort((a, b) => b.size - a.size)[0]!
    if (!size) break
    groups.splice(0, 1, measure(group.filter(dot => dot[part]! <= middle)), measure(group.filter(dot => dot[part]! > middle)))
  }
  return groups.map(({ group }) => [0, 1, 2].map(part => group.reduce((sum, dot) => sum + dot[part]!, 0) / group.length) as Dot)
}

/**
 * <px-frame caption="Lisbon"><img src="photo.jpg" alt="…"></px-frame>
 * A picture on the wall. It is your own `<img>`, so everything it does still works. With `pixels` any photo becomes pixel art: on the grid of the set, or as many dots across as you say, such as `pixels="48"`.
 * `colors` leaves only that many colours, from 2 to 32, such as `colors="8"`; it needs a picture from your own site, or from one that allows it with `crossorigin`.
 * `model` is wood, polaroid or poster, `color` is for the frame or the paper, and `caption` is written under the picture.
 */
export class PxFrame extends Element {
  static observedAttributes = ['caption', 'pixels', 'colors', 'model', 'color']
  private resized = new ResizeObserver(() => this.dots())

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${STYLE}</style><figure><span class="top" aria-hidden="true"></span><div class="picture"><slot></slot><canvas aria-hidden="true" hidden></canvas></div><figcaption></figcaption></figure>`
    root.querySelector('slot')!.addEventListener('slotchange', () => this.dots())
    // The picture arrived, or changed: this does not bubble, but it can be caught on the way in.
    this.addEventListener('load', () => this.dots(), true)
  }

  connectedCallback() {
    this.update()
    this.resized.observe(this)
  }
  disconnectedCallback() { this.resized.disconnect() }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private update() {
    const root = this.shadowRoot!, figure = root.querySelector('figure')!, model = modelOf(this, FRAMES), color = this.getAttribute('color')
    if (figure.className !== model) root.querySelector('.top')!.innerHTML = FRAMES[model]
    figure.className = model
    paint(figure, '--main', color)
    paint(figure, '--on-main', color && readableOn(color))
    root.querySelector('figcaption')!.textContent = this.getAttribute('caption')
    this.dots()
  }

  /** Draws the picture again with big dots, over the real one, cut in the same way. */
  private dots() {
    const canvas = this.shadowRoot!.querySelector('canvas')!, photo = this.querySelector('img')
    const on = this.hasAttribute('pixels') && photo?.complete && photo.naturalWidth > 0 && photo.clientWidth > 0
    canvas.hidden = !on
    if (!on) return
    const wide = Math.max(4, Math.min(512, Math.round(Number(this.getAttribute('pixels')) || photo.clientWidth / pixelOf(this))))
    const high = Math.max(1, Math.round(wide * photo.clientHeight / photo.clientWidth))
    const scale = Math.max(wide / photo.naturalWidth, high / photo.naturalHeight), across = wide / scale, down = high / scale
    canvas.width = wide
    canvas.height = high
    const ctx = canvas.getContext('2d', { willReadFrequently: this.hasAttribute('colors') })!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(photo, (photo.naturalWidth - across) / 2, (photo.naturalHeight - down) / 2, across, down, 0, 0, wide, high)
    const count = Math.min(32, Math.max(2, Math.round(Number(this.getAttribute('colors'))) || 8))
    if (!this.hasAttribute('colors')) return
    let dots: ImageData
    try {
      dots = ctx.getImageData(0, 0, wide, high)
    } catch {
      // A picture of another site cannot be read: it keeps all its colours.
      return
    }
    const { data } = dots
    const few = choose(Array.from({ length: wide * high }, (_, dot) => [data[dot * 4]!, data[dot * 4 + 1]!, data[dot * 4 + 2]!]), count)
    for (let dot = 0; dot < wide * high; dot++) {
      const more = (BAYER[dot % wide % 4 + Math.floor(dot / wide) % 4 * 4]! / 15 - .5) * 120 / count
      let near = few[0]!, least = Infinity
      for (const color of few) {
        const far = (data[dot * 4]! + more - color[0]) ** 2 + (data[dot * 4 + 1]! + more - color[1]) ** 2 + (data[dot * 4 + 2]! + more - color[2]) ** 2
        if (far < least) { least = far; near = color }
      }
      data.set(near, dot * 4)
    }
    ctx.putImageData(dots, 0, 0)
  }
}
define('px-frame', PxFrame)
