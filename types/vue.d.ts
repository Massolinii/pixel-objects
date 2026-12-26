/** The same package, plus the types that let editors and vue-tsc read the px- tags in templates. */
import type { DefineComponent } from 'vue'
import type { BIRDS, BOOKS, CHESTS, CLOCKS, CLOTHES, COUNTERS, DISKS, FENCES, FRAMES, HAIR, HEARTS, HELD, IconName, LAMPS, LETTERS, MOODS, OUTDOORS, PLACES, PLANTS, POSES, POSTCARDS, PersonName, RADIOS, RIDES, SEALS, SKYLINES, SLIDERS, SWITCHES, WEAR, WEATHER, WINDOWS } from '../lib/types/lib'
export * from '../lib/types/lib'

type Tag<Attributes = {}> = DefineComponent<Attributes & { onChange?: (event: Event) => void; onInput?: (event: Event) => void; onClose?: (event: Event) => void }>
/** What every object of a form takes. */
type Control = { name?: string; required?: boolean; disabled?: boolean; label?: string }

declare module 'vue' {
  interface GlobalComponents {
    'px-window': Tag<{ model?: keyof typeof WINDOWS; heading?: string; color?: string; fixed?: boolean; closable?: boolean; moveLabel?: string; closeLabel?: string }>
    'px-disks': Tag<Control & { model?: keyof typeof DISKS; value?: string }>
    'px-disk': Tag<{ value: string; color?: string; icon?: string; panel?: string }>
    'px-switch': Tag<Control & { model?: keyof typeof SWITCHES; checked?: boolean; color?: string; value?: string }>
    'px-lamp': Tag<{ model?: keyof typeof LAMPS; color?: string; beam?: number | string; off?: boolean; auto?: boolean; remember?: boolean; label?: string }>
    'px-cat': Tag<{ coat?: 'black' | 'cream' | 'grey' | 'tuxedo' | 'siamese'; color?: string; wear?: keyof typeof CLOTHES; awake?: boolean; wakeLabel?: string; sleepLabel?: string }>
    'px-postcard': Tag<{ model?: keyof typeof POSTCARDS; heading?: string; stamp?: IconName; turned?: boolean; turnLabel?: string; backLabel?: string }>
    'px-radio': Tag<{ model?: keyof typeof RADIOS; color?: string; volume?: number | string; label?: string; playLabel?: string; pauseLabel?: string; nextLabel?: string; seekLabel?: string; errorLabel?: string }>
    'px-track': Tag<{ src: string }>
    'px-clock': Tag<{ model?: keyof typeof CLOCKS; color?: string; zone?: string; until?: string; timer?: number | string; paused?: boolean; label?: string }>
    'px-plant': Tag<{ model?: keyof typeof PLANTS; pot?: string; value?: number | string; max?: number | string; label?: string }>
    'px-person': Tag<{ look?: PersonName; seed?: string; portrait?: boolean; color?: string; hair?: keyof typeof HAIR; hairColor?: string; skin?: string; shirt?: string; wear?: keyof typeof WEAR | (string & {}); mood?: keyof typeof MOODS; pose?: keyof typeof POSES; hold?: keyof typeof HELD; bag?: string | boolean; walking?: boolean; label?: string }>
    'px-ride': Tag<{ model?: keyof typeof RIDES; color?: string; value?: number | string; max?: number | string; stopped?: boolean; label?: string; stoppedLabel?: string }>
    'px-seal': Tag<{ letter?: `${keyof typeof LETTERS}`; icon?: IconName; model?: keyof typeof SEALS; color?: string; empty?: boolean; label?: string }>
    'px-place': Tag<{ model?: keyof typeof PLACES; color?: string; label?: string }>
    'px-outdoor': Tag<{ model?: keyof typeof OUTDOORS; color?: string; label?: string }>
    'px-weather': Tag<{ model?: keyof typeof WEATHER; color?: string; label?: string }>
    'px-slider': Tag<Control & { model?: keyof typeof SLIDERS; value?: number | string; min?: number | string; max?: number | string; step?: number | string; show?: boolean; unit?: string; color?: string }>
    'px-counter': Tag<Control & { model?: keyof typeof COUNTERS; value?: number | string; min?: number | string; max?: number | string; step?: number | string; digits?: number | string; readonly?: boolean; color?: string; lessLabel?: string; moreLabel?: string }>
    'px-hearts': Tag<Control & { model?: keyof typeof HEARTS; value?: number | string; max?: number | string; readonly?: boolean; color?: string }>
    'px-chest': Tag<{ model?: keyof typeof CHESTS; heading?: string; level?: number | string; open?: boolean; name?: string; color?: string }>
    'px-book': Tag<{ model?: keyof typeof BOOKS; page?: number | string; loop?: boolean; color?: string; label?: string; backLabel?: string; nextLabel?: string }>
    'px-frame': Tag<{ model?: keyof typeof FRAMES; caption?: string; pixels?: number | string | boolean; colors?: number | string; color?: string }>
    'px-bird': Tag<{ model?: keyof typeof BIRDS; closable?: boolean; seconds?: number | string; urgent?: boolean; color?: string; closeLabel?: string }>
    'px-skyline': Tag<{ model?: keyof typeof SKYLINES; max?: number | string; unit?: string; height?: number | string; color?: string; label?: string }>
    'px-tower': Tag<{ value: number | string; color?: string }>
    'px-fence': Tag<{ model?: keyof typeof FENCES; color?: string }>
    'px-icon': Tag<{ name: IconName; color?: string; move?: 'float' | 'shake' | 'blink'; label?: string }>
  }
}
