/**
 * A copy of an object for a canvas, one dot for each pixel, with the colours the page has now:
 * `ctx.drawImage(stamp('<px-person look="hana"></px-person>'), x, y)`.
 * It takes the tag as text, or an object that is already in the page. Things that move have a `frame`: a person stands at 0 and walks with 1 and 2.
 * Smoke and light go past the edges of a drawing, so they are left out: draw your own.
 * What is made of real words and buttons cannot be copied: the window, the disks, the radio, the slider, the counter, the book, the frame and the chart.
 * Keep the copy and draw it as often as you like; make a new one when the palette changes.
 */
export function stamp(object: HTMLElement | string, frame = 0) {
  const host = document.createElement('div')
  if (typeof object === 'string') {
    host.hidden = true
    host.innerHTML = object
    document.body.append(host)
  }
  const source = typeof object === 'string' ? host.firstElementChild : object
  const root = source?.matches('px-window, px-disks, px-radio, px-slider, px-counter, px-book, px-frame, px-skyline') ? null : source?.shadowRoot
  const picture = root?.querySelector('button svg') ?? root?.querySelector('svg')
  if (!picture) {
    host.remove()
    throw new Error('There is nothing to stamp: it must be an object of the set that is only a drawing.')
  }
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')!
  ;[canvas.width, canvas.height] = picture.getAttribute('viewBox')!.split(' ').slice(2).map(Number) as [number, number]

  const paint = (group: Element, opacity: number) => {
    const steps = [...group.children].filter(child => child.classList.contains('step'))
    for (const child of group.children) {
      const style = getComputedStyle(child), path = child.getAttribute('d')
      if (style.display === 'none' || child.classList.contains('air') || (steps.includes(child) && child !== steps[frame % steps.length])) continue
      const move = (child as SVGGraphicsElement).transform.baseVal.consolidate()?.matrix
      ctx.save()
      if (move) ctx.transform(move.a, move.b, move.c, move.d, move.e, move.f)
      ctx.globalAlpha = opacity * Number(style.opacity)
      if (path) {
        ctx.fillStyle = style.fill
        ctx.fill(new Path2D(path))
      }
      paint(child, opacity * Number(style.opacity))
      ctx.restore()
    }
  }
  paint(picture, 1)
  host.remove()
  return canvas
}
