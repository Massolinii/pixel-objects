/** The set: a list of every object, the one you picked, its options and its code. All of it comes from the catalogue. */
import { CATALOG, GROUPS, entryOf, markup, quoted, swatch, type Entry, type Option } from './catalog'
import { notify, stamp } from '../objects'
import { copyButton } from './copy'
import { PALETTES, SEEDS, mix } from './palettes'
import { place } from './scene'

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!
export const form = find<HTMLFormElement>('.bench')
const stage = find<HTMLElement>('.stage')
const spot = find<HTMLElement>('.spot')
const tiles = find<HTMLElement>('.tiles')
const save = find<HTMLButtonElement>('#save')
const code = find('#made')
const reset = copyButton(find('#take'), code)
const still = matchMedia('(prefers-reduced-motion: reduce)')

// --- The list, one shelf for each group --------------------------------------
/** How an option is before anybody touches it. */
const start = ({ options }: Entry, name: string) => options.find(option => option.name === name)?.value ?? ''
const tile = (entry: Entry) => `
  <label class="tile"><input type="radio" name="object" value="${entry.tag}"${entry === CATALOG[0] ? ' checked' : ''}>
    <span class="thumb" style="zoom:${entry.thumb.pixel / 4}" inert>${entry.thumb.markup ?? markup(entry, name => start(entry, name))}</span>
    <strong>${entry.name}</strong> <small>${entry.job}</small></label>`
tiles.innerHTML = Object.entries(GROUPS).map(([group, words]) => `
  <div class="shelf" role="group" aria-labelledby="group-${group}"><p id="group-${group}">${words}</p><div>${CATALOG.filter(entry => entry.group === group).map(tile).join('')}</div></div>`).join('')

/** Brings the picked object into view in the list, without moving the page. In a narrow window the list is a strip. */
function reveal(tag: string) {
  const tile = tiles.querySelector(`[value="${tag}"]`)!.parentElement!, words = tile.closest('.shelf')!.firstElementChild!
  const box = tiles.getBoundingClientRect(), { top, bottom, left, width } = tile.getBoundingClientRect(), above = box.top + words.clientHeight
  if (tiles.scrollWidth > tiles.clientWidth) tiles.scrollLeft += left + width / 2 - box.left - box.width / 2
  else if (top < above) tiles.scrollTop += top - above
  else if (bottom > box.bottom) tiles.scrollTop += bottom - box.bottom
}

// --- The options -------------------------------------------------------------
/** With more drawings than these, there is a field to find one by name. */
const MANY = 24
const chip = (name: string, value: string, checked: boolean, words: string, picture = '') =>
  `<label class="chip"${picture ? ` title="${words}"` : ''}><input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}><span>${picture ? `<span class="hidden">${words}</span>${picture}` : words}</span></label>`

function field({ tag }: Entry, { name, label, kind, value = '', max, step, choices, picture }: Option) {
  const shared = `name="${tag}.${name}"`
  if (kind === 'check') return `<label class="check"><input type="checkbox" ${shared} value="1"> ${label}</label>`
  if (kind === 'text') return `<label class="field">${label} <input type="text" ${shared} value="${quoted(value)}" maxlength="${max}"></label>`
  if (kind === 'date') return `<label class="field">${label} <input type="date" ${shared} value="${value}"></label>`
  if (kind === 'range') return `<label class="field">${label} <input type="range" ${shared} value="${value}" max="${max}" step="${step}"><span class="now" data-of="${name}" aria-hidden="true"></span></label>`
  const drawn = kind === 'color' ? swatch : picture
  const chips = choices!.map(([choice, words]) => chip(`${tag}.${name}`, choice, choice === value, words, drawn?.(choice))).join('')
  // The last colour is free: the radio button takes its value from the colour field that lies over it.
  const free = kind === 'color' ? `<span class="chip free" title="Any colour"><input type="radio" ${shared} value="#e0568a" aria-label="Any colour"><span>${swatch('#e0568a')}</span><input type="color" value="#e0568a" aria-label="${label}: pick any"></span>` : ''
  const many = Boolean(drawn) && choices!.length > MANY
  const finder = many ? `<label class="field finder">Find <input type="search" placeholder="Type a name" autocapitalize="off" spellcheck="false"></label>` : ''
  // Drawings have no words, so the one you picked is written next to the label.
  return `<fieldset><legend>${label}${drawn ? ` <span class="now" data-of="${name}" aria-hidden="true"></span>` : ''}</legend>${finder}<div class="chips${many ? ' many' : ''}">${chips}${free}</div>${many ? '<p class="found" role="status"></p>' : ''}</fieldset>`
}
const ready = new Map<Entry, HTMLFieldSetElement>()
/** The options of an object, made the first time someone picks it. What is only yes or no comes last. */
function optionsOf(entry: Entry) {
  let options = ready.get(entry)
  if (!options) {
    options = document.createElement('fieldset')
    options.ariaLabel = entry.name
    const checks = entry.options.filter(({ kind }) => kind === 'check')
    options.innerHTML = entry.options.filter(({ kind }) => kind !== 'check').map(option => field(entry, option)).join('')
      + (checks.length ? `<div class="checks">${checks.map(option => field(entry, option)).join('')}</div>` : '')
    options.hidden = options.disabled = true
    find('.options').append(options)
    ready.set(entry, options)
  }
  return options
}
find('#palettes').innerHTML = PALETTES.map(({ id, name }, index) =>
  `<label class="chip"><input type="radio" name="palette" value="${id}"${index ? '' : ' checked'}><span><i class="swatch four" data-palette="${id}"></i>${name}</span></label>`).join('')
  + '<label class="chip"><input type="radio" name="palette" value="own"><span><i class="swatch four" data-palette="own"></i>Yours</span></label>'
