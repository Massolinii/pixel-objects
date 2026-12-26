/** Writes the two tunes that the radio plays on the page. Original music, made of numbers: `node scripts/tunes.mjs` */
import { writeFileSync } from 'node:fs'

const RATE = 11025
const NOTES = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }
const pitch = note => 440 * 2 ** ((NOTES[note[0]] + (note[1] === '#' ? 1 : 0)) / 12 + Number(note.at(-1)) - 4)

/** Adds a voice: "A4:2 -:1" is an A for two beats, then one of silence. Only harmonics the file can hold, so nothing hisses. */
function voice(sound, score, beat, loud, soft) {
  let start = 0
  for (const [note, beats] of score.trim().split(/\s+/).map(word => word.split(':'))) {
    const length = Number(beats) * beat
    if (note !== '-') for (let i = 0; i < length * RATE; i++) {
      const time = i / RATE
      const wave = Array.from({ length: 6 }, (_, n) => 2 * n + 1).filter(n => n * pitch(note) < RATE * .45)
        .reduce((sum, n) => sum + Math.sin(2 * Math.PI * n * pitch(note) * time) / n ** (soft ? 2 : 1), 0)
      const shape = Math.min(1, time / .008, (length - time) / .03) * Math.exp(-time * (soft ? 1.2 : 2.2))
      const at = Math.round(start * RATE) + i
      if (at < sound.length) sound[at] += wave * shape * loud
    }
    start += length
  }
}

function save(name, beat, beats, melody, bass) {
  const sound = new Float64Array(Math.round(beats * beat * RATE))
  voice(sound, melody, beat, .5, false)
  voice(sound, bass, beat, .55, true)
  const top = sound.reduce((most, value) => Math.max(most, Math.abs(value)), 0)
  const file = Buffer.alloc(44 + sound.length)
  file.write('RIFF', 0); file.writeUInt32LE(36 + sound.length, 4); file.write('WAVEfmt ', 8)
  file.writeUInt32LE(16, 16); file.writeUInt16LE(1, 20); file.writeUInt16LE(1, 22)
  file.writeUInt32LE(RATE, 24); file.writeUInt32LE(RATE, 28); file.writeUInt16LE(1, 32); file.writeUInt16LE(8, 34)
  file.write('data', 36); file.writeUInt32LE(sound.length, 40)
  sound.forEach((value, i) => { file[44 + i] = 128 + Math.round(value / top * 90) })
  writeFileSync(new URL(`../public/${name}.wav`, import.meta.url), file)
  console.log(name, (sound.length / RATE).toFixed(1) + 's', Math.round(file.length / 1024) + ' KB')
}

const waltz = chords => chords.split(' ').map(chord => { const [low, high] = chord.split('/'); return `${low}:1 ${high}:1 ${high}:1` }).join(' ')
save('night-ferry', .42, 48,
  'A4:2 C5:1 E5:3 D5:2 C5:1 B4:3 G4:2 B4:1 D5:3 C5:2 B4:1 A4:3 F4:2 A4:1 C5:3 E5:2 D5:1 C5:3 B4:2 C5:1 D5:2 B4:1 A4:3 -:3',
  waltz('A2/E3 A2/E3 D3/A3 E3/B3 G2/D3 G2/D3 A2/E3 A2/E3 F2/C3 F2/C3 C3/G3 C3/G3 E2/B2 E2/B2 A2/E3 A2/E3'))
const run = notes => notes.split(' ').map(note => `${note}:1 ${note}:1`).join(' ')
save('plum-run', .16, 128,
  Array(2).fill('G4:1 B4:1 D5:1 G5:2 D5:1 B4:2 C5:1 E5:1 G5:1 E5:2 C5:1 -:2 A4:1 C5:1 E5:1 A5:2 E5:1 C5:2 D5:2 F#5:1 A5:1 D5:2 -:2 G5:1 F#5:1 E5:1 D5:2 B4:1 G4:2 E5:1 D5:1 C5:1 B4:2 A4:1 C5:2 B4:1 D5:1 G5:1 D5:1 A4:1 C5:1 F#5:1 C5:1 G5:3 -:1 G4:1 -:3').join(' '),
  Array(2).fill(run('G2 D3 G2 D3 C3 G3 C3 G3 A2 E3 A2 E3 D3 A3 D3 A3 G2 D3 G2 D3 C3 G3 C3 G3 G2 D3 D3 A2 G2 D3 G2 G2')).join(' '))
