import { BASE, Element, define, draw, name, outline, paint, picture, sheet } from './pixels'

type Hair = 'short' | 'long' | 'bun' | 'curly' | 'ponytail' | 'mohawk' | 'scarf' | 'cap' | 'bald' | 'none'

/** Hair and skin are their own; clothes follow the palette. First drawn for the game TripSafety Simulation. */
export const PEOPLE = {
  elena: { hair: 'long', H: '#c4543f', S: '#ffd9bd', B: 'var(--px-leaf)' },
  lucas: { hair: 'short', H: '#5a3a2e', S: '#f0b98d', B: 'var(--px-yellow)' },
  hana: { hair: 'bun', H: '#23203f', S: '#ffdcb8', B: 'var(--px-accent-light)' },
  tom: { hair: 'curly', H: '#2a1d25', S: '#9a5f42', B: 'var(--px-blue)' },
  omar: { hair: 'cap', H: 'var(--px-accent)', S: '#c98a5e', B: 'var(--px-paper)' },
  mira: { hair: 'short', H: '#9aa2cc', S: '#e8b48c', B: 'var(--px-accent)' },
  boss: { hair: 'bald', H: '#7d5a48', S: '#f0b98d', B: 'color-mix(in oklab, var(--px-blue) 45%, var(--px-ink))', wear: 'moustache suit' },
  sofia: { hair: 'long', H: '#f0c25c', S: '#ffd9bd', B: 'var(--px-wood)' },
} satisfies Record<string, { hair: Hair; H: string; S: string; B: string; wear?: string }>
export type PersonName = keyof typeof PEOPLE

