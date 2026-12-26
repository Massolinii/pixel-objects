import { drawing, steps, type Art } from './drawing'
import { define, draw, outline, sheet } from './pixels'

const COLORS = {
  K: 'var(--px-line)', G: 'var(--leaf, var(--px-leaf))', S: 'color-mix(in oklab, var(--leaf, var(--px-leaf)) 68%, var(--px-ink))', L: 'color-mix(in oklab, var(--leaf, var(--px-leaf)) 68%, var(--px-paper))',
  P: 'var(--px-accent-light)', T: 'var(--px-wood-shade)', U: 'var(--px-wood)', V: 'var(--px-glass)', D: 'var(--px-line)', W: 'var(--px-paper)', I: 'var(--px-paper-shade)',
  M: 'color-mix(in oklab, var(--px-paper-shade) 62%, var(--px-ink))', E: 'color-mix(in oklab, var(--px-paper-shade) 42%, var(--px-ink))',
  C: 'color-mix(in oklab, #d23c2e 85%, var(--px-yellow))', O: 'var(--px-fire)', Y: 'var(--px-yellow)',
}
const drawn = (rows: string[]) => {
  const all = outline(rows)
  return { width: all[0]!.length, height: all.length, art: draw(all, COLORS) }
}

const LOGS = ['.TUUUUUUT..', 'TUU.TTT.UUT']
const FLAMES = [
  ['.....C.....', '....CC.....', '....CCC..C.', '..C.COCCCC.', '..CCOOOCC..', '..COOYOOC..', '..COYYYOC..', '...OYWYO...'],
  ['....C......', '....CC..C..', '.C.CCC.CC..', '.CCCOCCCC..', '..CCOOOCC..', '..COOYYOC..', '..COYYYOC..', '...OYWYO...'],
]

/** Two peaks, the lower one behind, with snow at the top and a ragged edge between light and shade. */
function mountain(): Art {
  const { put, rows } = sheet(38, 20)
  for (const [middle, high, wide] of [[26, 13, .85], [14, 20, .72]] as const) for (let step = 0; step < high; step++) {
    const half = Math.max(1, Math.round((high - step) * wide + [0, 0, 1, 0, -1][step % 5]!)), y = 19 - step
    const edge = middle + [0, 1, 2, 1, 0, 2][step % 6]! + Math.floor((high - step) / 7)
    for (let x = middle - half; x < middle + half; x++) {
      const snow = step > high * .62 + [0, 2, -1, 1, 0, 2, -1][(x + 7) % 7]!, dark = x > edge
      put(snow ? dark ? 'I' : 'W' : dark ? 'E' : 'M', x, y)
    }
  }
  for (const [x, y, wide] of [[6, 17, 3], [9, 13, 2], [12, 16, 2]] as const) put('E', x, y, wide)
  for (const [x, y, wide] of [[19, 17, 3], [30, 18, 2]] as const) put('M', x, y, wide)
  return drawn(rows())
}

export const OUTDOORS = {
  tree: () => drawn(['...GGGGG...', '..GLGGGGG..', '.GLLGGGGGG.', '.GLGGGGPGS.', 'GGGGGGGGGSS', 'GGPGGGGGGSS', 'GGGGGGGPGSS', '.GGGPGGGSS.', '.SGGGGGSSS.', '..SSSSSSS..', '....UT.....', '....UTT....', '....UT.....', '...UUTT....']),
  pine: () => drawn(['.....G.....', '....GGS....', '....GGS....', '...GLGSS...', '..GGGGSSS..', '....GGS....', '...GLGSS...', '..GLGGSSS..', '.GGGGGSSSS.', '...GGGSS...', '..GLGGSSS..', '.GLGGGSSSS.', 'GGGGGGSSSSS', '.....T.....', '....UTT....']),
  palm: () => drawn(['....GGG.GGG....', '..GLLGGGGGLGG..', '.GGSSGGGGGSSGG.', 'GGS..GGSGG..SGG', 'GS..GGSTSGG..SG', 'G...GS.UT.SG..G', '....G..UT..G...', '.......UT......', '......UT.......', '......UT.......', '......UT.......', '.....UT........', '.....UT........', '.....UT........', '....UUTT.......']),
  cactus: () => drawn(['.....PP....', '....LGGS...', '....LGGS...', '.LG.LGGS...', '.LG.LGGS.LG', '.LG.LGGS.LG', '.LGGGGGS.LG', '..GGGGGSGGG', '....LGGSGG.', '....LGGS...', '....LGGS...', '....LGGS...', '....LGGS...']),
  bush: () => drawn(['..GGG....', '.GLGGGG..', 'GLGGGGGS.', 'GGGPGGGSS', 'GGGGGPGSS', '.SSSSSSS.']),
  rock: () => drawn(['...III....', '..IIIIM...', '.IIIIMMM..', 'IIIIIMMMM.', 'IIIMMMMMMM', 'EMMMMMMMME']),
  mountain,
  campfire: () => ({ ...drawn([...FLAMES[0]!, ...LOGS]), art: steps(...FLAMES.map(flame => drawn([...flame, ...LOGS]).art)) }),
  streetlamp: () => {
    const { width, height, art } = drawn(['..DDD..', '.DDDDD.', '.DVVVD.', '.DVWVD.', '.DVVVD.', '..DDD..', ...Array<string>(13).fill('...M...'), '..MMM..', '.DDDDD.'])
    return { width, height, art: `<path class="glow air" fill="var(--px-yellow)" d="M0 1h9v7h-9zM1 0h7v9h-7zM-2 3h13v3h-13zM3 -2h3v13h-3z"/>${art}` }
  },
}

/**
 * <px-outdoor model="pine"></px-outdoor>
 * What stands around a place: use a few of them to fill a corner, a footer or a map. The street lamp is lit at night.
 * `model` is tree, pine, palm, cactus, bush, rock, mountain, campfire or streetlamp. `color` is for the leaves.
 * `label` says what it is to screen readers.
 */
export class PxOutdoor extends drawing(OUTDOORS, '--leaf', `
  .steps2 > .step { animation-duration: .5s; }
  .steps2 > .step:last-child { animation-delay: -.25s; }
  .glow { opacity: calc(var(--px-night, 0)*.35); }
`) {}
define('px-outdoor', PxOutdoor)
