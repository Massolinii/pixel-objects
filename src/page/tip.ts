/** What a button says when you point at it: the name on the bar, and below what it changes and how it is now. */
export const words = (name: string, what: string, now: string, pips = '') =>
  `<b>${name}${pips && ` <span class="pips">${pips}</span>`}</b> <span class="now">${what}: <strong>${now}</strong></span>`
