import { drawing, steps, type Art } from './drawing'
import { define, draw, outline, sheet, type Sheet } from './pixels'

const COLORS = {
  K: 'var(--px-line)', W: 'var(--px-paper)', I: 'var(--px-paper-shade)', D: 'var(--px-wood-shade)', Y: 'var(--px-yellow)', B: 'var(--px-blue)',
  R: 'var(--roof, var(--px-accent))', S: 'color-mix(in oklab, var(--roof, var(--px-accent)) 68%, var(--px-ink))', H: 'color-mix(in oklab, var(--roof, var(--px-accent)) 60%, var(--px-paper))',
  // Windows: lit at night, or always asleep.
  V: 'var(--px-glass)', N: 'color-mix(in oklab, var(--px-blue) 70%, var(--px-ink))',
  M: 'color-mix(in oklab, var(--px-wood-shade) 82%, var(--px-paper-shade))', E: 'color-mix(in oklab, var(--px-wood-shade) 72%, var(--px-ink))', F: 'var(--roof, var(--px-fire))',
}

/** The dark side of a wall is the right one. */
const wall = ({ put }: Sheet, x: number, y: number, wide: number, high: number) => { put('W', x, y, wide, high); put('I', x + wide - 2, y, 2, high) }
/** From its lowest row up, one pixel narrower on each side. */
const roof = ({ put }: Sheet, x: number, y: number, wide: number) => {
  for (let step = 0; step < wide / 2; step++) {
    const left = wide - step * 2
    put('R', x + step, y - step, left)
    put('S', x + step + Math.max(0, left - 3), y - step, Math.min(3, left))
  }
}

function place(width: number, height: number, build: (sheet: Sheet) => void, more = ''): () => Art {
  return () => {
    const page = sheet(width, height)
    build(page)
    return { width: width + 2, height: height + 2, art: draw(outline(page.rows()), COLORS) + more }
  }
}
const block = (color: string, d: string) => `<path fill="var(--px-${color})" d="${d}"/>`
/** A beam that gets taller as it goes away from the light, on one side or the other. */
const ray = (side: 1 | -1) => block('yellow', Array.from({ length: 11 }, (_, step) => `M${side > 0 ? 11 + step * 2 : 3 - step * 2} ${7 - Math.floor(step / 3)}h2v${3 + Math.floor(step / 3) * 2}h-2z`).join(''))