find('.seeds').innerHTML = SEEDS.map(([id, name, color]) => `<label><input type="color" name="own-${id}" value="${color}"> ${name}</label>`).join('')

// --- What you see is the code below it -------------------------------------
const read = (name: string) => String(new FormData(form).get(name) ?? '')
const chosen = () => entryOf(read('object'))

function write() {
  const entry = chosen(), palette = read('palette'), line = read('line'), size = read('size')
  const own = palette === 'own' ? SEEDS.map(([id]) => `--own-${id}: ${read(`own-${id}`)}`) : []
  const style = [...own, ...(size === '4' ? [] : [`--px: ${size}px`])].join('; ')
  const page = (palette === 'harbour' ? '' : ` data-palette="${palette}"`) + (line && ` data-line="${line}"`) + (style && ` style="${style}"`)
  const object = markup(entry, name => read(`${entry.tag}.${name}`))
  const all = page ? `<html${page}>\n\n${object}` : object
  if (code.textContent !== all) {
    code.textContent = all
    reset()
  }
  for (const now of optionsOf(entry).querySelectorAll<HTMLElement>('.now')) {
    const value = read(`${entry.tag}.${now.dataset.of}`), choices = entry.options.find(({ name }) => name === now.dataset.of)!.choices
    now.textContent = choices ? choices.find(([choice]) => choice === value)?.[1] ?? value : value
  }
  return object
}

/** What is on the stage, and how the code made it. After that an object writes on itself, and on what it has inside. */
let shown: Entry | null = null
let source: Element | null = null
/** Its picture may come later, and make it taller. */
const grown = new ResizeObserver(([{ target }]) => { if (shown && target.isConnected) place(target as HTMLElement, shown, false) })
/** Puts the picked object on the stage. With `again` it is a new one, even if nothing changed. */
function show(again = false) {
  const entry = chosen(), root = document.documentElement, options = optionsOf(entry), fresh = entry !== shown
  root.dataset.palette = read('palette')
  root.dataset.line = read('line')
  find<HTMLElement>('.own').hidden = read('palette') !== 'own'
  for (const [id] of SEEDS) {
    if (read('palette') === 'own') root.style.setProperty(`--own-${id}`, read(`own-${id}`))
    else root.style.removeProperty(`--own-${id}`)
  }
  stage.style.setProperty('--px', `${read('size')}px`)
  if (fresh) {
    for (const other of ready.values()) other.hidden = other.disabled = other !== options
    find('.options').scrollTop = 0
    find('#name').textContent = entry.name
    find('#about').textContent = entry.about
    reveal(entry.tag)
  }
  shown = entry

  const next = document.createElement('template')
  next.innerHTML = write()
  const made = next.content.firstElementChild!
  let object = spot.firstElementChild as HTMLElement | null
  if (again || fresh || !object || made.localName !== source!.localName || made.innerHTML !== source!.innerHTML) {
    // A copy, because the object will write on itself.
    object = document.importNode(made as HTMLElement, true)
    spot.replaceChildren(object)
    grown.disconnect()
    grown.observe(object)
    save.hidden = !copied(object)
  } else {
    // The same object with other attributes: change those, so that the plant grows and the postcard turns. What it wrote by itself stays.
    const names = [...source!.getAttributeNames(), ...made.getAttributeNames(), ...entry.options.filter(({ inside }) => !inside).map(({ name }) => name)]
    for (const name of new Set(names)) change(object, name, made.getAttribute(name))
  }
  source = made
  place(object, entry, fresh)
  if (fresh && !still.matches) object.animate({ scale: ['.8', '1'], opacity: [0, 1] }, { duration: 160, easing: 'steps(4)' })
}
/** Gives an attribute to an object, or takes it away. */
export function change(object: Element, name: string, value: string | null) {
  if (value === object.getAttribute(name)) return
  if (value === null) object.removeAttribute(name)
  else object.setAttribute(name, value)
}

