/** What stands around the objects at the top of the page: a window, some furniture, the floor and the light. */
import { picture } from '../objects/pixels'
import { harbour } from './harbour'

export const fill = (color: string, path: string) => `<path fill="var(--${color})" d="${path}"/>`
export const box = (color: string, x: number, y: number, width: number, height: number) => fill(color, `M${x} ${y}h${width}v${height}h-${width}z`)
/** The path of a flat round shape, seen from the side. */
export const oval = (x: number, y: number, wide: number, high: number) => Array.from({ length: high * 2 }, (_, row) => {
  const half = Math.round(wide * Math.sqrt(1 - ((row - high + .5) / high) ** 2))
  return `M${x - half} ${y - high + row}h${half * 2}v1h-${half * 2}z`
}).join('')

/** Boards get taller as they come closer, and that is all the perspective there is. */
export function boards(wide: number, rows: number[]) {
  let y = 0
  return rows.map((height, row) => {
    const long = 26 + row * 13, first = (row * 37) % long
    const joints = Array.from({ length: Math.ceil(wide / long) }, (_, index) => first + index * long)
    const drawn = box('px-wood', 0, y, wide, height)
      + joints.filter((_, index) => (index * 5 + row * 3) % 7 < 2).map(x => box('light-board', x, y, long, height)).join('')
      + box('board-line', 0, y, wide, 1) + joints.map(x => box('board-line', x, y, 1, height)).join('')
    y += height
    return drawn
  }).join('')
}
const floor = picture(900, 177, boards(900, [4, 5, 7, 9, 12, 16, 21, 27, 34, 42]))

const curtain = (x: number, flip: 1 | -1) => `<g transform="translate(${x} 0) scale(${flip} 1)">
  ${fill('px-line', 'M0 3h17v24h-1v14h-1v10h-1v13h-1v5H0z')}${fill('px-accent', 'M1 4h15v23h-1v14h-1v10h-1v13h-1v4H1z')}
  ${fill('px-accent-light', 'M3 4h2v60H3zM9 4h2v40H9z')}${fill('px-shadow', 'M6 4h2v62H6zM12 4h2v34h-2z')}</g>`
const view = picture(132, 72, `<g transform="translate(14 5)">${harbour.replace(/<\/?svg[^>]*>/g, '')}</g>
  ${curtain(1, 1)}${curtain(131, -1)}
  ${box('px-line', -3, 0, 138, 4)}${box('px-wood', -2, 1, 136, 2)}${box('px-line', -6, -1, 5, 6)}${box('px-yellow', -5, 0, 3, 4)}${box('px-line', 133, -1, 5, 6)}${box('px-yellow', 134, 0, 3, 4)}`)

const door = (x: number, handle: number) => box('px-line', x, 13, 41, 17) + box('px-wood', x + 1, 14, 39, 15) + box('px-shine', x + 1, 14, 39, 1) + box('px-line', x + handle, 19, 3, 5) + box('px-yellow', x + handle + 1, 20, 1, 3)
/** A low piece of furniture, 136 by 38 pixels, with room on top. */
export const cabinet = `
  ${fill('px-line', 'M4 0h128v1h1v2h1v2h2v6H0V5h2V3h1V1h1z')}${fill('px-wood-light', 'M4 1h128v2h1v3H3V3h1z')}${box('px-wood', 1, 6, 134, 4)}${box('px-shine', 1, 6, 134, 1)}
  ${box('px-line', 3, 10, 130, 24)}${box('px-wood-shade', 4, 11, 128, 21)}${door(5, 35)}${door(48, 19)}${door(90, 3)}${box('px-shadow', 4, 11, 128, 2)}
  ${fill('px-line', 'M7 34h7v4H7zM122 34h7v4h-7z')}${fill('px-wood-shade', 'M8 34h5v3H8zM123 34h5v3h-5z')}`

const rug = picture(124, 36, `${fill('px-line', oval(62, 18, 62, 18))}${fill('px-blue', oval(62, 17, 61, 16))}${fill('px-paper', oval(62, 17, 55, 14))}${fill('px-blue', oval(62, 17, 52, 13))}${fill('px-accent', oval(62, 17, 40, 10))}${fill('px-yellow', oval(62, 17, 34, 8))}${fill('px-accent', oval(62, 17, 31, 7))}`)

/** The window lies down on the floor: two panes of light, one pixel further left on every row. */
const daylight = picture(110, 36, fill('daylight', Array.from({ length: 36 }, (_, row) => `M${46 - row} ${row}h30v1h-30zM${80 - row} ${row}h30v1h-30z`).join('')))
/** From the bulb to the rug, a little wider at every step, with a round end. */
const cone = picture(120, 115, fill('px-yellow', Array.from({ length: 115 }, (_, row) => {
  const half = row < 103 ? 9 + Math.floor(row / 4) * 2 : Math.round(59 * Math.sqrt(1 - ((row - 102.5) / 12) ** 2))
  return `M${60 - half} ${row}h${half * 2}v1h-${half * 2}z`
}).join('')))

const pieces = { skirting: '', floor, daylight, view, rug, cabinet: picture(136, 38, cabinet), cone: cone + '<i></i>'.repeat(5) }
export const scenery = Object.entries(pieces).map(([name, art]) => `<div class="piece ${name}">${art}</div>`).join('')
