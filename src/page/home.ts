/** The room at the top of the page: some objects of the set in their place, each with a small menu to try it on the spot. */
import type { PxCat, PxDisks, PxLamp, PxRadio } from '../objects'
import { draw, outline, picture } from '../objects/pixels'
import { entryOf, markup, swatch } from './catalog'
import { PALETTES } from './palettes'
import { scenery } from './room'
import { words } from './tip'
import { change, form, open } from './workbench'

/** What the menu of each object changes, with an icon for each option, how it starts when that is not the usual way, and what a touch on it does (`tap`) if it has nothing of its own to do. Where it stands is in room.css. */
const PLACES: { tag: string; tap?: string; menu: Record<string, string>; start?: Record<string, string>; inside?: string; spark?: keyof typeof SPARKS }[] = [
  { tag: 'px-clock', tap: 'model', menu: { model: 'swap', zone: 'globe' }, start: { model: 'cat' } },
  { tag: 'px-lamp', menu: { model: 'swap', color: 'brush' }, start: { beam: '0' } },
  { tag: 'px-radio', menu: { model: 'swap', color: 'brush' }, spark: 'note' },
  { tag: 'px-plant', tap: 'value', menu: { model: 'swap', value: 'water' } },
  { tag: 'px-person', tap: 'look', menu: { look: 'person', wear: 'hat' }, start: { look: 'tom' } },
  { tag: 'px-cat', menu: { coat: 'paw', wear: 'hat' }, spark: 'heart' },
  { tag: 'px-disks', menu: { model: 'swap' }, inside: PALETTES.map(({ id, name, disk, icon }) => `<px-disk value="${id}" color="${disk}" icon="${icon}">${name}</px-disk>`).join('') },
]
const SPARKS = {
  star: ['.Y.', 'YWY', '.Y.'], heart: ['C.C', 'CCC', '.C.'], note: ['.KK', '.K.', 'KK.'], drop: ['.L.', '.L.'],
}
const COLORS = { Y: 'var(--px-yellow)', W: 'var(--px-paper)', C: 'var(--px-accent-light)', K: 'var(--px-text)', L: 'var(--px-blue)' }

const room = document.querySelector<HTMLElement>('.room')!
const still = matchMedia('(prefers-reduced-motion: reduce)')
room.insertAdjacentHTML('afterbegin', `<div class="scenery" aria-hidden="true">${scenery}</div>`)

// --- What happens when something changes -----------------------------------
/** Little pixels fly out of an object; water falls on it instead. */
function burst(thing: HTMLElement, spark: keyof typeof SPARKS) {
  if (still.matches) return
  const px = parseFloat(getComputedStyle(room).getPropertyValue('--px'))
  const count = 9, rows = SPARKS[spark], falls = spark === 'drop'
  for (let index = 0; index < count; index++) {
    const piece = document.createElement('span')
    piece.className = 'spark'
    piece.innerHTML = picture(3, 3, draw(rows, COLORS))
    thing.append(piece)
    const turn = index / count * 2 * Math.PI, far = (16 + Math.random() * 12) * px
    const [x, y] = falls ? [(index - 4) * 2 * px, 0] : [Math.cos(turn) * far, Math.sin(turn) * far * .8]
    const frames = falls
      ? [{ translate: `${x}px ${-26 * px}px`, opacity: 1 }, { translate: `${x}px ${12 * px}px`, opacity: 1, offset: .9 }, { translate: `${x}px ${12 * px}px`, opacity: 0 }]
      : [{ translate: '0 0', opacity: 1 }, { translate: `${x}px ${y}px`, opacity: 1, offset: .7 }, { translate: `${x}px ${y + 3 * px}px`, opacity: 0 }]
    piece.animate(frames, { duration: 520 + Math.random() * 200, delay: falls ? Math.random() * 350 : 0, easing: 'steps(9)', fill: 'both' }).finished.then(() => piece.remove(), () => piece.remove())
  }
}
/** The object gets squashed and springs back, or swings when it hangs. */
function bounce(object: Element, hangs: boolean) {
  if (still.matches) return
  const frames = hangs ? ['0deg', '7deg', '-5deg', '2deg', '0deg'].map(rotate => ({ rotate })) : ['1 1', '1.08 .86', '.95 1.08', '1 1'].map(scale => ({ scale }))
  object.animate(frames, { duration: hangs ? 700 : 300, easing: hangs ? 'ease-in-out' : 'steps(4)' })
}

// --- The objects and their menus -------------------------------------------
const said = document.createElement('p')
said.className = 'hidden'
said.role = 'status'

