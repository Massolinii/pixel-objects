import '@fontsource/atkinson-hyperlegible/latin-400.css'
import '@fontsource/pixelify-sans/latin-500.css'
import '../objects'
import '../objects/objects.css'
import '../objects/palettes.css'
import { copyButton } from './copy'
import { boat, lighthouse } from './harbour'
import './page.css'
import './room.css'
import './home'
import './dock'

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!

find('.sea').innerHTML = boat + lighthouse

// --- How to put it on a page ------------------------------------------------
document.querySelectorAll('.steps pre').forEach(pre => copyButton(pre.nextElementSibling as HTMLButtonElement, pre.firstElementChild!))
find('.kits').addEventListener('change', event => {
  const { value } = event.target as HTMLInputElement
  document.querySelectorAll<HTMLElement>('.steps').forEach(steps => { steps.hidden = steps.dataset.kit !== value })
})

// Count only visits to the standalone portfolio page.
if (location.origin === 'https://massolinii.it' && window.self === window.top) {
  const analytics = document.createElement('script')
  analytics.src = '/_vercel/insights/script.js'
  document.head.appendChild(analytics)
}
