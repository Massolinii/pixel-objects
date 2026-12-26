/** The palette comes along while you scroll: a tab on the edge of the window opens it from anywhere. Its fields belong to the form of the set. */
import type { PxLamp } from '../objects'
import { PALETTES } from './palettes'
import { words } from './tip'
import { form } from './workbench'

const tab = document.querySelector<HTMLElement>('.dock')!
const field = (name: string, value: string) => form.querySelector<HTMLInputElement>(`[name=${name}][value=${value}]`)!

const tell = () => {
  const id = new FormData(form).get('palette')
  const name = PALETTES.find(palette => palette.id === id)?.name ?? 'Yours'
  tab.querySelector('.tip')!.innerHTML = words('Palette', 'Colours', name)
}
form.addEventListener('input', tell)
tell()

// --- Day and night are the lamps of the page -------------------------------
const night = form.querySelector<HTMLInputElement>('#night')!
/** The light is asked in two places, here and over the object of the set. */
const lit = (on: boolean) => {
  field('light', on ? 'on' : 'off').checked = true
  night.checked = !on
}
form.addEventListener('input', event => {
  const { name, value } = event.target as HTMLInputElement
  if (name !== 'light' && event.target !== night) return
  const lamps = document.querySelectorAll<PxLamp>('px-lamp'), on = name === 'light' ? value === 'on' : !night.checked
  lamps.forEach(lamp => { lamp.on = on })
  lamps[0]!.dispatchEvent(new Event('change', { bubbles: true }))
})
document.addEventListener('change', event => {
  const lamp = event.target as PxLamp
  if (lamp.localName === 'px-lamp') lit(lamp.on)
})
lit(document.documentElement.dataset.light !== 'off')