PLACES.forEach(({ tag, tap, menu, start, inside, spark = 'star' }, order) => {
  const entry = entryOf(tag)
  const values: Record<string, string> = Object.fromEntries(entry.options.map(({ name, value = '' }) => [name, start?.[name] ?? value]))
  const place = document.createElement('div')
  place.className = 'place'
  place.dataset.tag = tag
  if (tap) place.dataset.tap = tap
  place.style.setProperty('--order', String(order))
  place.innerHTML = `<div class="thing">${markup(entry, name => values[name]!)}</div>
    <div class="menu" role="group" aria-label="${entry.name}">${Object.entries(menu).map(([name, icon]) => `<button type="button" class="turn" data-option="${name}"><px-icon name="${icon}"></px-icon><span class="tip"></span></button>`).join('')}<button type="button" class="turn code"><px-icon name="code"></px-icon><span class="tip">${words(entry.name, 'Code', tag)}</span></button></div>`
  const thing = place.querySelector<HTMLElement>('.thing')!, object = thing.firstElementChild!
  if (inside) object.innerHTML = inside

  place.querySelectorAll<HTMLButtonElement>('.turn[data-option]').forEach(button => {
    const { name, label, kind, choices, max = 0 } = entry.options.find(option => option.name === button.dataset.option)!
    // A range moves by a fifth.
    const steps = choices ?? Array.from({ length: 6 }, (_, step) => [String(max / 5 * step), `${20 * step}%`] as const)
    const tip = button.querySelector('.tip')!
    const now = () => steps.findIndex(([value]) => value === values[name])
    const tell = () => {
      const [value, choice] = steps[now()]!
      tip.innerHTML = words(entry.name, label, (kind === 'color' && value ? swatch(value) : '') + choice, steps.map((_, index) => `<i${index === now() ? ' class="on"' : ''}></i>`).join(''))
      return `${entry.name}, ${label}: ${choice}`
    }
    /** To the next choice or the one before, and from one end to the other. */
    const go = (by: 1 | -1) => {
      values[name] = steps[(now() + by + steps.length) % steps.length]![0]
      change(object, name, values[name] || null)
      said.textContent = tell()
      fit(button)
      bounce(object, tag === 'px-lamp' || tag === 'px-clock')
      burst(thing, menu[name] === 'water' ? 'drop' : spark)
    }
    button.addEventListener('click', () => go(1))
    if (tap === name) object.addEventListener('click', () => go(1))
    button.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') go(1)
      else if (event.key === 'ArrowLeft') go(-1)
    })
    tell()
  })
  place.querySelectorAll<HTMLButtonElement>('.turn').forEach(button => {
    button.addEventListener('pointerenter', () => fit(button))
    button.addEventListener('focus', () => fit(button))
  })
  place.querySelector('.code')!.addEventListener('click', () => open(tag, Object.fromEntries(Object.keys(menu).map(name => [name, values[name]!]))))
  if (tag === 'px-cat') object.addEventListener('change', () => burst(thing, 'heart'))
  room.append(place)
})
room.append(said)

// The way down comes last, after the objects.
const down = room.querySelector('.down')!
const arrow = outline(['...WWWWW...', '...WWWWI...', '...WWWWI...', 'WWWWWWWWWWW', '.WWWWWWWWI.', '..WWWWWWI..', '...WWWWI...', '....WWI....', '.....I.....'])
down.insertAdjacentHTML('beforeend', picture(13, 11, draw(arrow, { K: 'var(--px-line)', W: '#fff', I: 'var(--px-paper-shade)' })))
room.append(down)

/** Keeps the words of a button inside the window. */
function fit(button: HTMLElement) {
  const tip = button.querySelector<HTMLElement>('.tip')!
  tip.style.setProperty('--shift', '0px')
  const half = tip.offsetWidth / 2 + 10, { left, width } = button.getBoundingClientRect(), center = left + width / 2
  tip.style.setProperty('--shift', `${Math.round(Math.max(0, half - center) - Math.max(0, center + half - document.documentElement.clientWidth))}px`)
}

// --- Near things move more than far ones -----------------------------------
room.addEventListener('pointermove', ({ clientX, pointerType }) => {
  if (pointerType === 'mouse' && !still.matches) room.style.setProperty('--pan', (clientX / innerWidth * 2 - 1).toFixed(3))
})
room.addEventListener('pointerleave', () => room.style.setProperty('--pan', '0'))

// --- The disks are the palettes, the same as in the set --------------------
const disks = room.querySelector<PxDisks>('px-disks')!
const tell = () => { disks.value = String(new FormData(form).get('palette')) }
disks.setAttribute('label', 'Palette')
disks.addEventListener('change', () => {
  form.querySelector<HTMLInputElement>(`[name=palette][value=${disks.value}]`)!.checked = true
  form.dispatchEvent(new Event('input'))
})
form.addEventListener('input', tell)
tell()

// --- Everybody dances while the radio plays --------------------------------
const radio = room.querySelector<PxRadio>('px-radio')!
let dances: Animation[] = []
radio.addEventListener('change', () => {
  if (radio.playing === dances.length > 0) return
  dances.forEach(dance => dance.cancel())
  dances = !radio.playing || still.matches ? [] : [...room.querySelectorAll('px-plant, px-person, px-cat')].map((dancer, index) =>
    dancer.animate([{ scale: '1 1', rotate: '-3deg' }, { scale: '1.04 .92', rotate: '0deg' }, { scale: '1 1', rotate: '3deg' }], { duration: 500, delay: index * 60, direction: 'alternate', iterations: Infinity, easing: 'steps(3)' }))
})

// --- The dark wakes the cat up ----------------------------------------------
document.addEventListener('change', event => {
  const lamp = event.target as PxLamp
  if (lamp.localName === 'px-lamp' && !lamp.on) room.querySelector<PxCat>('px-cat')!.awake = true
})
