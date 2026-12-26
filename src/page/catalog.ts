/**
 * The set, one entry for each object, in the order of the page.
 * To add an object: write it in src/objects/, export it from index.ts, and describe it here. The page needs nothing else.
 */
import { BIRDS, BOOKS, CHESTS, CLOCKS, CLOTHES, COUNTERS, DISKS, FENCES, FRAMES, HAIR, HEARTS, HELD, ICONS, LAMPS, LETTERS, MOODS, OUTDOORS, PEOPLE, PLACES, PLANTS, POSES, POSTCARDS, RADIOS, RIDES, SEALS, SKYLINES, SLIDERS, SWITCHES, WEAR, WEATHER, WINDOWS } from '../objects'

type Choice = [value: string, words: string]
/** What a visitor can change. It becomes an attribute with the same name, unless it is about what goes `inside`. */
export interface Option {
  name: string
  label: string
  /** A color is a choice too: some come from the palette, one is free. */
  kind: 'text' | 'check' | 'range' | 'date' | 'choice' | 'color'
  value?: string
  inside?: true
  /** For text, how long; for a range, how far. */
  max?: number
  step?: number
  choices?: Choice[]
  /** Shows the choices as drawings; their words are left to screen readers. */
  picture?: (value: string) => string
}
/** The parts of the list, in order, and what they are for. */
export const GROUPS = { page: 'On the page', form: 'To use', sign: 'To tell', world: 'To meet' }
export interface Entry {
  tag: string
  group: keyof typeof GROUPS
  /** The tag in the code, when it is a plain one. It can depend on an option. */
  element?: string | ((read: (option: string) => string) => string)
  name: string
  /** The job it does, in a word or two. */
  job: string
  about: string
  options: Option[]
  /** Attributes that are always there. */
  always?: string | ((read: (option: string) => string) => string)
  inside?: (read: (option: string) => string) => string[]
  /** What the small picture in the list shows, and how many screen pixels it uses for one of its own. */
  thumb: { markup?: string; pixel: 1 | 2 | 3 }
}

// --- Shared by many ---------------------------------------------------------
const title = (word: string) => word[0]!.toUpperCase() + word.slice(1)
const named = (values: object, none?: string): Choice[] => [...(none === undefined ? [] : [['', none] as Choice]), ...Object.keys(values).map(value => [value, title(value)] as Choice)]
/** The first model is the one without an attribute. */
const model = (models: object): Option => ({ name: 'model', label: 'Model', kind: 'choice', value: '', choices: named(models).map(([value, words], index) => [index ? value : '', words]) })

const TONES: Choice[] = [['', 'Its own'], ['var(--px-accent)', 'Main'], ['var(--px-blue)', 'Second'], ['var(--px-leaf)', 'Leaf'], ['var(--px-coat)', 'Coat'], ['var(--px-yellow)', 'Button'], ['var(--px-wood)', 'Wood']]
const SKINS: Choice[] = [['', 'Their own'], ['#ffd9bd', 'Light'], ['#f0b98d', 'Peach'], ['#c98a5e', 'Tan'], ['#9a5f42', 'Brown'], ['#6b3f2c', 'Dark']]
const HAIRS: Choice[] = [['', 'Their own'], ['#23203f', 'Black'], ['#5a3a2e', 'Brown'], ['#c4543f', 'Red'], ['#f0c25c', 'Blond'], ['#9aa2cc', 'Grey'], ['#e06fae', 'Pink']]
const BAGS: Choice[] = [['', 'None'], ...TONES.slice(1)]
const color = (name = 'color', label = 'Colour', choices = TONES): Option => ({ name, label, kind: 'color', value: '', choices })

const RECORDS = [['a', 'Side A', 'accent'], ['b', 'Side B', 'blue'], ['c', 'Demos', 'yellow'], ['d', 'Live', 'coat']]
const TRACKS = [['night-ferry', 'Night ferry'], ['plum-run', 'Plum run']]
/** Some numbers to show, and a drawing that is on the page. */
const DAYS = [['Mon', 12], ['Tue', 20], ['Wed', 7], ['Thu', 16], ['Fri', 24], ['Sat', 31], ['Sun', 18]] as const
const PHOTO = 'harbour.webp', ALT = 'A small harbour at sunset'
const BIRD_NEWS = 'Your order is on its way.'
const icon = (name: string) => name && `<px-icon name="${name}"></px-icon>`