/** Fills an option of the form, whatever it is. A value that is not among the choices leaves it as it starts. */
function fill(entry: Entry, { name, kind, choices, max, value: first = '' }: Option, value: string) {
  const fields = [...optionsOf(entry).querySelectorAll<HTMLInputElement>(`[name="${entry.tag}.${name}"]`)]
  if (kind === 'check') fields[0]!.checked = Boolean(value)
  else if (!choices) fields[0]!.value = kind === 'text' ? value.slice(0, max) : value
  else if (kind === 'color' && /^#[\da-f]{6}$/i.test(value) && !choices.some(([choice]) => choice === value)) paint(fields.at(-1)!.parentElement!, value)
  else (fields.find(field => field.value === value) ?? fields.find(field => field.value === first) ?? fields[0])!.checked = true
}
/** Picks the free colour. */
function paint(free: HTMLElement, color: string) {
  const [radio, picker] = free.querySelectorAll('input')
  radio!.value = picker!.value = color
  radio!.checked = true
  free.querySelector<HTMLElement>('.swatch')!.style.background = color
}
const pick = (tag: string) => {
  const radio = tiles.querySelector<HTMLInputElement>(`[value="${tag}"]`)!
  radio.checked = true
  return radio
}
/** Opens an object here, the way it is somewhere else in the page. */
export function open(tag: string, values: Record<string, string>) {
  const entry = entryOf(tag), radio = pick(tag)
  for (const option of entry.options) if (option.name in values) fill(entry, option, values[option.name]!)
  show()
  reveal(tag)
  keep()
  find('#set').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' })
  radio.focus({ preventScroll: true })
}

// --- The address says what you made -----------------------------------------
let timer = 0
/** Writes the object in the address, with what is not as it started: #px-cat&coat=black. It waits a moment, because a colour changes many times while you look for it. */
function keep() {
  clearTimeout(timer)
  timer = window.setTimeout(() => {
    const entry = chosen(), changed = new URLSearchParams()
    for (const { name } of entry.options) {
      const value = read(`${entry.tag}.${name}`)
      if (value !== start(entry, name)) changed.set(name, value)
    }
    history.replaceState(history.state, '', `#${[entry.tag, changed.toString()].filter(Boolean).join('&')}`)
  }, 250)
}
/** Opens what the address says, if it is about an object. */
function follow() {
  const [tag, ...rest] = location.hash.slice(1).split('&'), entry = CATALOG.find(entry => entry.tag === tag)
  if (!entry) return false
  const values = new URLSearchParams(rest.join('&'))
  for (const option of entry.options) fill(entry, option, values.get(option.name) ?? option.value ?? '')
  pick(entry.tag)
  return true
}
const arrive = () => find('#set').scrollIntoView({ behavior: 'instant' })
window.addEventListener('hashchange', () => {
  if (!follow()) return
  show()
  arrive()
})

// --- What people do ----------------------------------------------------------
form.addEventListener('input', event => {
  const field = event.target as HTMLInputElement
  if (stage.contains(field)) return
  if (field.type === 'search') return search(field)
  const free = field.closest<HTMLElement>('.free')
  if (free && field.type === 'color') paint(free, field.value)
  show()
  if (field.name === 'object' || field.name?.startsWith('px-')) keep()
})
form.addEventListener('submit', event => event.preventDefault())
const any = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]!
find('#surprise').addEventListener('click', () => {
  const entry = chosen()
  for (const option of entry.options) {
    if (option.choices) fill(entry, option, any(option.choices)[0])
    else if (option.kind === 'range') fill(entry, option, String(option.step! * Math.ceil(Math.random() * option.max! / option.step!)))
  }
  unfold(entry)
  show()
  keep()
})
find('#again').addEventListener('click', () => {
  const entry = chosen()
  for (const option of entry.options) fill(entry, option, option.value ?? '')
  unfold(entry)
  show(true)
  keep()
})
find('#mix').addEventListener('click', () => {
  form.querySelector<HTMLInputElement>('[name=palette][value=own]')!.checked = true
  for (const [id, color] of Object.entries(mix())) form.querySelector<HTMLInputElement>(`[name=own-${id}]`)!.value = color
  form.dispatchEvent(new Event('input'))
})
// Someone touched the object itself: the options follow.
for (const event of ['input', 'change']) stage.addEventListener(event, () => {
  const entry = chosen(), object = spot.firstElementChild!
  for (const option of entry.options) {
    if (option.inside) continue
    const value = object.getAttribute(option.name)
    if (option.kind === 'check') fill(entry, option, value === null ? '' : '1')
    // Empty is a number that someone is still typing.
    else if (value) fill(entry, option, value)
  }
  write()
  keep()
})
// It was closed, or it flew away: here it comes back. This event does not go up, so it is caught on its way down.
stage.addEventListener('close', () => {
  const entry = shown
  setTimeout(() => { if (shown === entry) show(true) }, 900)
}, true)
new ResizeObserver(() => { if (shown && spot.firstElementChild) place(spot.firstElementChild as HTMLElement, shown, true) }).observe(stage)

