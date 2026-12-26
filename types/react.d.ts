/** The same package, plus the types that let TypeScript read the px- tags in JSX. For React 19 or later. */
import type { DetailedHTMLProps, HTMLAttributes } from 'react'
import type { BIRDS, BOOKS, CHESTS, CLOCKS, CLOTHES, COUNTERS, DISKS, FENCES, FRAMES, HAIR, HEARTS, HELD, IconName, LAMPS, LETTERS, MOODS, OUTDOORS, PLACES, PLANTS, POSES, POSTCARDS, PersonName, RADIOS, RIDES, SEALS, SKYLINES, SLIDERS, SWITCHES, WEAR, WEATHER, WINDOWS } from '../lib/types/lib'
import type { PxBird, PxBook, PxCat, PxChest, PxClock, PxCounter, PxDisks, PxFence, PxFrame, PxHearts, PxIcon, PxLamp, PxOutdoor, PxPerson, PxPlace, PxPlant, PxPostcard, PxRadio, PxRide, PxSeal, PxSkyline, PxSlider, PxSwitch, PxWeather, PxWindow } from '../lib/types/lib'
export * from '../lib/types/lib'

type Tag<Element, Attributes = {}> = DetailedHTMLProps<HTMLAttributes<Element>, Element> & Attributes

/** What every object of a form takes. */
type Control = { name?: string; required?: boolean; disabled?: boolean; label?: string }

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'px-window': Tag<PxWindow, { model?: keyof typeof WINDOWS; heading?: string; color?: string; fixed?: boolean; closable?: boolean; 'move-label'?: string; 'close-label'?: string }>
      'px-disks': Tag<PxDisks, Control & { model?: keyof typeof DISKS; value?: string }>
      'px-disk': Tag<HTMLElement, { value: string; color?: string; icon?: string; panel?: string }>
      'px-switch': Tag<PxSwitch, Control & { model?: keyof typeof SWITCHES; checked?: boolean; color?: string; value?: string }>
      'px-lamp': Tag<PxLamp, { model?: keyof typeof LAMPS; color?: string; beam?: number | string; off?: boolean; auto?: boolean; remember?: boolean; label?: string }>
      'px-cat': Tag<PxCat, { coat?: 'black' | 'cream' | 'grey' | 'tuxedo' | 'siamese'; color?: string; wear?: keyof typeof CLOTHES; awake?: boolean; 'wake-label'?: string; 'sleep-label'?: string }>
      'px-postcard': Tag<PxPostcard, { model?: keyof typeof POSTCARDS; heading?: string; stamp?: IconName; turned?: boolean; 'turn-label'?: string; 'back-label'?: string }>
      'px-radio': Tag<PxRadio, { model?: keyof typeof RADIOS; color?: string; volume?: number | string; label?: string; 'play-label'?: string; 'pause-label'?: string; 'next-label'?: string; 'seek-label'?: string; 'error-label'?: string }>
      'px-track': Tag<HTMLElement, { src: string }>
      'px-clock': Tag<PxClock, { model?: keyof typeof CLOCKS; color?: string; zone?: string; until?: string; timer?: number | string; paused?: boolean; label?: string }>
      'px-plant': Tag<PxPlant, { model?: keyof typeof PLANTS; pot?: string; value?: number | string; max?: number | string; label?: string }>
      'px-person': Tag<PxPerson, { look?: PersonName; seed?: string; portrait?: boolean; color?: string; hair?: keyof typeof HAIR; 'hair-color'?: string; skin?: string; shirt?: string; wear?: keyof typeof WEAR | (string & {}); mood?: keyof typeof MOODS; pose?: keyof typeof POSES; hold?: keyof typeof HELD; bag?: string | boolean; walking?: boolean; label?: string }>
      'px-ride': Tag<PxRide, { model?: keyof typeof RIDES; color?: string; value?: number | string; max?: number | string; stopped?: boolean; label?: string; 'stopped-label'?: string }>
      'px-seal': Tag<PxSeal, { letter?: `${keyof typeof LETTERS}`; icon?: IconName; model?: keyof typeof SEALS; color?: string; empty?: boolean; label?: string }>
      'px-place': Tag<PxPlace, { model?: keyof typeof PLACES; color?: string; label?: string }>
      'px-outdoor': Tag<PxOutdoor, { model?: keyof typeof OUTDOORS; color?: string; label?: string }>
      'px-weather': Tag<PxWeather, { model?: keyof typeof WEATHER; color?: string; label?: string }>
      'px-slider': Tag<PxSlider, Control & { model?: keyof typeof SLIDERS; value?: number | string; min?: number | string; max?: number | string; step?: number | string; show?: boolean; unit?: string; color?: string }>
      'px-counter': Tag<PxCounter, Control & { model?: keyof typeof COUNTERS; value?: number | string; min?: number | string; max?: number | string; step?: number | string; digits?: number | string; readonly?: boolean; color?: string; 'less-label'?: string; 'more-label'?: string }>
      'px-hearts': Tag<PxHearts, Control & { model?: keyof typeof HEARTS; value?: number | string; max?: number | string; readonly?: boolean; color?: string }>
      'px-chest': Tag<PxChest, { model?: keyof typeof CHESTS; heading?: string; level?: number | string; open?: boolean; name?: string; color?: string }>
      'px-book': Tag<PxBook, { model?: keyof typeof BOOKS; page?: number | string; loop?: boolean; color?: string; label?: string; 'back-label'?: string; 'next-label'?: string }>
      'px-frame': Tag<PxFrame, { model?: keyof typeof FRAMES; caption?: string; pixels?: number | string | boolean; colors?: number | string; color?: string }>
      'px-bird': Tag<PxBird, { model?: keyof typeof BIRDS; closable?: boolean; seconds?: number | string; urgent?: boolean; color?: string; 'close-label'?: string }>
      'px-skyline': Tag<PxSkyline, { model?: keyof typeof SKYLINES; max?: number | string; unit?: string; height?: number | string; color?: string; label?: string }>
      'px-tower': Tag<HTMLElement, { value: number | string; color?: string }>
      'px-fence': Tag<PxFence, { model?: keyof typeof FENCES; color?: string }>
      'px-icon': Tag<PxIcon, { name: IconName; color?: string; move?: 'float' | 'shake' | 'blink'; label?: string }>
    }
  }
}
