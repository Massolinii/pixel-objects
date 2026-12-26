/** The palettes of the kit, as the page offers them. Their colours are in src/objects/palettes.css. */
export const PALETTES = [
  { id: 'harbour', name: 'Harbour', disk: '#4f8fc9', icon: '...#..../...##.../...###../...#..../########/.######.' },
  { id: 'orchard', name: 'Orchard', disk: '#7fa54d', icon: '..####../.######./########/.######./...##.../..####..' },
  { id: 'grape', name: 'Grape', disk: '#8e79b8', icon: '....#.../.##.##../##.##.##/.##.##../..###.../...#....' },
  { id: 'snow', name: 'Snow', disk: '#b4cde2', icon: '...##.../.#.##.#./..####../########/..####../.#.##.#./...##...' },
  { id: 'desert', name: 'Desert', disk: '#d07a59', icon: '...##.../.#.##.#./.#.##.#./.######./...##.../...##...' },
  { id: 'arcade', name: 'Arcade', disk: '#d11b7e', icon: '.#....#./..####../.##..##./########/#.####.#/#.#..#.#' },
]

/** The colours that make a palette of one's own: name, words, where it starts. */
export const SEEDS = [['wall', 'Wall', '#cfdcf2'], ['wood', 'Wood', '#c98f6b'], ['accent', 'Main', '#7a4fb5'], ['button', 'Buttons', '#ffd166'], ['second', 'Second', '#3f9c8f'], ['cat', 'Cat', '#e8a05c']] as const

/** Six colours that go well together, around a random one. */
export function mix() {
  const hue = Math.random() * 360
  const brush = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const color = (light: number, strong: number, turn: number) => {
    brush.fillStyle = `oklch(${light} ${strong} ${(hue + turn) % 360})`
    brush.fillRect(0, 0, 1, 1)
    return `#${[...brush.getImageData(0, 0, 1, 1).data].slice(0, 3).map(part => part.toString(16).padStart(2, '0')).join('')}`
  }
  const side = Math.random() < .5 ? 1 : -1
  return { wall: color(.89, .05, 0), wood: color(.7, .09, 150 * side), accent: color(.5, .16, 200 * side), button: color(.86, .14, 110 * side), second: color(.62, .11, 40 * side), cat: color(.75, .12, 170 * side) }
}
