/** What is around the object you picked: a room, a table, a wall, the outdoors or a page. It is only a background: the object is the code below it. */
import type { Entry } from './catalog'
import { picture, pixelOf } from '../objects/pixels'
import { boards, box, cabinet, fill, oval } from './room'

type Setting = 'room' | 'table' | 'wall' | 'outdoors' | 'page'
type Pose = 'stands' | 'hangs' | 'floats'

/** Where the objects are at home, and how they stay there. The first line that fits counts; what is not here goes by its group. */
const HOMES: [selector: string, setting: Setting, pose: Pose][] = [
  ['px-lamp', 'room', 'hangs'],
  ['px-person, px-cat', 'room', 'stands'],
  ['px-clock[model="alarm"], px-disks, px-radio, px-plant, px-book', 'table', 'stands'],
  ['px-clock, px-frame, px-postcard', 'wall', 'floats'],
  ['px-weather', 'outdoors', 'floats'],
  ['px-fence[model="flags"], px-fence[model="lights"]', 'room', 'hangs'],
  ['px-fence', 'outdoors', 'stands'],
]
const homeOf = (object: Element, { group }: Entry): [Setting, Pose] => {
  const home = HOMES.find(([selector]) => object.matches(selector))
  if (home) return [home[1], home[2]]
  return group === 'world' ? ['outdoors', 'stands'] : ['page', 'floats']
}

// --- The drawings: zero is the line where the ground starts, in the middle ---
const WIDE = 260
const drawing = (above: number, below: number, art: string) =>
  `<span class="art" style="--above:${above}">${picture(WIDE, above + below, `<g transform="translate(${WIDE / 2} ${above})">${art}</g>`)}</span>`
/** A line that goes up and down in steps: how high it is, one number for every `step` pixels. */
const hills = (color: string, step: number, heights: number[]) =>
  fill(color, Array.from({ length: Math.ceil(WIDE / step) }, (_, index) => { const high = heights[index % heights.length]!; return `M${index * step - WIDE / 2} ${-high}h${step}v${high}h-${step}z` }).join(''))
const cloud = (x: number, y: number) => fill('cloud', `M${x} ${y}h5v-2h7v-2h8v2h5v2h6v3H${x - 4}v-2h4z`)
const tuft = (x: number, y: number) => fill('px-leaf-shade', `M${x} ${y}h1v2h-1zM${x + 2} ${y - 1}h1v3h-1zM${x + 4} ${y}h1v2h-1z`)
const at = (places: [number, number][], one: (x: number, y: number) => string) => places.map(([x, y]) => one(x, y)).join('')

const SETTINGS: Record<Setting, string> = {
  room: drawing(8, 60, box('px-line', -130, -8, WIDE, 1) + box('px-paper', -130, -7, WIDE, 4) + box('px-paper-shade', -130, -3, WIDE, 2) + box('px-line', -130, -1, WIDE, 1)
    + `<g transform="translate(-130 0)">${boards(WIDE, [4, 5, 7, 9, 12, 16, 21])}</g>`
    + fill('px-line', oval(0, 14, 44, 10)) + fill('px-blue', oval(0, 13, 43, 9)) + fill('px-paper', oval(0, 13, 38, 7)) + fill('px-blue', oval(0, 13, 36, 6))),
  table: drawing(0, 38, `<g transform="translate(-68 0)">${cabinet}</g>`),
  wall: drawing(0, 60, box('px-line', -130, 0, WIDE, 1) + box('px-wood-light', -130, 1, WIDE, 2) + box('px-wood', -130, 3, WIDE, 57) + box('px-wood-shade', -130, 3, WIDE, 1)
    + Array.from({ length: 9 }, (_, index) => { const x = index * 30 - 133; return box('px-wood-shade', x, 8, 26, 1) + box('px-wood-shade', x, 8, 1, 40) + box('px-wood-light', x + 25, 9, 1, 40) }).join('')),
  outdoors: drawing(110, 60, `<g class="stars">${at([[-30, -38], [-13, -29], [9, -36], [27, -30], [-112, -78], [-94, -52], [-71, -92], [-58, -66], [-37, -84], [-22, -60], [-6, -98], [15, -74], [33, -56], [48, -90], [66, -68], [83, -50], [97, -86], [118, -62]], (x, y) => box('sun', x, y, 1, 1))}</g>
    <g class="clouds">${at([[-31, -33], [15, -27], [44, -66], [-76, -74], [-122, -52], [98, -50]], cloud)}</g>`
    + box('sea', -130, -13, WIDE, 13) + at([[-14, -4], [4, -9], [16, -5]], (x, y) => box('foam', x, y, 7, 1))
    + hills('hill', 5, [9, 10, 12, 13, 13, 12, 10, 9, 9, 10, 12, 14, 16, 18, 19, 20, 20, 19, 18, 16, 14, 11, 8, 5, 3, 1, 0, 0, 0, 0, 0, 2, 4, 7, 9, 11, 12, 13, 13, 12, 11, 11, 12, 14, 16, 17, 17, 16, 14, 12, 10, 9])
    + box('grass', -130, 0, WIDE, 60) + box('px-leaf', -130, 0, WIDE, 1) + at([[-58, 8], [-40, 19], [-19, 24], [22, 22], [38, 7], [53, 17], [-92, 14], [-110, 6], [84, 9], [106, 20]], tuft)),
  page: '',
}
/** A page that is still loading: its words are above and below the object. */
const LINES = `<span class="lines">${'<i></i>'.repeat(3)}</span><span class="lines low">${'<i></i>'.repeat(2)}</span>`

const scene = document.querySelector<HTMLElement>('.scene')!, spot = scene.querySelector<HTMLElement>('.spot')!, around = scene.querySelector<HTMLElement>('.around')!
const near = document.querySelector<HTMLElement>('.near')!, close = near.querySelector('input')!
/** How many times bigger it was when it came in. */
let first = 1

/** Puts an object where it belongs. Small ones are seen from closer, with all that is around them; `fresh` is for one that has just come in. */
export function place(object: HTMLElement, entry: Entry, fresh: boolean) {
  const [setting, pose] = homeOf(object, entry)
  if (scene.dataset.setting !== setting) around.innerHTML = SETTINGS[setting] || LINES
  scene.dataset.setting = setting
  scene.dataset.pose = pose
  // Everything is measured from far, and before any movement.
  scene.style.zoom = '1'
  scene.style.removeProperty('--ground')
  const wide = object.offsetWidth || 1, high = object.offsetHeight || 1, { offsetWidth: width, offsetHeight: height } = spot
  const fits = (across: number, down: number) => Math.min(width * across / wide, height * down / high)
  if (fresh) first = fits(.62, .52) >= 2 ? 2 : 1
  // It steps back only for something that would not fit.
  const zoom = close.checked && fits(.96, .8) >= first ? first : 1
  near.hidden = first === 1
  scene.style.zoom = String(zoom)
  // One that is taller than its place pushes the ground down.
  const style = getComputedStyle(scene), read = (name: string) => Number(style.getPropertyValue(name)), ground = read('--ground')
  const room = Math.floor((height / zoom - high) / pixelOf(scene)) + (pose === 'stands' ? read('--deep') - 1 : -2)
  if (room < ground) scene.style.setProperty('--ground', String(Math.min(ground, Math.max(6, room))))
}
