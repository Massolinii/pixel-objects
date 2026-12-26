# Pixel Objects

A lamp that switches your site to dark mode. A plant that grows as you make progress. A row of hearts you can submit with a form.

Pixel Objects is a collection of pixel art web components with no runtime dependencies. Use them in plain HTML, React or Vue, or draw them on a canvas.

**[Try the workbench and copy the code](https://massolinii.it/projects/pixel-objects/)**

[![A pixel art desk with a lamp, radio, plant, clock and cat](public/preview.png)](https://massolinii.it/projects/pixel-objects/)

## Quick start

[Download pixel-objects.js](https://massolinii.it/projects/pixel-objects/pixel-objects.js) and put it next to your HTML file.

```html
<script src="pixel-objects.js" defer></script>

<px-window heading="Reading room">
  <px-lamp auto remember label="Reading light"></px-lamp>
  <p>Click the lamp to change the theme.</p>
</px-window>
```

### Install with npm

```sh
npm install pixel-objects
```

Import the library once in your application. All three entry points load the same JavaScript. The React and Vue entry points also provide types for JSX and Vue templates.

| Environment | Import |
|---|---|
| Plain JavaScript | `import 'pixel-objects'` |
| React 19 or later | `import 'pixel-objects/react'` |
| Vue 3 | `import 'pixel-objects/vue'` |

In Next.js, import the library from a client component. For Vue with Vite, configure the Vue plugin to recognise `px-` tags as custom elements.

```js
import vue from '@vitejs/plugin-vue'

export default {
  plugins: [
    vue({
      template: {
        compilerOptions: { isCustomElement: tag => tag.startsWith('px-') }
      }
    })
  ]
}
```

## Examples

### Submit a form

```html
<form action="/orders" method="post">
  <px-counter name="loaves" min="0" max="9" value="1">Loaves</px-counter>
  <px-switch name="sliced">Slice the bread</px-switch>
  <button class="px-button">Order</button>
  <button type="reset">Reset</button>
</form>
```

The switch wraps a native checkbox to handle keyboard input and focus. The host uses `ElementInternals` to participate in validation and form submission. An unchecked switch is omitted from the submitted data.

Disks, switches, sliders, counters and hearts support `name`, `required`, `disabled` and form reset. A disabled `<fieldset>` also disables its controls. Use `label` to provide an accessible name when there is no visible label.

### Switch between panels

```html
<px-disks label="Pages" value="a">
  <px-disk value="a" panel="links">Links</px-disk>
  <px-disk value="b" panel="about">About</px-disk>
</px-disks>
<div id="links">My favourite sites</div>
<div id="about" hidden>About this page</div>
```

Each `panel` points to an element ID. For a custom disk icon, use a grid up to 8 × 7 pixels. A `#` fills a pixel, a dot leaves it blank and `/` starts a new row.

### Open a dialog

```html
<button id="open-dialog">Leave</button>
<dialog class="px-dialog" id="leave">
  <px-window heading="Leave this page?" closable>
    You have unsaved changes.
  </px-window>
</dialog>
<script>
  document.getElementById('open-dialog').addEventListener('click', () => {
    document.getElementById('leave').showModal()
  })
</script>
```

For a non-modal popover, add `popover` and an `id` to `<px-window>` and use that ID as the button's `popovertarget`.

### Send a notification

```js
import { notify } from 'pixel-objects'

notify('Saved!')
notify('The oven is still on.', { model: 'owl', urgent: true, seconds: 0 })
```

The default timeout is five seconds. Set `seconds` to zero to keep the bird on screen until dismissed. With the standalone script, use `PixelObjects.notify`.

### Draw a character on a canvas

```js
import { stamp } from 'pixel-objects'

const canvas = document.createElement('canvas')
document.body.append(canvas)
const ctx = canvas.getContext('2d')
const frames = [0, 1, 2].map(frame =>
  stamp('<px-person look="elena"></px-person>', frame)
)
ctx.imageSmoothingEnabled = false
ctx.drawImage(frames[1], 0, 0)
```

Frame 0 is the standing pose. Frames 1 and 2 are the walking cycle. [Panic Passport](https://massolinii.it/projects/tripsafety/) reuses these drawings across animation frames. Rebuild the cached images when the palette changes.

`stamp` accepts a component instance or a trusted HTML string. With the standalone script, use `PixelObjects.stamp`. Windows, books, frames, disks, sliders, counters, radios and skylines cannot be stamped.

## Component reference

Use `model` to choose a variant unless the table specifies a different attribute. The first model is the default. Colour attributes accept CSS colours and palette variables such as `var(--px-leaf)`.

| Component | Models or variants | Attributes and content | Events |
|---|---|---|---|
| `<px-window>` | window, note, screen, speech | `heading`, `color`, `fixed`, `closable`, `move-label`, `close-label` | `close` (cancelable) |
| `<px-chest>` | chest, parcel, letter | `heading`, `level` (heading level, default 3), `open`, `name` (only one chest per group can be open), `color` | `change` |
| `<px-book>` | book, notebook, tv | `page` (starts at 1), `loop`, `color`, `label`, `back-label`, `next-label`. Each child element is a page. | `change` |
| `<px-frame>` | wood, polaroid, poster | `caption`, `pixels` (width in pixels), `colors` (2 to 32), `color`. Add an `<img>` as a child. | |
| `<px-bird>` | pigeon, owl, parrot | `closable`, `seconds` (time before dismissal), `urgent`, `color`, `close-label` | `close` |
| `<px-fence>` | fence, hedge, waves, flags, lights | `color` | |
| `<px-disks>` with `<px-disk>` | disk, record, book | `value`, `label`. Each disk accepts `value`, `color`, `icon`, `panel` (target panel ID) | `change` |
| `<px-switch>` | slide, lever, box | `checked`, `value`, `color`. Child text supplies the label. | `change` |
| `<px-slider>` | fader, snail, dial | `value`, `min`, `max`, `step`, `show` (display the value), `unit`, `color`. Child text supplies the label. | `input`, `change` |
| `<px-counter>` | tally, flip, score | `value`, `min`, `max`, `step`, `digits`, `readonly`, `color`, `less-label`, `more-label`. Child text supplies the label. | `input`, `change` |
| `<px-hearts>` | heart, star, paw | `value`, `max`, `readonly`, `color`. Child text supplies the label. | `input`, `change` |
| `<px-lamp>` | dome, cone, lantern, bulb | `color`, `beam`, `off`, `auto` (follow the system theme), `remember` (save the preference), `label` | `change` |
| `<px-postcard>` | sunset, mountains, city | `heading`, `stamp` (the name of an icon), `turned`, `turn-label`, `back-label`. Use `<img slot="picture">` for the image. | `change` |
| `<px-radio>` with `<px-track>` | classic, retro, boombox | `color`, `volume` (0 to 1), `label`, `play-label`, `pause-label`, `next-label`, `seek-label`, `error-label`. Set `src` on each track. | `change` |
| `<px-clock>` | wall, cat, alarm | `color`, `zone` (such as `Asia/Tokyo`), `until` (target date), `timer` (duration in seconds), `paused`, `label` | `change` when the countdown ends |
| `<px-plant>` | flower, cactus, tree | `pot`, `value`, `max`, `label` | |
| `<px-ride>` | car, train, ship, plane | `color`, `value` (omit for continuous motion), `max`, `stopped`, `label`, `stopped-label` | |
| `<px-skyline>` with `<px-tower>` | city, coins, candles | `max`, `unit`, `height`, `color`, `label`. Each tower accepts `value`, `color` | |
| `<px-seal>` | wax, coin, star | `letter` (A to F, S, 1, 2, 3) or `icon`, `color`, `empty` (reserve space), `label` | |
| `<px-cat>` | `coat`: black, cream, grey, tuxedo, siamese | `color`, `wear` (bow, glasses, hat, crown), `awake`, `wake-label`, `sleep-label` | `change` |
| `<px-person>` | `look` or `seed` | See [Character options](#character-options) | |
| `<px-place>` | house, office, clock, market, hotel, lighthouse, volcano | `color` (the roof), `label` | |
| `<px-outdoor>` | tree, pine, palm, cactus, bush, rock, mountain, campfire, streetlamp | `color` (the leaves), `label` | |
| `<px-weather>` | sun, cloud, rain, storm, snow, moon | `color`, `label` | |
| `<px-icon>` | `name` from the [icon set](src/objects/icon.ts) | `color`, `move` (float, shake, blink), `label` | |

### Character options

```html
<px-person look="elena" pose="wave" hold="coffee" portrait></px-person>
```

| Attribute | Options |
|---|---|
| `look` | elena, lucas, hana, tom, omar, mira, boss, sofia |
| `seed` | Any string. The same seed produces the same face. |
| `portrait`, `color` | Enable portrait mode and set its background colour |
| `hair` | short, long, bun, curly, ponytail, mohawk, scarf, cap, bald, none |
| `hair-color`, `skin`, `shirt` | CSS colours |
| `wear` | Space-separated list of glasses, sunglasses, beard, moustache, headphones, tie, suit |
| `mood` | happy, worried, surprised, asleep |
| `pose`, `walking` | Choose wave or jump, or enable walking with `walking` |
| `hold`, `bag` | Hold coffee, flower, flag or gift. Add `bag` for a suitcase or specify its colour. |
| `label` | Accessible name |

## Styling

Set these attributes on `<html>`. The [stylesheet](src/objects/objects.css) lists the available colour variables.

- `data-palette` selects `harbour` (default), `orchard`, `grape`, `snow`, `desert` or `arcade`. Each has a night variant.
- `data-line="soft"` uses the wood colour for outlines.
- `style="--px: 5px"` changes the size of one pixel. Use a whole number of CSS pixels.

For a custom palette, set `data-palette="own"` and supply six colours. The library derives the night variant.

```css
html[data-palette="own"] {
  --own-wall: #cfdcf2;
  --own-wood: #c98f6b;
  --own-accent: #7a4fb5;
  --own-button: #ffd166;
  --own-second: #3f9c8f;
  --own-cat: #e8a05c;
}
```

### CSS classes for standard HTML elements

| Class | Element | Options |
|---|---|---|
| `px-button` | Button or link | `data-tone` (accent, second, leaf, paper), `data-size="small"`, `disabled`, `aria-pressed`, `aria-busy` |
| `px-field` | Input, textarea or select | `aria-invalid` and native validation attributes |
| `px-label` | Label around a field | |
| `px-tag` | Short text label | Same tones as `px-button` |
| `px-dialog` | Dialog containing a `<px-window>` | |

## Local development

Use Node.js 24 and npm. React and Vue are development dependencies for integration tests.

```sh
npm ci
npx playwright install chromium
npm test
npm run build
```

Run `npm run dev` and open the workbench at [localhost:5176](http://localhost:5176). The [browser tests](tests/forms.spec.ts) cover switch behaviour in HTML, React and Vue. A mock audio player tests which radio owns the browser's media controls.

`npm run build:lib` builds the library alone. `npm pack --dry-run` lists the package contents, including type declarations. Run `npm pack` to create the archive.

### Add a component

1. Implement the component in [src/objects](src/objects) and export it from [index.ts](src/objects/index.ts). Use [control.ts](src/objects/control.ts) for form controls and [drawing.ts](src/objects/drawing.ts) for static drawings.
2. Register its options in [catalog.ts](src/page/catalog.ts). The workbench uses those options for the preview and code sample.
3. To include it in the room, add it to `PLACES` in [home.ts](src/page/home.ts) and position it in [room.css](src/page/room.css).
4. Update the [React types](types/react.d.ts), [Vue types](types/vue.d.ts) and component reference.

For new artwork, use dark outlines from the palette, light from the top left and hard shadows. Keep animations short and stepped. Reserve the pixel font for titles.

The [timer](public/focus.html), [invitation](public/party.html) and [CV](public/me.html) show how to use the standalone script. The [harbour illustration](public/harbour.webp) and the two original tunes generated by [tunes.mjs](scripts/tunes.mjs) are included under the project licence.

## AI disclosure

I used AI tools during development to help with code, tests and documentation.

## Licence

[MIT](LICENSE). The bundled Pixelify Sans font is distributed under the [SIL Open Font Licence 1.1](public/font-licences.txt).