// --- One drawing out of many -------------------------------------------------
/** Leaves only the drawings with these words in their name. */
function search(field: HTMLInputElement) {
  const set = field.closest('fieldset')!, words = field.value.trim().toLowerCase(), chips = [...set.querySelectorAll<HTMLElement>('.chip')]
  for (const chip of chips) chip.hidden = !chip.title.toLowerCase().includes(words)
  const found = chips.filter(chip => !chip.hidden).length
  set.querySelector('.found')!.textContent = !words ? '' : found ? `${found} found` : 'Nothing with this name'
}
/** Shows all the drawings again, from the one that is picked. */
function unfold(entry: Entry) {
  for (const field of optionsOf(entry).querySelectorAll<HTMLInputElement>('[type=search]')) {
    field.value = ''
    search(field)
    const many = field.closest('fieldset')!.querySelector<HTMLElement>('.many')!, picked = many.querySelector('input:checked')!.parentElement!
    many.scrollTop = picked.offsetTop - many.clientHeight / 2
  }
}
find('.options').addEventListener('keydown', event => {
  const { key, target, shiftKey } = event as KeyboardEvent, field = target as HTMLInputElement
  if (field.type !== 'search' || shiftKey || !['Enter', 'ArrowDown', 'Tab'].includes(key)) return
  // From the field to the first one found. The browser would skip them all when the picked one is not there.
  const set = field.closest('fieldset')!, one = set.querySelector<HTMLInputElement>('.chip:not([hidden]) input')
  if (!one || (key === 'Tab' && set.querySelector('.chip:not([hidden]) input:checked'))) return
  event.preventDefault()
  if (key === 'Enter') one.click()
  else one.focus()
})

// --- A picture to keep -------------------------------------------------------
/** A copy of the object, or nothing when it is made of real words and buttons. */
function copied(object: HTMLElement) {
  try { return stamp(object) } catch { return null }
}
save.addEventListener('click', () => {
  const small = copied(spot.firstElementChild as HTMLElement)
  if (!small) return
  // Every pixel becomes a square of the same size, up to about a thousand across.
  const times = Math.max(1, Math.floor(1024 / Math.max(small.width, small.height)))
  const picture = document.createElement('canvas'), ctx = picture.getContext('2d')!
  picture.width = small.width * times
  picture.height = small.height * times
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(small, 0, 0, picture.width, picture.height)
  picture.toBlob(blob => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob!)
    link.download = `${chosen().tag}.png`
    link.click()
    notify('Here is your picture.')
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  })
})

const asked = follow()
show()
if (asked) arrive()
