import type { PxBird } from './bird'
import type { PxBook } from './book'
import type { PxCat } from './cat'
import type { PxChest } from './chest'
import type { PxClock } from './clock'
import type { PxCounter } from './counter'
import type { PxDisks } from './disks'
import type { PxFence } from './fence'
import type { PxFrame } from './frame'
import type { PxHearts } from './hearts'
import type { PxIcon } from './icon'
import type { PxLamp } from './lamp'
import type { PxOutdoor } from './outdoor'
import type { PxPerson } from './person'
import type { PxPlace } from './place'
import type { PxPlant } from './plant'
import type { PxPostcard } from './postcard'
import type { PxRadio } from './radio'
import type { PxRide } from './ride'
import type { PxSeal } from './seal'
import type { PxSkyline } from './skyline'
import type { PxSlider } from './slider'
import type { PxSwitch } from './switch'
import type { PxWeather } from './weather'
import type { PxWindow } from './window'
export * from './window'
export * from './disks'
export * from './lamp'
export * from './cat'
export * from './postcard'
export * from './radio'
export * from './plant'
export * from './person'
export * from './icon'
export * from './switch'
export * from './clock'
export * from './outdoor'
export * from './place'
export * from './ride'
export * from './seal'
export * from './weather'
export * from './bird'
export * from './book'
export * from './chest'
export * from './counter'
export * from './fence'
export * from './frame'
export * from './hearts'
export * from './skyline'
export * from './slider'
export * from './stamp'

declare global {
  interface HTMLElementTagNameMap {
    'px-window': PxWindow
    'px-disks': PxDisks
    'px-lamp': PxLamp
    'px-cat': PxCat
    'px-postcard': PxPostcard
    'px-radio': PxRadio
    'px-plant': PxPlant
    'px-person': PxPerson
    'px-icon': PxIcon
    'px-switch': PxSwitch
    'px-clock': PxClock
    'px-outdoor': PxOutdoor
    'px-place': PxPlace
    'px-ride': PxRide
    'px-seal': PxSeal
    'px-weather': PxWeather
    'px-bird': PxBird
    'px-book': PxBook
    'px-chest': PxChest
    'px-counter': PxCounter
    'px-fence': PxFence
    'px-frame': PxFrame
    'px-hearts': PxHearts
    'px-skyline': PxSkyline
    'px-slider': PxSlider
  }
}