export const PLACES = {
  house: place(15, 16, page => {
    page.put('D', 11, 1, 2, 6)
    roof(page, 0, 7, 15)
    wall(page, 1, 8, 13, 8)
    page.put('I', 1, 8, 13)
    page.put('V', 3, 10, 3, 3)
    page.put('D', 8, 11, 3, 5)
    page.put('Y', 10, 13)
  }),
  office: place(34, 45, page => {
    wall(page, 1, 11, 18, 34)
    page.put('R', 0, 9, 20, 2)
    page.put('H', 0, 9, 20)
    for (let row = 0; row < 5; row++) for (let column = 0; column < 3; column++) page.put((row * 3 + column * 7) % 5 ? 'V' : 'N', 3 + column * 5, 13 + row * 5, 3, 3)
    page.put('R', 5, 38, 9, 2)
    page.put('V', 6, 40, 7, 5)
    page.put('D', 9, 40, 1, 5)
    wall(page, 20, 26, 13, 19)
    page.put('B', 19, 24, 15, 2)
    for (const [x, y, glass] of [[22, 29, 'V'], [27, 29, 'N'], [22, 34, 'V'], [27, 34, 'V']] as const) page.put(glass, x, y, 3, 3)
    page.put('D', 24, 40, 4, 5)
  }, block('line', 'M10 1h1v9h-1z') + steps(block('accent', 'M11 1h4v4h-4zM15 2h3v4h-3z'), block('accent', 'M11 1h4v4h-4zM15 0h3v4h-3z'))),
  clock: place(12, 34, page => {
    page.put('Y', 5, 0, 2, 3)
    roof(page, 0, 8, 12)
    wall(page, 1, 9, 10, 25)
    page.put('B', 2, 11, 8, 8)
    page.put('W', 3, 12, 6, 6)
    page.put('K', 5, 13, 1, 3)
    page.put('K', 5, 15, 3, 1)
    page.put('I', 0, 20, 12)
    page.put('V', 5, 23, 2, 3)
    page.put('D', 4, 29, 4, 5)
  }),
  market: place(30, 28, page => {
    for (let step = 0; step < 9; step++) {
      const half = Math.round(Math.sqrt(81 - (step + .5) ** 2))
      page.put('R', 15 - half, 12 - step, half * 2)
      page.put('S', 15 + half - 3, 12 - step, 3)
      if (step > 2 && step < 7) page.put('H', 17 - half, 12 - step, 2)
    }
    page.put('Y', 14, 0, 2, 4)
    wall(page, 1, 15, 28, 13)
    page.put('W', 0, 13, 30)
    page.put('I', 0, 14, 30)
    for (const x of [3, 9, 17, 23]) page.put(x === 23 ? 'N' : 'V', x, 18, 4, 10)
    page.put('D', 13, 18, 4, 10)
  }),
  hotel: place(20, 28, page => {
    page.put('B', 5, 0, 10, 6)
    for (const [x, y, wide, high] of [[7, 1, 2, 4], [11, 1, 2, 4], [9, 2, 2, 2]] as const) page.put('W', x, y, wide, high)
    page.put('R', 0, 6, 20)
    page.put('S', 0, 7, 20)
    wall(page, 1, 8, 18, 20)
    for (let row = 0; row < 2; row++) for (let column = 0; column < 3; column++) page.put(row + column === 1 && row ? 'N' : 'V', 3 + column * 5, 10 + row * 5, 3, 3)
    page.put('R', 4, 19, 12, 2)
    for (let x = 4; x < 16; x += 2) page.put(x % 4 ? 'H' : 'R', x, 20, 2, 2)
    page.put('D', 7, 22, 6, 6)
    page.put('V', 8, 23, 4, 5)
    page.put('V', 3, 24, 2, 3)
    page.put('V', 15, 24, 2, 3)
  }),
  lighthouse: place(14, 33, page => {
    page.put('M', 1, 31, 12)
    page.put('E', 0, 32, 14)
    for (let step = 0; step < 22; step++) {
      const half = 5 - Math.floor(step / 8), red = Math.floor(step / 5) % 2 === 0
      page.put(red ? 'R' : 'W', 7 - half, 31 - step, half * 2)
      page.put(red ? 'S' : 'I', 5 + half, 31 - step, 2)
    }
    page.put('D', 6, 28, 2, 4)
    page.put('D', 3, 9, 8)
    page.put('Y', 5, 5, 4, 4)
    page.put('R', 4, 3, 6, 2)
    page.put('R', 6, 2, 2)
  }, `<g class="night air">${steps(ray(1), ray(-1))}</g>`),
  volcano: place(48, 34, ({ put }) => {
    // The sides get steeper towards the top, and the light has a ragged edge.
    const halfAt = (step: number) => Math.round(5 + 18.5 * ((25 - step) / 25) ** 1.5)
    for (let step = 0; step < 26; step++) {
      const half = halfAt(step), y = 33 - step
      put('M', 24 - half, y, half * 2)
      const edge = 26 + [0, 1, 1, 2, 0, -1][step % 6]! + Math.floor((25 - step) / 9)
      put('E', edge, y, 24 + half - edge)
      for (let x = 24 - half; x < 24 + half; x++) if (step > 22 - [0, 1, 3, 2, 0, 2, 4][x % 7]!) put('F', x, y)
      const bend = (at: number) => Math.round(1.4 * Math.sin((step + at) / 2.1))
      if (step > 7) put('F', 19 + bend(0) - Math.floor((25 - step) / 6), y, step > 14 ? 3 : 2)
      if (step > 13) put('F', 27 + bend(3) + Math.floor((25 - step) / 7), y, 2)
      if (step > 16) put('Y', 20 + bend(0) - Math.floor((25 - step) / 6), y)
    }
    // Rocks on the way up.
    for (const [x, y, wide] of [[8, 31, 3], [14, 28, 2], [12, 31, 2], [22, 31, 3], [23, 25, 2]] as const) put('E', x, y, wide)
    for (const [x, y, wide] of [[33, 30, 3], [31, 26, 2], [38, 32, 2]] as const) put('M', x, y, wide)
    put('Y', 20, 8, 8)
  }, [0, 1, 2].map(puff => `<path class="smoke air" style="animation-delay:${puff * -1.4}s" fill="var(--px-paper-shade)" d="M${22 + puff * 2} 3h4v3h-4z"/>`).join('')),
}

/**
 * <px-place model="house"></px-place>
 * Somewhere to go: inside a link it is a menu, on a drawing it is a map. At night its windows are lit.
 * `model` is house, office, clock, market, hotel, lighthouse or volcano. `color` is for the roof, and for the lava of the volcano.
 * `label` says what it is to screen readers.
 */
export class PxPlace extends drawing(PLACES, '--roof', `
  .night { opacity: calc(var(--px-night, 0)*.4); }
  .night .steps2 > .step { animation-duration: 4s; }
  .night .steps2 > .step:last-child { animation-delay: -2s; }
  .smoke { opacity: .5; animation: smoke 4.2s steps(9) infinite; }
  @keyframes smoke { 0% { opacity: .7; transform: translate(0, 4px); } 100% { opacity: 0; transform: translate(5px, -12px); } }
`) {}
define('px-place', PxPlace)
