import { drawing, steps, type Art } from './drawing'
import { define, draw, outline, sheet, type Sheet } from './pixels'

const FAIR = 'var(--tone, var(--px-paper))', GREY = 'var(--tone, color-mix(in oklab, var(--px-blue) 45%, var(--px-paper-shade)))', LIGHT = 'var(--tone, var(--px-yellow))'
const cloudy = (color: string) => ({ K: 'var(--px-line)', C: color, H: `color-mix(in oklab, ${color} 55%, white)`, S: `color-mix(in oklab, ${color} 80%, var(--px-ink))`, Y: 'var(--px-yellow)', W: 'var(--px-paper)' })
const bright = { K: 'var(--px-line)', Y: LIGHT, H: `color-mix(in oklab, ${LIGHT} 55%, white)`, S: `color-mix(in oklab, ${LIGHT} 68%, var(--px-coat))` }

const PUFFS = [[6, 10.4, 5], [12.8, 6.4, 6.3], [21, 8.6, 5.4], [26.8, 11, 4.1]] as const
const inCloud = (x: number, y: number) => y < 15 && (PUFFS.some(([middle, line, radius]) => Math.hypot(x + .5 - middle, y + .5 - line) < radius) || (y > 10 && x > 3 && x < 28))
/** A row of circles with a flat bottom, light above and dark below. */
function cloud(color: string, height = 15, more?: (sheet: Sheet) => void): Art {
  const page = sheet(32, height)
  for (let y = 0; y < 15; y++) for (let x = 0; x < 32; x++) if (inCloud(x, y)) page.put(!inCloud(x, y - 2) ? 'H' : y > 11 ? 'S' : 'C', x, y)
  more?.(page)
  return { width: 34, height: height + 2, art: draw(outline(page.rows()), cloudy(color)) }
}
/** Drops or flakes under a cloud, each one a little later than the one before. */
const falling = (name: string, spots: readonly (readonly [number, number])[], drop: (x: number, y: number) => string) =>
  spots.map(([x, y], index) => `<g class="${name}" style="animation-delay:${(index * -.37).toFixed(2)}s">${drop(x, y)}</g>`).join('')
const DROPS = [[5, 19], [11, 21], [17, 18], [23, 21], [28, 19]] as const
const rain = (spots: readonly (readonly [number, number])[]) => falling('drop', spots, (x, y) => `<path fill="var(--px-blue)" d="M${x} ${y}h1v4h-1z"/>`)
const flake = (x: number, y: number) => `<path fill="var(--px-line)" d="M${x} ${y - 1}h2v1h1v2h-1v1h-2v-1h-1v-2h1z"/><path fill="var(--px-paper)" d="M${x} ${y}h2v2h-2z"/>`

const round = ({ put }: Sheet, letter: (x: number, y: number) => string | undefined, size: number) => {
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const found = letter(x + .5, y + .5)
    if (found) put(found, x, y)
  }
}
/** The rays are long straight ahead and short in the corners, then the other way round. */
function sun(turned: boolean) {
  const page = sheet(30, 30), near = turned ? 11 : 10
  round(page, (x, y) => Math.hypot(x - 15, y - 15) < 8 ? Math.hypot(x - 13.5, y - 13.5) > 8.2 ? 'S' : Math.hypot(x - 16.5, y - 16.5) > 8.6 ? 'H' : 'Y' : undefined, 30)
  const long = turned ? 2 : 4
  page.put('Y', 14, 15 - near - long, 2, long)
  page.put('Y', 14, 15 + near, 2, long)
  page.put('Y', 15 - near - long, 14, long, 2)
  page.put('Y', 15 + near, 14, long, 2)
  for (const [right, down] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) for (let step = 0; step < (turned ? 3 : 2); step++) {
    const far = 7 + step
    page.put('Y', right ? 15 + far : 13 - far, down ? 15 + far : 13 - far, 2, 2)
  }
  return draw(outline(page.rows()), bright)
}
function moon(): Art {
  const page = sheet(22, 22)
  round(page, (x, y) => Math.hypot(x - 10, y - 11) < 9.6 && Math.hypot(x - 15, y - 8.5) > 7.6 ? Math.hypot(x - 11.5, y - 10) > 9.4 ? 'S' : Math.hypot(x - 8.5, y - 12.5) > 9.2 ? 'H' : 'Y' : undefined, 22)
  const star = (x: number, y: number) => `<path class="star" style="animation-delay:${-x / 9}s" fill="var(--px-yellow)" d="M${x} ${y - 1}h1v1h1v1h-1v1h-1v-1h-1v-1h1z"/>`
  return { width: 24, height: 24, art: draw(outline(page.rows()), bright) + star(17, 8) + star(21, 14) + star(20, 3) }
}

export const WEATHER = {
  sun: (): Art => ({ width: 32, height: 32, art: steps(sun(false), sun(true)) }),
  cloud: () => cloud(FAIR),
  rain: (): Art => { const sky = cloud(GREY, 26); return { ...sky, art: rain(DROPS) + sky.art } },
  storm: (): Art => {
    const sky = cloud(GREY, 28), bolt = draw(outline(['...YYY', '..YYY.', '.YYY..', 'YYYYYY', '...YY.', '..YY..', '..Y...']), cloudy(GREY), 12, 15)
    return { ...sky, art: rain([DROPS[0], [9, 23], DROPS[3], DROPS[4]]) + sky.art + `<g class="bolt">${bolt}</g>` }
  },
  snow: (): Art => { const sky = cloud(FAIR, 28); return { ...sky, art: falling('flake', [[4, 20], [10, 24], [16, 20], [22, 24], [27, 20]], flake) + sky.art } },
  moon,
}

/**
 * <px-weather model="rain"></px-weather>
 * The forecast, or the state of something: fine, uncertain, in trouble. Rain and snow fall, and the storm has a bolt every few seconds.
 * `model` is sun, cloud, rain, storm, snow or moon, and `color` is for the cloud or the light.
 * `label` says what it means to screen readers.
 */
export class PxWeather extends drawing(WEATHER, '--tone', `
  .steps2 > .step { animation-duration: 1.6s; }
  .steps2 > .step:last-child { animation-delay: -.8s; }
  .drop { animation: drop .75s steps(6) infinite; }
  .flake { animation: flake 2.8s steps(8) infinite; }
  .star { animation: twinkle 2.6s steps(1) infinite; }
  .bolt { animation: bolt 4s steps(1) infinite; }
  @keyframes drop { from { transform: translateY(-4px); } to { transform: translateY(5px); opacity: .2; } }
  @keyframes flake { from { transform: translateY(-5px); } 50% { transform: translate(1px, 0); } to { transform: translateY(5px); opacity: 0; } }
  @keyframes twinkle { 50% { opacity: .2; } }
  @keyframes bolt { 0%, 45% { opacity: 1; } 55%, 100% { opacity: 0; } }
`) {}
define('px-weather', PxWeather)
