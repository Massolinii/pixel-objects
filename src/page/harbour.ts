import { picture } from '../objects/pixels'

const box = (x: number, y: number, width: number, height: number, color: string) => `<path fill="var(--${color})" d="M${x} ${y}h${width}v${height}h-${width}z"/>`

/** A narrow house standing on the quay: left side, width, height, colour. */
const house = (x: number, width: number, height: number, color: string) => {
  const top = 41 - height
  const panes = Array.from({ length: Math.floor((height - 4) / 5) }, (_, floor) =>
    [2, width - 4].map(side => box(x + side, top + 4 + floor * 5, 2, 3, 'panes')).join('')).join('')
  return box(x, top, width, height, color) + box(x, top, 1, height, 'px-shine') + box(x, top, width, 2, 'px-wood-shade') + panes
}

const LIGHTHOUSE = `
  <path fill="var(--px-wood-shade)" d="M82 41h2v-2h12v2h3v4H80v-2h2z"/>
  ${box(86, 20, 7, 19, 'px-paper')}${box(86, 24, 7, 4, 'px-accent')}${box(86, 32, 7, 4, 'px-accent')}${box(87, 15, 5, 4, 'px-yellow')}${box(86, 13, 7, 2, 'px-ink')}${box(85, 19, 9, 1, 'px-ink')}
`
const BOAT = '<path fill="var(--px-ink)" d="M65 29h1v16h-1z"/><path fill="var(--px-paper)" d="M67 31h1v3h2v3h2v3h2v3h-7zM63 34h1v9h-5v-3h2v-3h2z"/><path fill="var(--px-accent)" d="M57 45h19v2h-2v2H59v-2h-2z"/>'

/** The view from the window. */
export const harbour = picture(104, 65, `
  ${box(1, 0, 102, 60, 'px-ink')}${box(2, 1, 100, 58, 'px-paper')}${box(4, 3, 96, 54, 'px-ink')}${box(5, 4, 94, 52, 'sky')}
  <g class="night"><path class="stars" fill="var(--sun)" d="M9 8h1v1H9zM21 13h1v1h-1zM34 7h1v1h-1zM45 13h1v1h-1zM57 7h1v1h-1zM82 8h1v1h-1zM96 11h1v1h-1z"/><path class="stars late" fill="var(--sun)" d="M15 17h1v1h-1zM28 10h1v1h-1zM41 21h1v1h-1zM60 21h1v1h-1zM78 14h1v1h-1zM96 26h1v1h-1z"/></g>
  <g class="far"><path fill="var(--sun)" d="M66 9h6v1h2v2h1v6h-1v2h-2v1h-6v-1h-2v-2h-1v-6h1v-2h2z"/>
  <path fill="var(--cloud)" d="M60 14h4v-2h6v2h4v3H56v-2h4zM78 24h4v-2h6v2h5v2H75v-1h3z"/></g>
  <path fill="var(--hill)" d="M5 25h9v-2h14v3h10v4h9v5h3v6H5z"/>
  ${house(5, 9, 21, 'px-yellow')}${house(14, 8, 15, 'px-blue')}${house(22, 10, 24, 'px-accent-light')}${house(32, 8, 17, 'px-paper')}${house(40, 9, 12, 'px-coat')}
  ${box(5, 41, 94, 15, 'sea')}${box(5, 41, 45, 3, 'px-wood-shade')}${box(5, 41, 45, 1, 'px-wood-light')}
  <path fill="var(--foam)" d="M10 47h7v1h-7zM30 51h9v1h-9zM60 44h5v1h-5zM74 50h8v1h-8zM52 53h6v1h-6zM90 46h5v1h-5z"/>
  <g class="night"><path class="ray" fill="var(--px-yellow)" d="M86 16H76v-1H66v-1H56v6h10v-1h10v-1h10z"/><path class="ray late" fill="var(--px-yellow)" d="M93 16h3v-1h3v5h-3v-1h-3z"/></g>
  ${LIGHTHOUSE}
  <g class="gull"><path fill="var(--px-ink)" d="M0 0h2v1H0zM2 1h1v1H2zM3 0h2v1H3z"/><path fill="var(--px-ink)" d="M0 1h2v1H0zM2 0h1v1H2zM3 1h2v1H3z"/></g>
  <g class="boat">${BOAT}</g>
  ${box(51, 4, 2, 52, 'px-paper')}${box(53, 4, 1, 52, 'px-ink')}${box(50, 4, 1, 52, 'px-ink')}
  ${box(0, 59, 104, 5, 'px-ink')}${box(1, 60, 102, 3, 'px-wood-light')}${box(1, 62, 102, 1, 'px-wood')}`)

/** The same boat and lighthouse, close up, at the end of the page. */
export const boat = picture(19, 20, `<g transform="translate(-57 -29)">${BOAT}</g>`)
export const lighthouse = picture(19, 32, `<g transform="translate(-80 -13)">${LIGHTHOUSE}</g>`)