export const CATALOG: Entry[] = [
  {
    tag: 'px-window', group: 'page', name: 'Window', job: 'Panel',
    about: 'It holds your words and pictures. Drag it by the top, or move it with the arrow keys. Inside a <dialog> it is a dialog.',
    options: [model(WINDOWS), { name: 'heading', label: 'Title', kind: 'text', value: 'Hello', max: 20 }, color(), { name: 'closable', label: 'With a button to close it', kind: 'check' }, { name: 'fixed', label: 'Keep it still', kind: 'check' }],
    inside: () => ['<p>Your words go here.</p>'],
    thumb: { markup: '<px-window heading="" fixed style="width:256px"><div style="height:110px"></div></px-window>', pixel: 1 },
  },
  {
    tag: 'px-chest', group: 'page', name: 'Chest', job: 'Details',
    about: 'Something to open when it is needed: an answer, the small print, a surprise. With the same name, they open one at a time.',
    options: [model(CHESTS), { name: 'heading', label: 'Title', kind: 'text', value: 'What is inside?', max: 24 }, color(), { name: 'open', label: 'Already open', kind: 'check' }],
    inside: () => ['<p>Your words go here.</p>'],
    thumb: { markup: '<px-chest heading="" style="width:176px" inert></px-chest>', pixel: 2 },
  },
  {
    tag: 'px-book', group: 'page', name: 'Book', job: 'Slides',
    about: 'Everything you put in it is a page: pictures, words, whole pieces of a site. Turn them with the buttons or with a finger.',
    options: [
      model(BOOKS), { name: 'count', label: 'Pages', kind: 'choice', value: '3', inside: true, choices: [['2', '2'], ['3', '3']] }, color(),
      { name: 'loop', label: 'The first comes after the last', kind: 'check' },
    ],
    always: 'label="Photos"',
    inside: read => ['<p>The first page.</p>', `<img src="${PHOTO}" alt="${ALT}">`, '<p>The last page.</p>'].slice(0, Number(read('count'))),
    thumb: { markup: '<px-book model="notebook" style="width:210px"><div style="height:60px"></div></px-book>', pixel: 1 },
  },
  {
    tag: 'px-frame', group: 'page', name: 'Frame', job: 'Picture',
    about: 'A picture on the wall. Turn on the pixels and any photo becomes pixel art. In the code, put your own file in src.',
    options: [
      model(FRAMES), { name: 'caption', label: 'Caption', kind: 'text', value: 'The harbour', max: 20 }, color(),
      { name: 'pixels', label: 'Pixels across', kind: 'choice', value: '', choices: [['', 'As it is'], ['80', '80'], ['48', '48'], ['24', '24']] },
      { name: 'colors', label: 'How many colours', kind: 'choice', value: '', choices: [['', 'All'], ['16', '16'], ['8', '8'], ['4', '4']] },
    ],
    inside: () => [`<img src="${PHOTO}" alt="${ALT}">`],
    thumb: { markup: `<px-frame pixels="32"><img src="${PHOTO}" alt=""></px-frame>`, pixel: 1 },
  },
  {
    tag: 'px-bird', group: 'page', name: 'Bird', job: 'News',
    about: "It brings a message. From a script, notify('Saved!') makes one fly into the corner of the window.",
    options: [
      model(BIRDS), { name: 'words', label: 'Words', kind: 'text', value: BIRD_NEWS, max: 60, inside: true }, color(), { name: 'closable', label: 'With a button to close it', kind: 'check' },
    ],
    inside: read => [quoted(read('words'))],
    thumb: { markup: '<px-bird style="width:176px"></px-bird>', pixel: 2 },
  },
  {
    tag: 'px-button', group: 'form', element: 'button', name: 'Button', job: 'Action',
    about: 'A plain button with a class: it works with links too, and any icon fits inside.',
    options: [
      { name: 'text', label: 'Words', kind: 'text', value: 'Set sail', max: 20, inside: true },
      { name: 'data-tone', label: 'Colour', kind: 'choice', value: '', choices: [['', 'Button'], ['accent', 'Main'], ['second', 'Second'], ['leaf', 'Leaf'], ['paper', 'Paper']] },
      { name: 'data-size', label: 'Size', kind: 'choice', value: '', choices: [['', 'Normal'], ['small', 'Small']] },
      { name: 'icon', label: 'Icon', kind: 'choice', value: 'boat', inside: true, choices: ['', 'boat', 'heart', 'star', 'mail', 'check', 'right', 'download', 'cart', 'save', 'play', 'trash'].map(name => [name, name ? title(name) : 'None']), picture: name => icon(name) || '<i class="swatch none"></i>' },
      { name: 'state', label: 'State', kind: 'choice', value: '', inside: true, choices: [['', 'Ready'], ['aria-busy="true"', 'Busy'], ['aria-pressed="true"', 'Pressed'], ['disabled', 'Off']] },
    ],
    always: read => `type="button" class="px-button"${read('state') && ` ${read('state')}`}`,
    inside: read => [[icon(read('icon')), quoted(read('text'))].filter(Boolean).join(' ')],
    thumb: { markup: '<button type="button" class="px-button">Set sail</button>', pixel: 3 },
  },
  {
    tag: 'px-disks', group: 'form', name: 'Disks', job: 'Choice',
    about: 'For picking one thing out of a few. Give each disk the id of a panel and they are tabs. An icon is drawn with a # for every pixel.',
    options: [model(DISKS), { name: 'count', label: 'How many', kind: 'choice', value: '3', inside: true, choices: [['2', '2'], ['3', '3'], ['4', '4']] }],
    always: 'label="Records" value="a"',
    inside: read => RECORDS.slice(0, Number(read('count'))).map(([value, name, tone]) => `<px-disk value="${value}" color="var(--px-${tone})">${name}</px-disk>`),
    thumb: { pixel: 1 },
  },
  {
    tag: 'px-switch', group: 'form', name: 'Switch', job: 'On and off',
    about: 'It says yes or no. In a form it counts as a checkbox.',
    options: [model(SWITCHES), { name: 'words', label: 'Words', kind: 'text', value: 'Sound', max: 20, inside: true }, color(), { name: 'checked', label: 'Already on', kind: 'check' }, { name: 'disabled', label: 'Cannot be changed', kind: 'check' }],
    inside: read => [quoted(read('words'))],
    thumb: { markup: '<px-switch checked></px-switch>', pixel: 2 },
  },
  {
    tag: 'px-field', group: 'form', element: read => ({ select: 'select', textarea: 'textarea' })[read('kind')] ?? 'input', name: 'Field', job: 'Words',
    about: 'A plain field with a class: to write in, or to choose from a list. Everything the browser does with it still works.',
    options: [
      { name: 'kind', label: 'Kind', kind: 'choice', value: 'text', inside: true, choices: [['text', 'Words'], ['email', 'Mail'], ['number', 'Number'], ['date', 'Date'], ['textarea', 'Many words'], ['select', 'List'], ['file', 'File']] },
      { name: 'placeholder', label: 'Hint', kind: 'text', value: 'What is your name?', max: 24 },
      { name: 'state', label: 'State', kind: 'choice', value: '', inside: true, choices: [['', 'Ready'], ['aria-invalid="true"', 'Wrong'], ['disabled', 'Off']] },
      { name: 'required', label: 'It has to be there', kind: 'check' },
    ],
    always: read => `${['select', 'textarea'].includes(read('kind')) ? '' : `type="${read('kind')}" `}class="px-field" aria-label="Name"${read('state') && ` ${read('state')}`}`,
    inside: read => read('kind') === 'select' ? ['Rye', 'Corn', 'Seeds'].map(bread => `<option>${bread}</option>`) : [],
    thumb: { markup: '<input class="px-field" placeholder="Name" tabindex="-1" style="width:300px;font-size:40px;min-height:96px">', pixel: 1 },
  },
  {
    tag: 'px-slider', group: 'form', name: 'Slider', job: 'How much',
    about: 'A number between two ends: a volume, a price, a size. Drag it, or use the arrow keys.',
    options: [
      model(SLIDERS), { name: 'words', label: 'Words', kind: 'text', value: 'Volume', max: 20, inside: true }, { name: 'value', label: 'Value', kind: 'range', value: '40', max: 100, step: 5 }, color(),
      { name: 'show', label: 'Write the number', kind: 'check' }, { name: 'disabled', label: 'Cannot be changed', kind: 'check' },
    ],
    inside: read => [quoted(read('words'))],
    thumb: { markup: '<px-slider model="snail" value="55" style="width:248px" inert></px-slider>', pixel: 1 },
  },
  {
    tag: 'px-counter', group: 'form', name: 'Counter', job: 'How many',
    about: 'Tickets, guests, slices of cake. Hold a button to go faster, or type the number. It also shows a score.',
    options: [
      model(COUNTERS), { name: 'words', label: 'Words', kind: 'text', value: 'Tickets', max: 20, inside: true }, { name: 'value', label: 'Value', kind: 'range', value: '2', max: 20, step: 1 },
      { name: 'digits', label: 'Figures', kind: 'choice', value: '', choices: [['', 'As needed'], ['2', '2'], ['4', '4']] }, color(), { name: 'readonly', label: 'Only show it', kind: 'check' },
    ],
    always: 'min="0" max="20"',
    inside: read => [quoted(read('words'))],
    thumb: { markup: '<px-counter value="7" readonly></px-counter>', pixel: 2 },
  },
  {
    tag: 'px-hearts', group: 'form', name: 'Hearts', job: 'Rating',
    about: 'From one to five, how was it? They are also the stars of a review, or the lives of a game.',
    options: [
      model(HEARTS), { name: 'words', label: 'Words', kind: 'text', value: 'How was it?', max: 20, inside: true }, { name: 'value', label: 'Value', kind: 'range', value: '3', max: 5, step: .5 },
      { name: 'max', label: 'Out of', kind: 'choice', value: '', choices: [['3', '3'], ['', '5'], ['7', '7']] }, color(), { name: 'readonly', label: 'Only show it', kind: 'check' },
    ],
    inside: read => [quoted(read('words'))],
    thumb: { markup: '<px-hearts value="2" max="3" readonly></px-hearts>', pixel: 2 },
  },
  {
    tag: 'px-lamp', group: 'page', name: 'Lamp', job: 'Dark mode',
    about: 'Pull the cord and the whole page goes from day to night.',
    options: [model(LAMPS), { name: 'beam', label: 'Light', kind: 'range', value: '28', max: 49, step: 7 }, color(), { name: 'auto', label: 'Start like the device', kind: 'check' }, { name: 'remember', label: 'Remember the choice', kind: 'check' }],
    thumb: { markup: '<px-lamp beam="7"></px-lamp>', pixel: 1 },
  },
  {
    tag: 'px-postcard', group: 'page', name: 'Postcard', job: 'Card',
    about: 'A picture on one side, your words on the other. Any image can take the place of these.',
    options: [
      model(POSTCARDS), { name: 'heading', label: 'Greeting', kind: 'text', value: 'Hello!', max: 14 },
      { name: 'stamp', label: 'Stamp', kind: 'choice', value: '', choices: ['', 'heart', 'cactus', 'tree', 'candle', 'boat', 'star', 'ghost'].map(name => [name, name ? title(name) : 'Cat']) },
      { name: 'turned', label: 'Show the back first', kind: 'check' },
    ],
    inside: () => ['<p>Your words go here.</p>'],
    thumb: { markup: '<px-postcard></px-postcard>', pixel: 1 },
  },
  {
    tag: 'px-radio', group: 'page', name: 'Radio', job: 'Audio',
    about: 'It plays your songs, or a podcast. Nothing loads until someone presses play. In the code, put your own files in src.',
    options: [model(RADIOS), color('color', 'Colour', [TONES[0]!, ...TONES.slice(2), TONES[1]!]), { name: 'tracks', label: 'Tracks', kind: 'choice', value: '2', inside: true, choices: [['1', '1'], ['2', '2']] }],
    inside: read => TRACKS.slice(0, Number(read('tracks'))).map(([file, name]) => `<px-track src="${file}.wav">${name}</px-track>`),
    thumb: { pixel: 1 },
  },
  {
    tag: 'px-fence', group: 'page', name: 'Fence', job: 'Divider',
    about: 'Something between one part of the page and the next. It fills the width it has, without cutting a pixel.',
    options: [model(FENCES), color()],
    thumb: { markup: '<px-fence style="width:216px"></px-fence>', pixel: 1 },
  },
  {
    tag: 'px-clock', group: 'sign', name: 'Clock', job: 'Time',
    about: 'The time here, or on the other side of the world. Give it a day, or some seconds, and it counts down instead.',
    options: [
      model(CLOCKS), color(),
      { name: 'zone', label: 'Place', kind: 'choice', value: '', choices: [['', 'Here'], ['Europe/Rome', 'Rome'], ['America/New_York', 'New York'], ['Asia/Tokyo', 'Tokyo']] },
      { name: 'until', label: 'Count down to', kind: 'date' },
      { name: 'timer', label: 'Or for', kind: 'choice', value: '', choices: [['', 'No timer'], ['60', '1 minute'], ['300', '5 minutes'], ['1500', '25 minutes']] },
    ],
    thumb: { markup: '<px-clock model="alarm"></px-clock>', pixel: 2 },
  },
  {
    tag: 'px-plant', group: 'sign', name: 'Plant', job: 'Progress',
    about: 'A progress bar that grows, and blooms when the work is done.',
    options: [model(PLANTS), { name: 'value', label: 'Growth', kind: 'range', value: '60', max: 100, step: 5 }, color('pot', 'Pot')],
    always: 'label="Progress"',
    thumb: { markup: '<px-plant value="100"></px-plant>', pixel: 1 },
  },
  {
    tag: 'px-ride', group: 'sign', name: 'Ride', job: 'Loading',
    about: 'A progress bar that travels. If nobody knows how long it takes, it just keeps going.',
    options: [model(RIDES), { name: 'value', label: 'How far', kind: 'range', value: '40', max: 100, step: 5 }, { name: 'stopped', label: 'Something went wrong', kind: 'check' }, color()],
    always: 'label="Uploading"',
    thumb: { markup: '<px-ride value="30" style="width:248px" inert></px-ride>', pixel: 1 },
  },
  {
    tag: 'px-seal', group: 'sign', name: 'Seal', job: 'Result',
    about: 'A grade, a prize or a badge, pressed in wax. Keep its place empty until it is time.',
    options: [
      model(SEALS), { name: 'letter', label: 'Letter', kind: 'choice', value: 'A', choices: ['S', ...Object.keys(LETTERS).filter(letter => letter > '@' && letter !== 'S'), '1', '2', '3'].map(letter => [letter, letter] as Choice) },
      { name: 'icon', label: 'Or an icon', kind: 'choice', value: '', choices: ['', 'star', 'heart', 'check', 'crown', 'paw', 'trophy'].map(name => [name, name ? title(name) : 'None']), picture: name => icon(name) || '<i class="swatch none"></i>' },
      color(), { name: 'empty', label: 'Only its place', kind: 'check' },
    ],
    thumb: { markup: '<px-seal letter="A"></px-seal>', pixel: 1 },
  },
  {
    tag: 'px-tag', group: 'sign', element: 'span', name: 'Tag', job: 'Label',
    about: 'A few words that stand out next to something: new, sold out, a price. It is a class, for any element.',
    options: [
      { name: 'text', label: 'Words', kind: 'text', value: 'New', max: 20, inside: true },
      { name: 'data-tone', label: 'Colour', kind: 'choice', value: '', choices: [['', 'Button'], ['accent', 'Main'], ['second', 'Second'], ['leaf', 'Leaf'], ['paper', 'Paper']] },
      { name: 'icon', label: 'Icon', kind: 'choice', value: '', inside: true, choices: ['', 'star', 'heart', 'check', 'fire', 'gift', 'clock'].map(name => [name, name ? title(name) : 'None']), picture: name => icon(name) || '<i class="swatch none"></i>' },
    ],
    always: 'class="px-tag"',
    inside: read => [[icon(read('icon')), quoted(read('text'))].filter(Boolean).join(' ')],
    thumb: { markup: '<span class="px-tag" style="zoom:1.6">New</span>', pixel: 3 },
  },
  {
    tag: 'px-skyline', group: 'sign', name: 'Skyline', job: 'Chart',
    about: 'Numbers to compare: every tower is as tall as its value. Give a colour to one of them to point at it.',
    options: [
      model(SKYLINES), { name: 'count', label: 'How many', kind: 'choice', value: '5', inside: true, choices: [['3', '3'], ['5', '5'], ['7', '7']] },
      { name: 'height', label: 'Height', kind: 'range', value: '40', max: 60, step: 10 }, color(),
    ],
    always: 'label="Visitors"',
    inside: read => DAYS.slice(0, Number(read('count'))).map(([day, value]) => `<px-tower value="${value}">${day}</px-tower>`),
    thumb: { markup: '<px-skyline height="38" style="width:200px"><px-tower value="12"></px-tower><px-tower value="20"></px-tower><px-tower value="7"></px-tower></px-skyline>', pixel: 1 },
  },
  {
    tag: 'px-cat', group: 'world', name: 'Cat', job: 'Company',
    about: 'It sleeps until someone wakes it. Then it keeps an eye on the pointer.',
    options: [
      { name: 'coat', label: 'Coat', kind: 'choice', value: '', choices: [['', 'Palette'], ['black', 'Black'], ['cream', 'Cream'], ['grey', 'Grey'], ['tuxedo', 'Tuxedo'], ['siamese', 'Siamese']] },
      { name: 'wear', label: 'Wearing', kind: 'choice', value: '', choices: named(CLOTHES, 'Nothing') }, color('color', 'A coat of another colour'), { name: 'awake', label: 'Already awake', kind: 'check' },
    ],
    thumb: { pixel: 2 },
  },
  {
    tag: 'px-person', group: 'world', name: 'People', job: 'Avatar',
    about: 'Someone to tell your story: a guide, a guest, or you. Write the name of a user, and everybody gets their own face.',
    options: [
      { name: 'look', label: 'Who', kind: 'choice', value: 'hana', choices: named(PEOPLE), picture: look => `<px-person look="${look}"></px-person>` },
      { name: 'seed', label: 'Or a name', kind: 'text', value: '', max: 24 }, { name: 'portrait', label: 'Only a portrait', kind: 'check' },
      { name: 'hair', label: 'Hair', kind: 'choice', value: '', choices: named(HAIR, 'Their own') }, color('hair-color', 'Hair colour', HAIRS), color('skin', 'Skin', SKINS), color('shirt', 'Shirt'),
      { name: 'wear', label: 'Wearing', kind: 'choice', value: '', choices: named(WEAR, 'Nothing') },
      { name: 'mood', label: 'Mood', kind: 'choice', value: '', choices: named(MOODS, 'Calm') },
      { name: 'pose', label: 'Pose', kind: 'choice', value: '', choices: [['', 'Standing'], ...Object.entries(POSES)] },
      { name: 'hold', label: 'Holding', kind: 'choice', value: '', choices: named(HELD, 'Nothing') }, color('bag', 'Suitcase', BAGS),
      { name: 'walking', label: 'Walking', kind: 'check' },
    ],
    thumb: { markup: '<px-person look="hana"></px-person>', pixel: 3 },
  },
  {
    tag: 'px-place', group: 'world', name: 'Places', job: 'Menu or map',
    about: 'Somewhere to go. Put one inside a link, or many on a map. At night the lights are on.',
    options: [model(PLACES), color('color', 'Roof')],
    thumb: { markup: '<px-place></px-place>', pixel: 3 },
  },
  {
    tag: 'px-outdoor', group: 'world', name: 'Outdoors', job: 'Scenery',
    about: 'What stands around a place. A few of them fill a corner, a footer or a whole landscape.',
    options: [model(OUTDOORS), color('color', 'Leaves')],
    thumb: { markup: '<px-outdoor></px-outdoor>', pixel: 3 },
  },
  {
    tag: 'px-weather', group: 'sign', name: 'Weather', job: 'State',
    about: 'The forecast, or how things are going: all fine, not sure, in trouble.',
    options: [model(WEATHER), color()],
    thumb: { markup: '<px-weather></px-weather>', pixel: 1 },
  },
  {
    tag: 'px-icon', group: 'sign', name: 'Icons', job: 'Signs',
    about: 'Small drawings to put next to your words, in your buttons and in your lists.',
    options: [
      { name: 'name', label: 'Which', kind: 'choice', value: 'plane', choices: named(ICONS), picture: icon },
      { name: 'move', label: 'Moving', kind: 'choice', value: '', choices: [['', 'Still'], ['float', 'Float'], ['shake', 'Shake'], ['blink', 'Blink']] }, color(),
    ],
    thumb: { markup: '<px-icon name="heart"></px-icon>', pixel: 3 },
  },
]

export const quoted = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
export const entryOf = (tag: string) => CATALOG.find(entry => entry.tag === tag)!
export const swatch = (color: string) => `<i class="swatch${color ? '' : ' none'}" style="background:${color}"></i>`

/** The code of an object. The page shows it, copies it and runs it, always the same. */
export function markup({ tag, element = tag, options, always, inside }: Entry, read: (option: string) => string) {
  const name = typeof element === 'function' ? element(read) : element, first = typeof always === 'function' ? always(read) : always
  const attributes = options.filter(option => !option.inside && read(option.name))
    .map(({ name, kind }) => kind === 'check' ? ` ${name}` : ` ${name}="${quoted(read(name))}"`).join('')
  const lines = inside?.(read).map(line => `  ${line}\n`).join('')
  // Some plain tags have nothing inside, and no end.
  return `<${name}${first ? ` ${first}` : ''}${attributes}>${name === 'input' ? '' : `${lines ? `\n${lines}` : ''}</${name}>`}`
}
