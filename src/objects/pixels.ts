/** Turns rows of letters into pixels, one letter for each pixel. Letters without a colour stay empty. */
export function draw(rows: string[], colors: Record<string, string>, x = 0, y = 0) {
  return rows.flatMap((row, line) => [...row.matchAll(/(.)\1*/g)].map(({ 0: run, 1: letter, index }) =>
    colors[letter!] ? `<path fill="${colors[letter!]}" d="M${x + index} ${y + line}h${run.length}v1h-${run.length}z"/>` : '',
  )).join('')
}

/** A sheet to draw on with blocks of one letter, or with rows of them. What goes past the edge is lost. */
export function sheet(width: number, height: number) {
  const cells = Array.from({ length: height }, () => Array<string>(width).fill('.'))
  const put = (letter: string, x: number, y: number, wide = 1, high = 1) => {
    for (let row = Math.max(0, y); row < Math.min(height, y + high); row++) for (let column = Math.max(0, x); column < Math.min(width, x + wide); column++) cells[row]![column] = letter
  }
  const lay = (rows: string[], x: number, y: number) => rows.forEach((row, line) => [...row].forEach((letter, column) => { if (letter !== '.') put(letter, x + column, y + line) }))
  return { put, lay, rows: () => cells.map(row => row.join('')) }
}
export type Sheet = ReturnType<typeof sheet>

/** Puts a dark pixel, the letter K, all around a drawing. It gets one pixel bigger on every side. */
export function outline(rows: string[]) {
  const width = rows[0]?.length ?? 0
  const at = (x: number, y: number) => rows[y]?.[x] ?? '.'
  return Array.from({ length: rows.length + 2 }, (_, line) => Array.from({ length: width + 2 }, (_, column) => {
    const x = column - 1, y = line - 1
    if (at(x, y) !== '.') return at(x, y)
    return [at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)].some(letter => letter !== '.') ? 'K' : '.'
  }).join(''))
}

/** An svg measured in pixels of the kit, so that every drawing shares the same grid. */
export const picture = (width: number, height: number, content: string, attributes = '') =>
  `<svg viewBox="0 0 ${width} ${height}" style="width:calc(${width}*var(--px,4px));height:calc(${height}*var(--px,4px))" shape-rendering="crispEdges" aria-hidden="true" ${attributes}>${content}</svg>`

/** What closes a thing. */
export const CROSS = picture(5, 5, '<path fill="currentColor" d="M0 0h1v1h1v1h1V1h1V0h1v1H4v1H3v1h1v1h1v1H4V4H3V3H2v1H1v1H0V4h1V3h1V2H1V1H0z"/>')

/** The path of a round shape made of pixels. */
export const disc = (x: number, y: number, radius: number) => Array.from({ length: radius * 2 }, (_, row) => {
  const half = Math.round(Math.sqrt(radius ** 2 - (row - radius + .5) ** 2))
  return `M${x - half} ${y - radius + row}h${half * 2}v1h-${half * 2}z`
}).join('')

/** The size of one pixel, read from the page. */
export const pixelOf = (element: HTMLElement) => parseFloat(getComputedStyle(element).getPropertyValue('--px')) || 4

export const BASE = `
  :host { display: inline-block; position: relative; color: var(--px-ink); }
  :host([hidden]) { display: none; }
  svg { display: block; overflow: visible; }
  button { display: block; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
  :focus-visible { outline: var(--px, 4px) solid var(--px-focus); outline-offset: var(--px, 4px); }
  .hidden { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`

/** With a label a drawing is a picture for screen readers too; without one they skip it. */
export function name(drawing: HTMLElement, label: string | null) {
  drawing.role = label ? 'img' : null
  drawing.ariaLabel = label
}

/** The model an object asks for, or the first one. */
export function modelOf<Models extends object>(element: HTMLElement, models: Models) {
  const model = element.getAttribute('model') ?? ''
  return (Object.hasOwn(models, model) ? model : Object.keys(models)[0]) as keyof Models & string
}

/** Gives a drawing a colour that a visitor chose, or takes it away. */
export function paint(drawing: HTMLElement, property: string, color: string | null) {
  if (color) drawing.style.setProperty(property, color)
  else drawing.style.removeProperty(property)
}

/** The light and the shade of a colour, for the drawings that have one main colour. */
export const lit = (color: string) => `color-mix(in oklab, ${color} 62%, white)`
export const shaded = (color: string) => `color-mix(in oklab, ${color} 70%, var(--px-ink))`

/** Dark or light, whichever can be read on a colour. */
export const readableOn = (color: string) => `oklch(from ${color} clamp(.2, (.62 - l) * 1000, .99) .03 h)`

/** On a server there are no elements: the import must still work there. */
export const Element = globalThis.HTMLElement ?? (class {} as typeof HTMLElement)

export function define(name: string, element: CustomElementConstructor) {
  if (globalThis.customElements && !customElements.get(name)) customElements.define(name, element)
}