export const HAIR: Record<Hair, string[]> = {
  ponytail: ['............', '...HHHHHH..H', '..HHHHHHHHHH', '.HHHHHHHHHHH', '.HHSSSSSSHH.', '.HSSSSSSSSH.'],
  mohawk: ['.....HH.....', '....HHHH....', '....HHHH....', '...SHHHHS...', '..SSSHHSSS..', '..SSSSSSSS..'],
  scarf: ['...HHHHHH...', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HHHSSSSHHH.', '.HHSSSSSSHH.', '.HHSSSSSSHH.'],
  bald: ['............', '............', '...SSSSSS...', '..SSSSSSSS..', '.HHSSSSSSHH.', '.HHSSSSSSHH.'],
  none: ['............', '............', '...SSSSSS...', '..SSSSSSSS..', '..SSSSSSSS..', '..SSSSSSSS..'],
  short: ['............', '...HHHHHH...', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HSSHSSSSSH.', '.HSSSSSSSSH.'],
  long: ['............', '...HHHHHH...', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HHHSSSSSHH.', '.HHSSSSSSHH.'],
  bun: ['....HHHH....', '....HHHH....', '..HHHHHHHH..', '.HHHHHHHHHH.', '.HHSSSSSSHH.', '.HSSSSSSSSH.'],
  curly: ['..HH.HH.HH..', '.HHHHHHHHHH.', 'HHHHHHHHHHHH', 'HHHHHHHHHHHH', 'HHHSSSSSSHHH', '.HSSSSSSSSH.'],
  cap: ['............', '...HHHHHH...', '..HHHHHHHH..', '..HHHHHHHH..', '.HHHHHHHHHHH', '..SSSSSSSS..'],
}
const COLORS = {
  H: 'var(--hair)', S: 'var(--skin)', B: 'var(--shirt)', L: 'var(--px-wood-shade)', E: 'var(--px-ink)', X: '#a8453f',
  K: 'var(--px-line)', W: 'var(--px-paper)', I: 'var(--px-paper-shade)', R: 'var(--px-accent)', Y: 'var(--px-yellow)', G: 'var(--px-leaf)', O: 'var(--px-wood-shade)',
  A: 'var(--bag)', C: 'color-mix(in oklab, var(--bag) 65%, var(--px-ink))',
}
const LEGS = [['...LL..LL...', '...KK..KK...'], ['...LL..KK...', '...KK.......'], ['...KK..LL...', '.......KK...']]

/** What they can wear: rows laid over the drawing, from a given line down. */
export const WEAR = {
  glasses: { from: 6, rows: ['..KWEKKEWK..', '..KWEKKEWK..'] },
  sunglasses: { from: 6, rows: ['..KKKKKKKK..', '..KKKSSKKK..'] },
  beard: { from: 8, rows: ['..H......H..', '..HHXXXXHH..', '...HHHHHH...'] },
  headphones: { from: 0, rows: ['............', '..EEEEEEEE..', '.EE......EE.', '.E........E.', 'E..........E', 'RR........RR', 'RR........RR', 'RR........RR'] },
  moustache: { from: 8, rows: ['..SHHHHHHS..'] },
  suit: { from: 10, rows: ['..BBWRRWBB..', '.BBBWRRWBBB.', '.SBBBRRBBBS.'] },
  tie: { from: 10, rows: ['....WRRW....', '.....RR.....', '.....RR.....'] },
}

/** The eyes, when they are not open, and the mouth. */
export const MOODS: Record<'happy' | 'worried' | 'surprised' | 'asleep', { eyes?: string[]; mouth?: string[] }> = {
  happy: { mouth: ['SXXXXXXS', '.SXRRXS.'] },
  worried: { mouth: ['SSSXXSSS', '.SXSSXS.'] },
  surprised: { mouth: ['SSSXXSSS', '.SSXXSS.'] },
  asleep: { eyes: ['..SSSSSSSS..', '..SEESSEES..'] },
}
const CALM = { eyes: ['..SSESSESS..', '..SSESSESS..'], mouth: ['SXSSSSXS', '.SSXXSS.'] }

/** What they can hold, and the line it starts from. */
export const HELD = {
  coffee: { from: 8, rows: ['.III.', 'IIIII', 'WWWWW', 'OOOOO', 'OOOOO', 'WWWWW', '.WWW.'] },
  flower: { from: 6, rows: ['.RRR.', 'RRYRR', '.RRR.', '..G..', '.GG..', '..GG.', '..G..', '..G..'] },
  flag: { from: 1, rows: ['ORRRRR.', 'ORRRRRR', 'ORRRRRR', 'ORRRRR.', ...Array<string>(9).fill('O......')] },
  gift: { from: 8, rows: ['..R.R..', 'YYYRYYY', 'YYYRYYY', 'RRRRRRR', 'YYYRYYY', 'YYYRYYY'] },
}
export const POSES = { wave: 'Waving', jump: 'Jumping' }
const BAG = ['.III.', '.I.I.', ...Array<string>(6).fill('AACAA')]

const SHIRTS = ['var(--px-leaf)', 'var(--px-yellow)', 'var(--px-accent-light)', 'var(--px-blue)', 'var(--px-accent)', 'var(--px-coat)', 'var(--px-wood)', 'var(--px-paper)']
const HAIR_COLORS = ['#23203f', '#3a2723', '#5a3a2e', '#8a5a36', '#c4543f', '#f0c25c', '#9aa2cc', '#e06fae']
const SKINS = ['#ffd9bd', '#f0b98d', '#e8b48c', '#c98a5e', '#9a5f42', '#6b3f2c']
/** Most of them wear nothing special. */
const EXTRAS = ['', '', '', '', 'glasses', 'glasses', 'sunglasses', 'headphones', 'moustache', 'beard']

type Someone = { hair: Hair; H: string; S: string; B: string; wear?: string }
/** Somebody made out of a word. The word says nothing about them, but it always gives the same person. */
function someone(seed: string): Someone {
  let hash = 2166136261
  for (const letter of seed) hash = Math.imul(hash ^ letter.codePointAt(0)!, 16777619)
  const pick = <Item>(list: Item[]) => {
    hash = Math.imul(hash ^ hash >>> 15, 2246822507)
    return list[((hash ^ hash >>> 13) >>> 0) % list.length]!
  }
  return { hair: pick((Object.keys(HAIR) as Hair[]).filter(hair => hair !== 'none')), H: pick(HAIR_COLORS), S: pick(SKINS), B: pick(SHIRTS), wear: pick(EXTRAS) }
}

interface Looks { hair: Hair; wear: string; mood: string; pose: string; hold: string; bag: boolean }
/** Everything on one sheet, so that the outline runs around all of it. `arm` is where the hand that waves is. */
function body({ hair, wear, mood, pose, hold, bag }: Looks, legs: string[], arm: number, lines?: number) {
  const { eyes, mouth } = { ...CALM, ...(Object.hasOwn(MOODS, mood) ? MOODS[mood as keyof typeof MOODS] : {}) }
  const side = hair === 'long' || hair === 'scarf' ? 'H' : '.'
  const held = pose !== 'wave' && Object.hasOwn(HELD, hold) ? HELD[hold as keyof typeof HELD] : undefined
  const left = bag ? 6 : pose === 'wave' ? 3 : 0, right = held ? held.rows[0]!.length : pose === 'wave' ? 3 : 0
  const { put, lay, rows } = sheet(left + 12 + right, 16)
  lay([...HAIR[hair], ...eyes, ...mouth.map(row => `.${side}${row}${side}.`), '..BBBBBBBB..', '.BBBBBBBBBB.', '.SBBBBBBBBS.', '...LLLLLL...', ...legs], left, 0)
  for (const item of wear.split(' ')) if (Object.hasOwn(WEAR, item)) lay(WEAR[item as keyof typeof WEAR].rows, left, WEAR[item as keyof typeof WEAR].from)
  if (bag) lay(BAG, 0, 8)
  if (held) lay(held.rows, left + 12, held.from)
  if (pose === 'wave') {
    put('.', left + 10, 12)
    put('B', left + 11, 9, 1, 2)
    put('B', left + 12, 8, 1, 2)
    put('S', left + 12 + arm, 6 - arm, 2, 2)
  } else if (pose === 'jump') {
    for (const x of [0, 11]) {
      put('.', left + (x ? 10 : 1), 12)
      put('B', left + x, 9, 1, 2)
      put('S', left + x, 7, 1, 2)
    }
  }
  const all = outline(rows()).slice(0, lines)
  return { width: all[0]!.length, art: draw(all, COLORS) }
}

/** A square picture, from the shoulders up. */
const PORTRAIT = { size: 20, lines: 14, frame: 'M1 0h18v1H1zM1 19h18v1H1zM0 1h1v18H0zM19 1h1v18h-1z', back: 'M1 1h18v18H1z' }

const STYLE = `${BASE}
  .step { visibility: hidden; }
  .step:first-child { visibility: visible; }
  :host([walking]) .step { animation: step .6s steps(1) infinite; }
  :host([walking]) .step:first-child { visibility: hidden; animation: none; }
  :host([walking]) .step:last-child { animation-delay: -.3s; }
  :host([pose='wave']:not([walking])) .step { animation: step .6s steps(1) infinite; }
  :host([pose='wave']:not([walking])) .step:last-child { animation-delay: -.3s; }
  :host([pose='jump']) svg { animation: jump .9s steps(1) infinite; }
  @keyframes step { 0% { visibility: visible; } 50%, 100% { visibility: hidden; } }
  @keyframes jump { 0%, 60%, 100% { translate: none; } 10%, 48% { translate: 0 calc(-3*var(--px, 4px)); } 18%, 38% { translate: 0 calc(-5*var(--px, 4px)); } 26% { translate: 0 calc(-6*var(--px, 4px)); } }
  @media (prefers-reduced-motion: reduce) { svg, .step { animation: none !important; } :host([walking]) .step:first-child { visibility: visible; } }
`

/**
 * <px-person look="hana"></px-person>
 * Someone to tell your story: a guide, a guest, whoever wrote the page. `mood` changes the face (happy, worried, surprised, asleep), `walking` moves the legs and `pose` is wave or jump.
 * `look` is one of eight people. With `seed`, such as the name or the number of a user, everybody has their own face, always the same. Change them with `hair`, `hair-color`, `skin`, `shirt` and `wear` (glasses, sunglasses, beard, moustache, headphones, tie, suit; more than one with a space between them).
 * `hold` puts something in their hand: coffee, flower, flag or gift. `bag` is a suitcase, and its colour if you give one.
 * `portrait` is a square picture from the shoulders up, for a comment or a profile, and `color` is what is behind.
 * `label` is their name for screen readers.
 */
export class PxPerson extends Element {
  static observedAttributes = ['look', 'seed', 'portrait', 'color', 'mood', 'label', 'hair', 'hair-color', 'skin', 'shirt', 'wear', 'pose', 'hold', 'bag', 'walking']

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${STYLE}</style><span></span>`
  }

  get walking() { return this.hasAttribute('walking') }
  set walking(walking) { this.toggleAttribute('walking', Boolean(walking)) }
  get portrait() { return this.hasAttribute('portrait') }
  set portrait(portrait) { this.toggleAttribute('portrait', Boolean(portrait)) }

  connectedCallback() { this.update() }
  attributeChangedCallback() { if (this.isConnected) this.update() }

  private update() {
    const span = this.shadowRoot!.querySelector('span')!
    name(span, this.getAttribute('label'))
    const read = (attribute: string) => this.getAttribute(attribute) ?? ''
    const known = Object.hasOwn(PEOPLE, read('look')) ? read('look') as PersonName : 'elena'
    const person: Someone = read('seed') ? someone(read('seed')) : PEOPLE[known], hair = read('hair')
    paint(span, '--hair', read('hair-color') || person.H)
    paint(span, '--skin', read('skin') || person.S)
    paint(span, '--shirt', read('shirt') || person.B)
    paint(span, '--bag', read('bag') || 'var(--px-yellow)')
    paint(span, '--back', read('color') || 'color-mix(in oklab, var(--shirt) 40%, var(--px-paper))')
    const looks = { hair: Object.hasOwn(HAIR, hair) ? hair as Hair : person.hair, wear: read('wear') || (person.wear ?? ''), mood: read('mood'), pose: read('pose'), hold: read('hold'), bag: this.hasAttribute('bag') }
    if (this.portrait) {
      const { size, lines, frame, back } = PORTRAIT, { art } = body({ ...looks, pose: '', hold: '', bag: false }, LEGS[0]!, 0, lines)
      span.innerHTML = picture(size, size, `<path fill="var(--back)" d="${back}"/><g transform="translate(3 5)">${art}</g><path fill="var(--px-line)" d="${frame}"/>`)
      return
    }
    // The legs and the arm of every picture: standing and two steps, or a hand that goes left and right.
    const pictures = (looks.pose === 'wave' && !this.walking ? [[0, 0], [0, 1]] : [[0, 0], [1, 0], [2, 1]]).map(([legs, arm]) => body(looks, LEGS[legs!]!, arm!))
    span.innerHTML = picture(pictures[0]!.width, 18, pictures.map(({ art }) => `<g class="step">${art}</g>`).join(''))
  }
}
define('px-person', PxPerson)
